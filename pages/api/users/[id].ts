import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../../lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { id: userId } = req.query;

  if (typeof userId !== 'string') {
    return res.status(400).json({ message: 'Invalid user ID' });
  }

  try {
    // Fetch user profile with statistics
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        image: true,
        createdAt: true,
        isBanned: true,
        isAdmin: true,
        decks: {
          where: {
            isPublic: true,
            isHidden: false,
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
            _count: {
              select: {
                deckComments: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 20,
        },
        _count: {
          select: {
            decks: true,
            deckLikes: true,
            deckComments: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Calculate aggregate statistics
    const totalViews = user.decks.reduce((sum, deck) => sum + deck.views, 0);
    const totalLikes = user.decks.reduce((sum, deck) => sum + deck.likes, 0);
    const totalComments = user.decks.reduce((sum, deck) => sum + deck._count.deckComments, 0);

    // Find most liked deck
    const mostLikedDeck = user.decks.length > 0
      ? user.decks.reduce((max, deck) => (deck.likes > max.likes ? deck : max))
      : null;

    // Calculate average stats
    const avgLikesPerDeck = user.decks.length > 0 ? totalLikes / user.decks.length : 0;
    const avgViewsPerDeck = user.decks.length > 0 ? totalViews / user.decks.length : 0;

    // Build response
    const profile = {
      user: {
        id: user.id,
        name: user.name,
        image: user.image,
        joinedAt: user.createdAt,
        isBanned: user.isBanned,
        isAdmin: user.isAdmin,
      },
      statistics: {
        totalDecks: user._count.decks,
        publicDecks: user.decks.length,
        totalViews,
        totalLikes,
        totalComments,
        likesGiven: user._count.deckLikes,
        commentsPosted: user._count.deckComments,
        avgLikesPerDeck: parseFloat(avgLikesPerDeck.toFixed(1)),
        avgViewsPerDeck: parseFloat(avgViewsPerDeck.toFixed(1)),
      },
      mostLikedDeck: mostLikedDeck ? {
        id: mostLikedDeck.id,
        title: mostLikedDeck.title,
        likes: mostLikedDeck.likes,
        views: mostLikedDeck.views,
      } : null,
      recentDecks: user.decks.slice(0, 10),
    };

    return res.status(200).json(profile);
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return res.status(500).json({ message: 'Failed to fetch user profile' });
  }
}
