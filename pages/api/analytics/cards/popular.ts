import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../../../lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const {
      cardType,
      limit = '20',
      sortBy = 'totalDecks',
    } = req.query;

    const limitNum = Math.min(Math.max(parseInt(limit as string, 10) || 20, 1), 100);
    const validSortFields = ['totalDecks', 'totalCopies', 'avgCopiesPerDeck'];
    const sortField = validSortFields.includes(sortBy as string)
      ? (sortBy as string)
      : 'totalDecks';

    const where: any = {};
    if (cardType && typeof cardType === 'string') {
      where.cardType = cardType;
    }

    const popularCards = await prisma.cardStatistic.findMany({
      where,
      orderBy: { [sortField]: 'desc' },
      take: limitNum,
    });

    // Batch one findMany per card type present (instead of one findFirst per row)
    const cardNumbersByType: Record<string, string[]> = {};
    for (const stat of popularCards) {
      (cardNumbersByType[stat.cardType] ??= []).push(stat.cardNumber);
    }

    const [weapons, attacks, subSystems, skills, terrains] = await Promise.all([
      cardNumbersByType.weapon ? prisma.weapon.findMany({ where: { cardNumber: { in: cardNumbersByType.weapon } } }) : [],
      cardNumbersByType.attack ? prisma.attack.findMany({ where: { cardNumber: { in: cardNumbersByType.attack } } }) : [],
      cardNumbersByType.sub_system ? prisma.subSystem.findMany({ where: { cardNumber: { in: cardNumbersByType.sub_system } } }) : [],
      cardNumbersByType.skill ? prisma.skill.findMany({ where: { cardNumber: { in: cardNumbersByType.skill } } }) : [],
      cardNumbersByType.terrain ? prisma.terrain.findMany({ where: { cardNumber: { in: cardNumbersByType.terrain } } }) : [],
    ]);

    const byCardNumber: Record<string, any> = {};
    for (const c of weapons) byCardNumber[c.cardNumber] = { cardName: c.cardName, buildPoint: c.buildPoint, type: c.attribute };
    for (const c of attacks) byCardNumber[c.cardNumber] = { cardName: c.cardName, cost: c.cost, subType: c.baseWeapon };
    for (const c of subSystems) byCardNumber[c.cardNumber] = { cardName: c.cardName, cost: c.cost, type: c.type };
    for (const c of skills) byCardNumber[c.cardNumber] = { cardName: c.cardName, cost: c.cost };
    for (const c of terrains) byCardNumber[c.cardNumber] = { cardName: c.cardName };

    const enrichedCards = popularCards.map((stat) => {
      const found = byCardNumber[stat.cardNumber];
      const { cardName, ...cardDetails } = found ?? { cardName: stat.cardNumber };
      return {
        cardNumber: stat.cardNumber,
        cardType: stat.cardType,
        totalDecks: stat.totalDecks,
        totalCopies: stat.totalCopies,
        avgCopiesPerDeck: Math.round(stat.avgCopiesPerDeck * 100) / 100,
        card: {
          name: cardName,
          ...cardDetails,
        },
      };
    });

    // Global stats
    const totalStatsAggregate = await prisma.cardStatistic.aggregate({
      _count: true,
      _sum: { totalDecks: true, totalCopies: true },
      _avg: { avgCopiesPerDeck: true },
    });

    // Unique deck count
    const deckCount = await prisma.deck.count();

    // Card type distribution with percentages
    const cardTypeStats = await prisma.cardStatistic.groupBy({
      by: ['cardType'],
      _count: true,
    });
    const totalUniqueCards = totalStatsAggregate._count || 1;
    const cardTypeDistribution = cardTypeStats.map((stat) => ({
      cardType: stat.cardType,
      count: stat._count,
      percentage: Math.round((stat._count / totalUniqueCards) * 1000) / 10,
    }));

    return res.status(200).json({
      cards: enrichedCards,
      meta: {
        total: totalStatsAggregate._count,
        limit: limitNum,
        cardType: (cardType as string) || null,
        sortBy: sortField,
      },
      globalStats: {
        totalDecks: deckCount,
        totalCards: totalStatsAggregate._count,
        avgCardsPerDeck: Math.round((totalStatsAggregate._avg.avgCopiesPerDeck || 0) * 100) / 100,
      },
      cardTypeDistribution,
    });
  } catch (error) {
    console.error('Card popularity error:', error);
    return res.status(500).json({ message: 'Failed to fetch card popularity data' });
  }
}
