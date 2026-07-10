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

    const TOP_BUILDER_CANDIDATE_POOL = 50;

    const [trendingDecks, mostLikedDecks, recentDecks, topBuilders, recentDeckCards] = await Promise.all([
      // Get trending decks (most viewed/liked recently)
      prisma.deck.findMany({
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
      }),

      // Get most liked decks
      prisma.deck.findMany({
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
      }),

      // Get recently created decks
      prisma.deck.findMany({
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
      }),

      // Get top builders (users with most public decks). Likes/views totals
      // are summed across each user's decks in JS, so we can't ask the DB to
      // sort by them -- pull a generous candidate pool ordered by deck count,
      // compute the per-user totals below, then sort and slice to the real
      // top 10. (`take: 10` here directly would grab an arbitrary 10
      // qualifying users and only sort within that unrepresentative sample.)
      prisma.user.findMany({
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
        orderBy: {
          decks: { _count: 'desc' },
        },
        take: TOP_BUILDER_CANDIDATE_POOL,
      }),

      // Get trending cards (cards added to decks recently)
      prisma.deckCard.findMany({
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
      }),
    ]);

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
    }).slice(0, 10);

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

    // Get global statistics. Matches the orphan-user filter used by every
    // other deck query on this page (and in pages/api/activity.ts) so these
    // headline counts don't include decks belonging to the placeholder
    // empty-string user.
    const [totalDecks, totalPublicDecks, totalUsers, decksCreatedInPeriod] = await Promise.all([
      prisma.deck.count({ where: { user: { id: { not: '' } } } }),
      prisma.deck.count({ where: { isPublic: true, isHidden: false, user: { id: { not: '' } } } }),
      prisma.user.count(),
      // recentDecks above is capped at the 10 most-recently-created decks
      // overall (for display), so it can't be reused to count how many
      // decks were created within the selected day range.
      prisma.deck.count({
        where: {
          isPublic: true,
          isHidden: false,
          user: { id: { not: '' } },
          createdAt: { gte: startDate },
        },
      }),
    ]);

    // Calculate activity metrics
    const recentActivity = {
      decksCreated: decksCreatedInPeriod,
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
