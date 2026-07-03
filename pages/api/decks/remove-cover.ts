import { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import fs from 'fs';
import path from 'path';
import prisma from '../../../lib/prisma';
import { parseRequestBody } from '../../../lib/api';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const token = await getToken({ req, cookieName: 'next-auth.session-token' });
  if (!token?.id) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { deckId } = parseRequestBody(req.body);

  if (!deckId) {
    return res.status(400).json({ message: 'deckId is required' });
  }

  try {
    const deck = await prisma.deck.findFirst({
      where: { id: deckId, userId: token.id as string },
      select: { id: true, coverImage: true },
    });

    if (!deck) {
      return res.status(404).json({ message: 'Deck not found' });
    }

    if (deck.coverImage) {
      // Reconstruct from deckId to avoid using a stored path as a traversal vector
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'deck-covers');
      for (const ext of ['jpg', 'jpeg', 'png', 'webp']) {
        const filePath = path.join(uploadsDir, `${deckId}.${ext}`);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          break;
        }
      }
    }

    await prisma.deck.update({
      where: { id: deckId },
      data: { coverImage: null },
    });

    return res.status(200).json({ message: 'Cover art removed' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
}
