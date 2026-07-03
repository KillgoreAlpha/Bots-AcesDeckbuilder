import { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import prisma, { DECK_CARD_RELATIONS } from '../../../../lib/prisma';
import { buildDeckExportData } from '../../../../lib/exportUtils';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const deckId = req.query.id as string;
  const includeExtras = req.query.extras === 'true';

  const deck = await prisma.deck.findUnique({
    where: { id: deckId },
    include: {
      deckCards: { include: DECK_CARD_RELATIONS },
      user: { select: { name: true } },
    },
  });

  if (!deck) {
    return res.status(404).json({ message: 'Deck not found' });
  }

  if (!deck.isPublic) {
    const token = await getToken({ req, cookieName: 'next-auth.session-token' });
    if (!token || token.id !== deck.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }
  }

  let extraRecords: Record<string, any> = {};
  if (includeExtras) {
    const extras = await prisma.extra.findMany({
      select: { cardNumber: true, cardName: true, effect: true },
    });
    extraRecords = Object.fromEntries(extras.map(e => [e.cardNumber, e]));
  }

  const data = buildDeckExportData(deck, { includeExtras, extraRecords });
  const json = JSON.stringify(data, null, 2);
  const filename = `${deck.title.replace(/[^a-z0-9]/gi, '_')}_deck.json`;

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.status(200).end(json);
}
