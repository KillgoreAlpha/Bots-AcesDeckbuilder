import { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import fs from 'fs';
import prisma from '../../../lib/prisma';
import { AVATAR_EXTENSIONS, getAvatarPath } from '../../../lib/avatarStorage';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const token = await getToken({ req, cookieName: 'next-auth.session-token' });
  if (!token?.id) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  try {
    const userId = token.id as string;
    // Uploads may have landed with any supported extension depending on the
    // uploaded image's MIME type (see upload-avatar.ts), so try them all
    // rather than assuming one.
    for (const ext of AVATAR_EXTENSIONS) {
      const filePath = getAvatarPath(userId, ext);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await prisma.user.update({
      where: { id: userId },
      data: { image: null },
    });

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
}
