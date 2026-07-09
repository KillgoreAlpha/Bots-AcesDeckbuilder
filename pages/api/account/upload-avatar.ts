import { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import fs from 'fs';
import path from 'path';
import prisma from '../../../lib/prisma';

const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
};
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
  const extension = mimeMatch && MIME_EXTENSIONS[mimeMatch[1]];
  if (!extension) {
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

    const userId = path.basename(token.id as string);
    // A previous upload may have used a different extension (e.g. png -> jpg);
    // remove it so stale avatar files don't accumulate under the same user id.
    for (const ext of Object.values(MIME_EXTENSIONS)) {
      if (ext === extension) continue;
      const stalePath = path.join(uploadsDir, userId + ext);
      if (fs.existsSync(stalePath)) fs.unlinkSync(stalePath);
    }

    const filename = userId + extension;
    fs.writeFileSync(path.join(uploadsDir, filename), buffer);

    // Cache-busted so the immutable long-cache Cache-Control set by
    // pages/api/uploads/[...path].ts stays truthful: the querystring makes
    // this a new URL on every upload instead of overwriting the bytes behind
    // a URL that clients/CDNs were told would never change.
    const imagePath = `/uploads/avatars/${filename}?v=${Date.now()}`;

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
