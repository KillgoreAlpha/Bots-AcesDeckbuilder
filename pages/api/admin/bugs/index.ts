import { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';
import { requireAdmin } from '../../../../lib/adminUtils';

const BUGS_FILE = path.join(process.cwd(), 'public', 'bugs.json');

function readBugs(): Array<{ id: string; timestamp: string; description: string; username: string | null }> {
  try {
    const raw = fs.readFileSync(BUGS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const auth = await requireAdmin(req, res);
  if (!auth) return;

  const bugs = readBugs().sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  return res.status(200).json({ bugs });
}
