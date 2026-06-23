import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../../../lib/prisma';
import { requireAdmin, writeAdminLog } from '../../../../lib/adminUtils';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') return res.status(405).json({ error: 'Method not allowed' });
  const auth = await requireAdmin(req, res);
  if (!auth) return;

  const commentId = parseInt(req.query.id as string, 10);
  const { reason } = req.body ?? {};

  await prisma.deckComment.delete({ where: { id: commentId } });
  await writeAdminLog({ adminId: auth.adminId, action: 'delete_comment', targetType: 'comment', targetId: commentId.toString(), reason });
  return res.status(200).json({ ok: true });
}
