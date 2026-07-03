import type { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const BUGS_FILE = path.join(process.cwd(), 'public', 'bugs.json');

function readBugs(): object[] {
  try {
    const raw = fs.readFileSync(BUGS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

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

  const entry = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    description: description.trim(),
    username: (token?.name as string) ?? null,
  };

  const bugs = readBugs();
  bugs.push(entry);

  fs.writeFileSync(BUGS_FILE, JSON.stringify(bugs, null, 2));

  return res.status(201).json({ id: entry.id });
}
