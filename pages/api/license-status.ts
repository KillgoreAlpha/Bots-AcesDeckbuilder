import { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import { getToken } from 'next-auth/jwt';

const STATUS_FILE = process.env.LICENSE_STATUS_FILE || '/app/.license-status.json';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).end();

  const token = await getToken({ req, cookieName: 'next-auth.session-token' });
  if (!(token as any)?.isAdmin) return res.status(403).json({ error: 'Forbidden' });

  try {
    const status = JSON.parse(fs.readFileSync(STATUS_FILE, 'utf8'));
    return res.json(status);
  } catch {
    return res.json({ valid: true, daysRemaining: null, expiresAt: null });
  }
}
