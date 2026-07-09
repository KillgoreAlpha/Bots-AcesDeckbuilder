import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../../../../lib/prisma';
import { requireAdmin, writeAdminLog } from '../../../../../lib/adminUtils';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const auth = await requireAdmin(req, res);
  if (!auth) return;

  const targetId = req.query.id as string;
  if (targetId === auth.adminId) {
    return res.status(400).json({ error: 'Cannot ban yourself' });
  }
  const { reason, hideContent } = req.body ?? {};

  await prisma.user.update({ where: { id: targetId }, data: { isBanned: true } });
  if (hideContent) {
    await prisma.deck.updateMany({ where: { userId: targetId }, data: { isHidden: true } });
  }
  await writeAdminLog({ adminId: auth.adminId, action: 'ban', targetType: 'user', targetId, reason });
  return res.status(200).json({ ok: true });
}
