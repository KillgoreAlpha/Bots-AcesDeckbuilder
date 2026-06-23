import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../../../../lib/prisma';
import { requireAdmin, writeAdminLog } from '../../../../../lib/adminUtils';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const auth = await requireAdmin(req, res);
  if (!auth) return;

  const targetId = req.query.id as string;
  if (targetId === auth.adminId) {
    return res.status(400).json({ error: 'Cannot demote yourself' });
  }
  const target = await prisma.user.findUnique({ where: { id: targetId }, select: { name: true } });
  if (target?.name === 'CBG-Admin') {
    return res.status(403).json({ error: 'CBG-Admin cannot be demoted' });
  }
  await prisma.user.update({ where: { id: targetId }, data: { isAdmin: false } });
  await writeAdminLog({ adminId: auth.adminId, action: 'demote', targetType: 'user', targetId });
  return res.status(200).json({ ok: true });
}
