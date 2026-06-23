import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../../lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { days = '7' } = req.query;
    const daysNum = parseInt(days as string, 10);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysNum);

    // Get trending decks (most viewed/liked recently)
    const trendingDecks = await prisma.deck.findMany({
      where: {
        isPublic: true,
        isHidden: false,
        updatedAt: {
          gte: startDate,
        },
        user: { id: { not: '' } },
      },
      orderBy: [
        { views: 'desc' },
        { likes: 'desc' },
      ],
      take: 10,
      select: {
        id: true,
        title: true,
        description: true,
        pilotRank: true,
        buildPoints: true,
        views: true,
        likes: true,
        totalCards: true,
        createdAt: true,
        updatedAt: true,
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        _count: {
          select: {
            deckComments: true,
          },
        },
      },
    });

    // Get most liked decks
    const mostLikedDecks = await prisma.deck.findMany({
      where: {
        isPublic: true,
        isHidden: false,
        user: { id: { not: '' } },
      },
      orderBy: {
        likes: 'desc',
      },
      take: 10,
      select: {
        id: true,
        title: true,
        pilotRank: true,
        likes: true,
        views: true,
        user: {
          select: {
            name: true,
          },
        },
      },
    });

    // Get recently created decks
    const recentDecks = await prisma.deck.findMany({
      where: {
        isPublic: true,
        isHidden: false,
        user: { id: { not: '' } },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10,
      select: {
        id: true,
        title: true,
        pilotRank: true,
        buildPoints: true,
        createdAt: true,
        user: {
          select: {
            name: true,
          },
        },
      },
    });

    // Get top builders (users with most public decks)
    const topBuilders = await prisma.user.findMany({
      where: {
        decks: {
          some: {
            isPublic: true,
            isHidden: false,
          },
        },
      },
      select: {
        id: true,
        name: true,
        image: true,
        _count: {
          select: {
            decks: true,
          },
        },
        decks: {
          where: {
            isPublic: true,
            isHidden: false,
          },
          select: {
            likes: true,
            views: true,
          },
        },
      },
      take: 10,
    });

    // Calculate total likes and views for each builder
    const topBuildersWithStats = topBuilders.map(builder => {
      const totalLikes = builder.decks.reduce((sum, deck) => sum + deck.likes, 0);
      const totalViews = builder.decks.reduce((sum, deck) => sum + deck.views, 0);
      
      return {
        id: builder.id,
        name: builder.name,
        image: builder.image,
        totalDecks: builder._count.decks,
        totalLikes,
        totalViews,
      };
    }).sort((a, b) => {
      // Sort by total likes first, then by total views
      if (b.totalLikes !== a.totalLikes) {
        return b.totalLikes - a.totalLikes;
      }
      return b.totalViews - a.totalViews;
    });

    // Get trending cards (cards added to decks recently)
    const recentDeckCards = await prisma.deckCard.findMany({
      where: {
        addedAt: {
          gte: startDate,
        },
        deck: {
          isPublic: true,
          isHidden: false,
        },
      },
      select: {
        cardNumber: true,
        cardType: true,
      },
    });

    // Count card occurrences
    const cardCounts: { [key: string]: { count: number; cardType: string } } = {};
    recentDeckCards.forEach(dc => {
      const key = dc.cardNumber;
      if (!key) return; // skip terrain cards saved with empty cardNumber
      if (!cardCounts[key]) {
        cardCounts[key] = { count: 0, cardType: dc.cardType };
      }
      cardCounts[key].count++;
    });

    // Convert to array and sort
    const trendingCards = Object.entries(cardCounts)
      .map(([cardNumber, data]) => ({
        cardNumber,
        cardType: data.cardType,
        recentAdditions: data.count,
      }))
      .sort((a, b) => b.recentAdditions - a.recentAdditions)
      .slice(0, 10);

    // Get global statistics
    const [totalDecks, totalPublicDecks, totalUsers] = await Promise.all([
      prisma.deck.count(),
      prisma.deck.count({ where: { isPublic: true, isHidden: false } }),
      prisma.user.count(),
    ]);

    // Calculate activity metrics
    const recentActivity = {
      decksCreated: recentDecks.length,
      totalViews: trendingDecks.reduce((sum, deck) => sum + deck.views, 0),
      totalLikes: trendingDecks.reduce((sum, deck) => sum + deck.likes, 0),
      activeBuilders: topBuildersWithStats.length,
    };

    return res.status(200).json({
      period: {
        days: daysNum,
        startDate,
        endDate: new Date(),
      },
      trendingDecks: trendingDecks.map(deck => ({
        id: deck.id,
        title: deck.title,
        description: deck.description,
        pilotRank: deck.pilotRank,
        buildPoints: deck.buildPoints,
        views: deck.views,
        likes: deck.likes,
        comments: deck._count.deckComments,
        totalCards: deck.totalCards,
        owner: deck.user,
        createdAt: deck.createdAt,
        updatedAt: deck.updatedAt,
      })),
      mostLikedDecks,
      recentDecks,
      topBuilders: topBuildersWithStats,
      trendingCards,
      globalStats: {
        totalDecks,
        totalPublicDecks,
        totalUsers,
      },
      recentActivity,
    });
  } catch (error) {
    console.error('Trends error:', error);
    return res.status(500).json({ 
      message: 'Failed to fetch trending data' 
    });
  }
}
