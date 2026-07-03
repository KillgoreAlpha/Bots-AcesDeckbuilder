import { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import fs from 'fs';
import path from 'path';
import prisma from '../../../lib/prisma';

const ACCEPTED_MIME_TYPES = ['image/jpeg', 'image/png'];
const MAX_BYTES = 2 * 1024 * 1024;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const token = await getToken({ req, cookieName: 'next-auth.session-token' });
  if (!token?.id) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { image } = req.body;

  if (!image) {
    return res.status(400).json({ message: 'image is required' });
  }

  const mimeMatch = (image as string).match(/^data:(image\/\w+);base64,/);
  if (!mimeMatch || !ACCEPTED_MIME_TYPES.includes(mimeMatch[1])) {
    return res.status(400).json({ message: 'Only JPG and PNG images are accepted' });
  }

  try {
    const base64Data = (image as string).replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    if (buffer.length > MAX_BYTES) {
      return res.status(413).json({ message: 'Image must be 2 MB or smaller' });
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'avatars');
    fs.mkdirSync(uploadsDir, { recursive: true });

    const filename = path.basename(token.id as string) + '.jpg';
    fs.writeFileSync(path.join(uploadsDir, filename), buffer);

    const imagePath = `/uploads/avatars/${filename}`;

    await prisma.user.update({
      where: { id: token.id as string },
      data: { image: imagePath },
    });

    return res.status(200).json({ image: imagePath });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '3mb',
    },
  },
};
