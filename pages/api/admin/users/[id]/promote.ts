import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../../../../lib/prisma';
import { requireAdmin, writeAdminLog } from '../../../../../lib/adminUtils';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const auth = await requireAdmin(req, res);
  if (!auth) return;

  const targetId = req.query.id as string;
  await prisma.user.update({ where: { id: targetId }, data: { isAdmin: true } });
  await writeAdminLog({ adminId: auth.adminId, action: 'promote', targetType: 'user', targetId });
  return res.status(200).json({ ok: true });
}
