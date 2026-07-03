import { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import prisma from '../../../lib/prisma';
import { parseRequestBody } from '../../../lib/api';

type ImportCardEntry = {
  cardNumber: string;
  type: string;
  quantity: number;
};

async function resolveCard(
  cardNumber: string,
  cardType: string
): Promise<{ cardId: number; cardType: string; cardNumber: string } | null> {
  let record: { id: number } | null = null;
  switch (cardType) {
    case 'weapon':
      record = await prisma.weapon.findUnique({ where: { cardNumber }, select: { id: true } });
      break;
    case 'attack':
      record = await prisma.attack.findUnique({ where: { cardNumber }, select: { id: true } });
      break;
    case 'sub_system':
      record = await prisma.subSystem.findUnique({ where: { cardNumber }, select: { id: true } });
      break;
    case 'skill':
      record = await prisma.skill.findUnique({ where: { cardNumber }, select: { id: true } });
      break;
    case 'terrain':
      record = await prisma.terrain.findUnique({ where: { cardNumber }, select: { id: true } });
      break;
  }
  if (!record) return null;
  return { cardId: record.id, cardType, cardNumber };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const token = await getToken({ req, cookieName: 'next-auth.session-token' });
  if (!token?.id) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const body = parseRequestBody(req.body);
  const { deckData, deckUrl } = body;

  if (!deckData && !deckUrl) {
    return res.status(400).json({ message: 'Either deckData or deckUrl is required' });
  }

  try {
    if (deckUrl) {
      // URL clone path
      let deckId: string | null = null;
      try {
        const url = new URL(deckUrl);
        const match = url.pathname.match(/\/decks\/([^/]+)/);
        deckId = match ? match[1] : null;
      } catch {
        return res.status(400).json({ message: 'Invalid deck URL' });
      }

      if (!deckId) {
        return res.status(400).json({ message: 'Could not extract deck ID from URL' });
      }

      const sourceDeck = await prisma.deck.findUnique({
        where: { id: deckId },
        include: {
          deckCards: true,
        },
      });

      if (!sourceDeck) {
        return res.status(404).json({ message: 'Deck not found' });
      }

      if (!sourceDeck.isPublic && sourceDeck.userId !== token.id as string) {
        return res.status(403).json({ message: 'You do not have permission to import this deck' });
      }

      const newTitle = `${sourceDeck.title} (Imported)`.slice(0, 255);

      const newDeck = await prisma.deck.create({
        data: {
          title: newTitle,
          description: sourceDeck.description,
          userId: token.id as string,
          pilotRank: sourceDeck.pilotRank,
          buildPoints: sourceDeck.buildPoints,
          totalBuildPoints: sourceDeck.totalBuildPoints,
          totalCards: sourceDeck.totalCards,
          isLegal: sourceDeck.isLegal,
          isPublic: false,
          deckCards: {
            create: sourceDeck.deckCards.map((dc) => ({
              cardType: dc.cardType,
              cardId: dc.cardId,
              cardNumber: dc.cardNumber,
              quantity: dc.quantity,
            })),
          },
        },
      });

      return res.status(200).json({ deckId: newDeck.id });
    }

    // JSON file import path
    if (typeof deckData !== 'object' || deckData === null) {
      return res.status(422).json({ message: 'Invalid deck data' });
    }

    if (deckData.format !== 'bots-and-aces-deck') {
      return res.status(422).json({ message: 'Unrecognized deck format' });
    }

    const deck = deckData.deck;
    if (!deck || typeof deck.name !== 'string' || !deck.cards) {
      return res.status(422).json({ message: 'Deck data is missing required fields' });
    }

    // Collect all cards
    const allCards: ImportCardEntry[] = [];
    const isValidQty = (q: unknown) => Number.isInteger(q) && (q as number) > 0 && (q as number) <= 10;

    if (Array.isArray(deck.cards.pilot)) {
      for (const c of deck.cards.pilot) {
        if (c.cardNumber && c.type && isValidQty(c.quantity)) allCards.push(c);
      }
    }
    if (Array.isArray(deck.cards.weapons)) {
      for (const c of deck.cards.weapons) {
        if (c.cardNumber && c.type && isValidQty(c.quantity)) allCards.push(c);
      }
    }
    // terrain is an array in current exports; accept legacy single-object format too
    const terrainEntries = Array.isArray(deck.cards.terrain)
      ? deck.cards.terrain
      : deck.cards.terrain && deck.cards.terrain.cardNumber
        ? [deck.cards.terrain]
        : [];
    for (const t of terrainEntries) {
      if (t.cardNumber) allCards.push({ ...t, quantity: 1 });
    }

    // Resolve card IDs from DB
    const resolvedCards = (
      await Promise.all(allCards.map((c) => resolveCard(c.cardNumber, c.type).then((r) => r ? { ...r, quantity: c.quantity } : null)))
    ).filter(Boolean) as { cardId: number; cardType: string; cardNumber: string; quantity: number }[];

    const stats = deck.stats || {};
    const newTitle = `${deck.name} (Imported)`.slice(0, 255);

    const newDeck = await prisma.deck.create({
      data: {
        title: newTitle,
        description: deck.description || '',
        userId: token.id as string,
        pilotRank: deck.pilotRank || 1,
        buildPoints: stats.totalBuildPoints || 0,
        totalBuildPoints: stats.totalBuildPoints || 0,
        totalCards: resolvedCards.reduce((s, c) => s + c.quantity, 0),
        isLegal: stats.isLegal !== undefined ? stats.isLegal : true,
        isPublic: false,
        deckCards: {
          create: resolvedCards.map((c) => ({
            cardType: c.cardType,
            cardId: c.cardId,
            cardNumber: c.cardNumber,
            quantity: c.quantity,
          })),
        },
      },
    });

    return res.status(200).json({ deckId: newDeck.id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
}
