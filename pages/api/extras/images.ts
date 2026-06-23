import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const extrasDir = path.join(process.cwd(), 'public', 'card-images', 'extras');

  try {
    const files = fs.readdirSync(extrasDir)
      .filter(f => /^X/i.test(f) && /\.(png|jpg|jpeg|webp)$/i.test(f))
      .sort((a, b) => {
        // Natural sort: X1 < X2 < X10 < X12-0 < X12-1
        const numA = a.replace(/^X/i, '').replace(/\.[^.]+$/, '');
        const numB = b.replace(/^X/i, '').replace(/\.[^.]+$/, '');
        return numA.localeCompare(numB, undefined, { numeric: true, sensitivity: 'base' });
      })
      .map(f => `/card-images/extras/${f}`);

    res.status(200).json({ images: files });
  } catch {
    res.status(200).json({ images: [] });
  }
}
