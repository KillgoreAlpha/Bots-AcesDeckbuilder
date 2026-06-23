import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');

const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
};

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  const segments = req.query.path as string[];
  if (!segments || segments.length === 0) {
    return res.status(404).end();
  }

  // Resolve and guard against path traversal
  const relative = segments.join('/');
  const absolute = path.resolve(UPLOADS_DIR, relative);
  if (!absolute.startsWith(UPLOADS_DIR)) {
    return res.status(403).end();
  }

  if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) {
    return res.status(404).end();
  }

  const ext = path.extname(absolute).toLowerCase();
  const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';

  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

  const stream = fs.createReadStream(absolute);
  stream.pipe(res);
  stream.on('error', () => res.status(500).end());
}
