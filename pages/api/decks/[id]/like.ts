import { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import prisma from '../../../../lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const token = await getToken({ req, cookieName: 'next-auth.session-token' });

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const { id: deckId } = req.query;

  if (typeof deckId !== 'string') {
    return res.status(400).json({ message: 'Invalid deck ID' });
  }

  // GET - Check if user has liked the deck
  if (req.method === 'GET') {
    try {
      const like = await prisma.deckLike.findUnique({
        where: {
          deckId_userId: {
            deckId,
            userId: token.id as string,
          },
        },
      });

      return res.status(200).json({
        isLiked: !!like,
        likeId: like?.id || null,
      });
    } catch (error) {
      console.error('Error checking like status:', error);
      return res.status(500).json({ message: 'Failed to check like status' });
    }
  }

  // POST - Toggle like on deck
  if (req.method === 'POST') {
    try {
      // Check if deck exists
      const deck = await prisma.deck.findUnique({
        where: { id: deckId },
      });

      if (!deck) {
        return res.status(404).json({ message: 'Deck not found' });
      }

      // Check if user has already liked the deck
      const existingLike = await prisma.deckLike.findUnique({
        where: {
          deckId_userId: {
            deckId,
            userId: token.id as string,
          },
        },
      });

      if (existingLike) {
        // Unlike: Remove like and decrement count
        await prisma.$transaction([
          prisma.deckLike.delete({
            where: { id: existingLike.id },
          }),
          prisma.deck.update({
            where: { id: deckId },
            data: {
              likes: {
                decrement: 1,
              },
            },
          }),
        ]);

        return res.status(200).json({
          action: 'unliked',
          isLiked: false,
          likes: deck.likes - 1,
        });
      } else {
        // Like: Create like and increment count
        await prisma.$transaction([
          prisma.deckLike.create({
            data: {
              deckId,
              userId: token.id as string,
            },
          }),
          prisma.deck.update({
            where: { id: deckId },
            data: {
              likes: {
                increment: 1,
              },
            },
          }),
        ]);

        return res.status(200).json({
          action: 'liked',
          isLiked: true,
          likes: deck.likes + 1,
        });
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      return res.status(500).json({ message: 'Failed to toggle like' });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}
