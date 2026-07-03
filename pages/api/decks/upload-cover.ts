import { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import fs from 'fs';
import path from 'path';
import prisma from '../../../lib/prisma';
import { parseRequestBody } from '../../../lib/api';

const ACCEPTED_MIME_TYPES = ['image/jpeg', 'image/png'];
const MAX_BYTES = 2 * 1024 * 1024;
const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const token = await getToken({ req, cookieName: 'next-auth.session-token' });
  if (!token?.id) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { deckId, image, mimeType } = parseRequestBody(req.body);

  if (!deckId || !image || !mimeType) {
    return res.status(400).json({ message: 'deckId, image, and mimeType are required' });
  }

  if (!ACCEPTED_MIME_TYPES.includes(mimeType)) {
    return res.status(400).json({ message: 'Only JPG and PNG images are accepted' });
  }

  try {
    const deck = await prisma.deck.findFirst({
      where: { id: deckId, userId: token.id as string },
      select: { id: true },
    });

    if (!deck) {
      return res.status(404).json({ message: 'Deck not found' });
    }

    const base64Data = (image as string).replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    if (buffer.length > MAX_BYTES) {
      return res.status(400).json({ message: 'Image must be 2 MB or smaller' });
    }

    const ext = MIME_TO_EXT[mimeType];
    const filename = `${deckId}.${ext}`;
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'deck-covers');

    fs.mkdirSync(uploadsDir, { recursive: true });
    fs.writeFileSync(path.join(uploadsDir, filename), buffer);

    const coverImagePath = `/uploads/deck-covers/${filename}`;

    await prisma.deck.update({
      where: { id: deckId },
      data: { coverImage: coverImagePath },
    });

    return res.status(200).json({ coverImage: coverImagePath });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
}
