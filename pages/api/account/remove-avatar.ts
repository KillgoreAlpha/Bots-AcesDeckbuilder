import { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import fs from 'fs';
import path from 'path';
import prisma from '../../../lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const token = await getToken({ req, cookieName: 'next-auth.session-token' });
  if (!token?.id) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  try {
    // Uploads may have landed with either extension depending on the
    // uploaded image's MIME type (see upload-avatar.ts), so try both rather
    // than assuming .jpg.
    const avatarsDir = path.join(process.cwd(), 'public', 'uploads', 'avatars');
    const userId = path.basename(token.id as string);
    for (const ext of ['.jpg', '.png']) {
      const filePath = path.join(avatarsDir, userId + ext);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await prisma.user.update({
      where: { id: token.id as string },
      data: { image: null },
    });

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
}
