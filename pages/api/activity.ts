import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const {
    type = 'all',
    page = '1',
    limit = '20',
  } = req.query;

  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;
  // For the combined "all" feed, each per-type query needs to return enough
  // of that type's most-recent rows to cover every page up to and including
  // this one — otherwise later pages just re-slice the same fixed pool
  // instead of reaching genuinely older activity.
  const allTypeTake = skip + limitNum;

  try {
    let activities = [];

    if (type === 'all' || type === 'decks') {
      // Recent public decks
      const recentDecks = await prisma.deck.findMany({
        where: {
          isPublic: true,
          isHidden: false,
          user: { id: { not: '' } },
        },
        select: {
          id: true,
          title: true,
          description: true,
          pilotRank: true,
          buildPoints: true,
          views: true,
          likes: true,
          totalCards: true,
          coverImage: true,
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
        orderBy: {
          createdAt: 'desc',
        },
        skip: type === 'decks' ? skip : 0,
        take: type === 'decks' ? limitNum : allTypeTake,
      });

      activities.push(
        ...recentDecks.map((deck) => ({
          type: 'deck_created',
          timestamp: deck.createdAt,
          data: {
            deck: {
              id: deck.id,
              title: deck.title,
              description: deck.description,
              pilotRank: deck.pilotRank,
              buildPoints: deck.buildPoints,
              views: deck.views,
              likes: deck.likes,
              totalCards: deck.totalCards,
              coverImage: deck.coverImage,
              commentCount: deck._count.deckComments,
            },
            user: deck.user,
          },
        }))
      );
    }

    if (type === 'all' || type === 'comments') {
      // Recent comments
      const recentComments = await prisma.deckComment.findMany({
        select: {
          id: true,
          comment: true,
          parentCommentId: true,
          createdAt: true,
          updatedAt: true,
          user: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
          deck: {
            select: {
              id: true,
              title: true,
              user: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
          parentComment: {
            select: {
              id: true,
              user: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip: type === 'comments' ? skip : 0,
        take: type === 'comments' ? limitNum : allTypeTake,
      });

      activities.push(
        ...recentComments.map((commentData) => ({
          type: commentData.parentCommentId ? 'comment_reply' : 'comment_created',
          timestamp: commentData.createdAt,
          data: {
            comment: {
              id: commentData.id,
              content: commentData.comment,
              isReply: !!commentData.parentCommentId,
            },
            user: commentData.user,
            deck: commentData.deck,
            parentComment: commentData.parentComment,
          },
        }))
      );
    }

    if (type === 'all' || type === 'likes') {
      // Recent likes
      const recentLikes = await prisma.deckLike.findMany({
        select: {
          id: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
          deck: {
            select: {
              id: true,
              title: true,
              likes: true,
              user: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip: type === 'likes' ? skip : 0,
        take: type === 'likes' ? limitNum : allTypeTake,
      });

      activities.push(
        ...recentLikes.map((like) => ({
          type: 'deck_liked',
          timestamp: like.createdAt,
          data: {
            user: like.user,
            deck: like.deck,
          },
        }))
      );
    }

    // Sort all activities by timestamp
    activities.sort((a, b) => {
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });

    // Apply pagination for 'all' type
    if (type === 'all') {
      activities = activities.slice(skip, skip + limitNum);
    }

    // Get trending decks (most liked in last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const trendingDecks = await prisma.deck.findMany({
      where: {
        isPublic: true,
        isHidden: false,
        updatedAt: {
          gte: sevenDaysAgo,
        },
        user: { id: { not: '' } },
      },
      select: {
        id: true,
        title: true,
        likes: true,
        views: true,
        pilotRank: true,
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
      orderBy: {
        likes: 'desc',
      },
      take: 5,
    });

    // Get active builders (most decks created in last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activeBuilders = await prisma.user.findMany({
      where: {
        decks: {
          some: {
            createdAt: {
              gte: thirtyDaysAgo,
            },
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
      },
      take: 5,
    });

    // Sort active builders by deck count
    activeBuilders.sort((a, b) => b._count.decks - a._count.decks);

    // Get statistics
    const totalPublicDecks = await prisma.deck.count({
      where: { isPublic: true, isHidden: false },
    });

    const totalComments = await prisma.deckComment.count();

    const totalLikes = await prisma.deckLike.count();

    const totalUsers = await prisma.user.count();

    const response = {
      activities,
      trending: trendingDecks,
      activeBuilders,
      statistics: {
        totalPublicDecks,
        totalComments,
        totalLikes,
        totalUsers,
      },
      pagination: {
        currentPage: pageNum,
        limit: limitNum,
        hasMore: activities.length === limitNum,
      },
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching activity feed:', error);
    return res.status(500).json({ message: 'Failed to fetch activity feed' });
  }
}
