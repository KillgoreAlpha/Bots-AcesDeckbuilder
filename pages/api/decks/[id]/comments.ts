import { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import prisma from '../../../../lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { id: deckId } = req.query;

  if (typeof deckId !== 'string') {
    return res.status(400).json({ message: 'Invalid deck ID' });
  }

  // GET - Fetch comments for a deck
  if (req.method === 'GET') {
    try {
      const { page = '1', limit = '20' } = req.query;
      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);
      const skip = (pageNum - 1) * limitNum;

      // Fetch top-level comments (no parent) with pagination
      const comments = await prisma.deckComment.findMany({
        where: {
          deckId,
          parentCommentId: null,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
          replies: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  image: true,
                },
              },
              replies: {
                include: {
                  user: {
                    select: {
                      id: true,
                      name: true,
                      image: true,
                    },
                  },
                },
                orderBy: {
                  createdAt: 'asc',
                },
              },
            },
            orderBy: {
              createdAt: 'asc',
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limitNum,
      });

      // Get total count for pagination
      const total = await prisma.deckComment.count({
        where: {
          deckId,
          parentCommentId: null,
        },
      });

      return res.status(200).json({
        comments,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      });
    } catch (error) {
      console.error('Error fetching comments:', error);
      return res.status(500).json({ message: 'Failed to fetch comments' });
    }
  }

  // POST - Create new comment
  if (req.method === 'POST') {
    const token = await getToken({ req, cookieName: 'next-auth.session-token' });

    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    try {
      const { comment, parentCommentId } = req.body;

      // Validation
      if (!comment || typeof comment !== 'string' || comment.trim().length === 0) {
        return res.status(400).json({ message: 'Comment text is required' });
      }

      if (comment.length > 2000) {
        return res.status(400).json({ message: 'Comment must be less than 2000 characters' });
      }

      // Check if deck exists
      const deck = await prisma.deck.findUnique({
        where: { id: deckId },
      });

      if (!deck) {
        return res.status(404).json({ message: 'Deck not found' });
      }

      // If replying to a comment, verify parent exists
      if (parentCommentId) {
        const parentComment = await prisma.deckComment.findUnique({
          where: { id: parseInt(parentCommentId, 10) },
        });

        if (!parentComment || parentComment.deckId !== deckId) {
          return res.status(404).json({ message: 'Parent comment not found' });
        }
      }

      // Create comment
      const newComment = await prisma.deckComment.create({
        data: {
          deckId,
          userId: token.id as string,
          comment: comment.trim(),
          parentCommentId: parentCommentId ? parseInt(parentCommentId, 10) : null,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
        },
      });

      return res.status(201).json(newComment);
    } catch (error) {
      console.error('Error creating comment:', error);
      return res.status(500).json({ message: 'Failed to create comment' });
    }
  }

  // PUT - Update comment
  if (req.method === 'PUT') {
    const token = await getToken({ req, cookieName: 'next-auth.session-token' });

    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    try {
      const { commentId, comment } = req.body;

      if (!commentId || !comment) {
        return res.status(400).json({ message: 'Comment ID and text are required' });
      }

      if (comment.length > 2000) {
        return res.status(400).json({ message: 'Comment must be less than 2000 characters' });
      }

      // Find existing comment
      const existingComment = await prisma.deckComment.findUnique({
        where: { id: parseInt(commentId, 10) },
      });

      if (!existingComment) {
        return res.status(404).json({ message: 'Comment not found' });
      }

      // Check if user owns the comment or is admin
      if (existingComment.userId !== (token.id as string) && !(token as any).isAdmin) {
        return res.status(403).json({ message: 'You can only edit your own comments' });
      }

      // Update comment
      const updatedComment = await prisma.deckComment.update({
        where: { id: parseInt(commentId, 10) },
        data: {
          comment: comment.trim(),
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
        },
      });

      return res.status(200).json(updatedComment);
    } catch (error) {
      console.error('Error updating comment:', error);
      return res.status(500).json({ message: 'Failed to update comment' });
    }
  }

  // DELETE - Delete comment
  if (req.method === 'DELETE') {
    const token = await getToken({ req, cookieName: 'next-auth.session-token' });

    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    try {
      const { commentId } = req.body;

      if (!commentId) {
        return res.status(400).json({ message: 'Comment ID is required' });
      }

      // Find existing comment
      const existingComment = await prisma.deckComment.findUnique({
        where: { id: parseInt(commentId, 10) },
        include: {
          replies: true,
        },
      });

      if (!existingComment) {
        return res.status(404).json({ message: 'Comment not found' });
      }

      // Check if user owns the comment or is admin
      if (existingComment.userId !== (token.id as string) && !(token as any).isAdmin) {
        return res.status(403).json({ message: 'You can only delete your own comments' });
      }

      // Delete comment (replies will be handled by database cascade rules)
      await prisma.deckComment.delete({
        where: { id: parseInt(commentId, 10) },
      });

      return res.status(200).json({ 
        message: 'Comment deleted successfully',
        deletedReplies: existingComment.replies.length,
      });
    } catch (error) {
      console.error('Error deleting comment:', error);
      return res.status(500).json({ message: 'Failed to delete comment' });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}
