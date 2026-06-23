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

    const limitNum = parseInt(limit as string, 10);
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

    const enrichedCards = await Promise.all(
      popularCards.map(async (stat) => {
        let cardName = stat.cardNumber;
        let cardDetails: any = {};

        try {
          switch (stat.cardType) {
            case 'weapon': {
              const c = await prisma.weapon.findFirst({ where: { cardNumber: stat.cardNumber } });
              if (c) { cardName = c.cardName; cardDetails = { buildPoint: c.buildPoint, type: c.attribute }; }
              break;
            }
            case 'attack': {
              const c = await prisma.attack.findFirst({ where: { cardNumber: stat.cardNumber } });
              if (c) { cardName = c.cardName; cardDetails = { cost: c.cost, subType: c.baseWeapon }; }
              break;
            }
            case 'sub_system': {
              const c = await prisma.subSystem.findFirst({ where: { cardNumber: stat.cardNumber } });
              if (c) { cardName = c.cardName; cardDetails = { cost: c.cost, type: c.type }; }
              break;
            }
            case 'skill': {
              const c = await prisma.skill.findFirst({ where: { cardNumber: stat.cardNumber } });
              if (c) { cardName = c.cardName; cardDetails = { cost: c.cost }; }
              break;
            }
            case 'terrain': {
              const c = await prisma.terrain.findFirst({ where: { cardNumber: stat.cardNumber } });
              if (c) { cardName = c.cardName; }
              break;
            }
          }
        } catch (err) {
          console.error(`Error fetching card ${stat.cardNumber}:`, err);
        }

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
      })
    );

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
