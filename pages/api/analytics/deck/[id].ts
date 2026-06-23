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
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ message: 'Invalid deck ID' });
    }

    // Get deck with related data
    const deck = await prisma.deck.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        deckCards: {
          include: {
            weapon: true,
            attack: true,
            subSystem: true,
            skill: true,
            terrain: true,
          },
        },
        performance: true,
        _count: {
          select: {
            deckLikes: true,
            deckComments: true,
            deckViews: true,
          },
        },
      },
    });

    if (!deck) {
      return res.status(404).json({ message: 'Deck not found' });
    }

    // Calculate win rate
    let winRate = 0;
    if (deck.performance) {
      const totalGames = deck.performance.wins + deck.performance.losses + deck.performance.draws;
      if (totalGames > 0) {
        winRate = (deck.performance.wins / totalGames) * 100;
      }
    }

    // Get popular cards in this deck (exclude terrain cards saved with empty cardNumber)
    const cardNumbers = deck.deckCards.map(dc => dc.cardNumber).filter(Boolean);
    const popularCards = await prisma.cardStatistic.findMany({
      where: {
        cardNumber: { in: cardNumbers },
      },
      orderBy: {
        totalDecks: 'desc',
      },
      take: 5,
    });

    // Find similar decks (decks with overlapping cards)
    const similarDecks = await prisma.deck.findMany({
      where: {
        id: { not: id },
        isPublic: true,
        isHidden: false,
        deckCards: {
          some: {
            cardNumber: { in: cardNumbers },
          },
        },
      },
      take: 5,
      orderBy: {
        views: 'desc',
      },
      select: {
        id: true,
        title: true,
        pilotRank: true,
        views: true,
        likes: true,
        user: {
          select: {
            name: true,
          },
        },
        _count: {
          select: {
            deckCards: true,
          },
        },
      },
    });

    // Calculate card type distribution
    const cardTypeDistribution = {
      weapon: 0,
      attack: 0,
      sub_system: 0,
      skill: 0,
      terrain: 0,
    };

    deck.deckCards.forEach(dc => {
      const cardType = dc.cardType as keyof typeof cardTypeDistribution;
      if (cardType in cardTypeDistribution) {
        cardTypeDistribution[cardType] += dc.quantity;
      }
    });

    // Build response
    const analytics = {
      deckId: deck.id,
      title: deck.title,
      owner: deck.user,
      
      // View and engagement stats
      views: deck._count.deckViews,
      likes: deck._count.deckLikes,
      comments: deck._count.deckComments,
      
      // Performance stats
      performance: deck.performance ? {
        wins: deck.performance.wins,
        losses: deck.performance.losses,
        draws: deck.performance.draws,
        winRate: Math.round(winRate * 100) / 100,
        totalGames: deck.performance.wins + deck.performance.losses + deck.performance.draws,
        lastPlayed: deck.performance.lastPlayed,
      } : null,
      
      // Deck composition
      composition: {
        totalCards: deck.totalCards,
        buildPoints: deck.totalBuildPoints,
        pilotRank: deck.pilotRank,
        cardTypeDistribution,
      },
      
      // Popular cards
      popularCards: popularCards.map(card => ({
        cardNumber: card.cardNumber,
        cardType: card.cardType,
        totalDecks: card.totalDecks,
        avgCopiesPerDeck: Math.round(card.avgCopiesPerDeck * 100) / 100,
      })),
      
      // Similar decks
      similarDecks: similarDecks.map(d => ({
        id: d.id,
        title: d.title,
        pilotRank: d.pilotRank,
        views: d.views,
        likes: d.likes,
        owner: d.user.name,
        cardCount: d._count.deckCards,
      })),
      
      // Meta information
      createdAt: deck.createdAt,
      updatedAt: deck.updatedAt,
      isPublic: deck.isPublic,
      isLegal: deck.isLegal,
    };

    return res.status(200).json(analytics);
  } catch (error) {
    console.error('Deck analytics error:', error);
    return res.status(500).json({ 
      message: 'Failed to fetch deck analytics' 
    });
  }
}
