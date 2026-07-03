import { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import prisma from './prisma';

export async function requireAdmin(
  req: NextApiRequest,
  res: NextApiResponse
): Promise<{ adminId: string } | null> {
  const token = await getToken({ req, cookieName: 'next-auth.session-token' });
  if (!token?.isAdmin) {
    res.status(403).json({ error: 'Forbidden' });
    return null;
  }
  return { adminId: token.id as string };
}

export async function writeAdminLog(params: {
  adminId: string;
  action: string;
  targetType: string;
  targetId: string;
  reason?: string;
}): Promise<void> {
  await prisma.adminLog.create({ data: params });
}
