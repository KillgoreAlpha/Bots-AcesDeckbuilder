import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../../../lib/prisma';
import { requireAdmin, writeAdminLog } from '../../../../lib/adminUtils';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') return res.status(405).json({ error: 'Method not allowed' });
  const auth = await requireAdmin(req, res);
  if (!auth) return;

  const bugId = req.query.id as string;

  try {
    await prisma.bugReport.delete({ where: { id: bugId } });
  } catch {
    return res.status(404).json({ error: 'Bug not found' });
  }

  await writeAdminLog({ adminId: auth.adminId, action: 'resolve_bug', targetType: 'bug', targetId: bugId });
  return res.status(200).json({ ok: true });
}
