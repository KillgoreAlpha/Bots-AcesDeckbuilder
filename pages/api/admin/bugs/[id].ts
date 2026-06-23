import { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';
import { requireAdmin, writeAdminLog } from '../../../../lib/adminUtils';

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
  if (req.method !== 'DELETE') return res.status(405).json({ error: 'Method not allowed' });
  const auth = await requireAdmin(req, res);
  if (!auth) return;

  const bugId = req.query.id as string;
  const bugs = readBugs();
  const index = bugs.findIndex((b) => b.id === bugId);
  if (index === -1) return res.status(404).json({ error: 'Bug not found' });

  bugs.splice(index, 1);
  fs.writeFileSync(BUGS_FILE, JSON.stringify(bugs, null, 2));
  await writeAdminLog({ adminId: auth.adminId, action: 'resolve_bug', targetType: 'bug', targetId: bugId });
  return res.status(200).json({ ok: true });
}
