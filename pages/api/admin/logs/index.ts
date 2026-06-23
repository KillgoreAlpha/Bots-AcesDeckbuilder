import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../../../lib/prisma';
import { requireAdmin } from '../../../../lib/adminUtils';

const PAGE_SIZE = 50;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const auth = await requireAdmin(req, res);
  if (!auth) return;

  const page = Math.max(1, parseInt(req.query.page as string ?? '1', 10));
  const skip = (page - 1) * PAGE_SIZE;

  const [logs, total] = await Promise.all([
    prisma.adminLog.findMany({
      skip,
      take: PAGE_SIZE,
      orderBy: { createdAt: 'desc' },
      include: { admin: { select: { name: true } } },
    }),
    prisma.adminLog.count(),
  ]);

  return res.status(200).json({ logs, total, page, pageSize: PAGE_SIZE });
}
