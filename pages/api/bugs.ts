import type { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import prisma from '../../lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { description } = req.body;
  if (!description || typeof description !== 'string' || description.trim().length === 0) {
    return res.status(400).json({ error: 'Description is required' });
  }
  if (description.length > 2000) {
    return res.status(400).json({ error: 'Description too long (max 2000 characters)' });
  }

  const token = await getToken({ req, cookieName: 'next-auth.session-token' });

  const bug = await prisma.bugReport.create({
    data: {
      description: description.trim(),
      username: (token?.name as string) ?? null,
    },
  });

  return res.status(201).json({ id: bug.id });
}
