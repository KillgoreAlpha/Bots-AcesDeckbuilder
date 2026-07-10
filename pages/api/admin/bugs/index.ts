import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../../../lib/prisma';
import { requireAdmin } from '../../../../lib/adminUtils';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const auth = await requireAdmin(req, res);
  if (!auth) return;

  const bugs = await prisma.bugReport.findMany({ orderBy: { createdAt: 'desc' } });
  return res.status(200).json({ bugs });
}
