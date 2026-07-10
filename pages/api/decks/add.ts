import { NextApiRequest, NextApiResponse } from "next";
import { getToken } from "next-auth/jwt";
import prisma from "../../../lib/prisma";
import { canAddCardToDeck, updateDeckStatistics } from "../../../lib/deckValidation";
import { parseRequestBody } from "../../../lib/api";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    res.status(401).json({ message: "Nothing to see here" });
    return;
  }

  const token = await getToken({ req, cookieName: 'next-auth.session-token' });

  if (!token) {
    return res.status(401).json({ message: "Not Authenticated!" });
  }

  const raw = parseRequestBody(req.body);
  const {
    deckId,
    cardType,
    cardId,
    cardNumber,
    isSideboard = false,
    notes,
  } = raw;
  const quantity = Math.min(Math.max(parseInt(raw.quantity ?? '1', 10) || 1, 1), 10);

  // Validate required fields
  if (!deckId || !cardType || !cardId || !cardNumber) {
    return res.status(400).json({
      msg: "Missing required fields: deckId, cardType, cardId, cardNumber",
    });
  }

  try {
    const deck = await prisma.deck.findUnique({
      where: { id: deckId },
      select: { userId: true },
    });

    if (!deck) {
      return res.status(404).json({ msg: "Deck not found" });
    }

    if (deck.userId !== (token.id as string)) {
      return res.status(403).json({ msg: "Not authorized to edit this deck" });
    }

    // Check if the card can be added without violating rules
    const validation = await canAddCardToDeck(
      deckId,
      cardNumber,
      cardType,
      quantity,
      isSideboard
    );

    if (!validation.canAdd) {
      return res.status(400).json({
        msg: validation.reason,
        canAdd: false,
      });
    }

    // Check if this card already exists in the deck
    const existingCard = await prisma.deckCard.findFirst({
      where: {
        deckId,
        cardNumber,
        isSideboard,
      },
    });

    let data;

    if (existingCard) {
      // Update quantity if card already exists
      data = await prisma.deckCard.update({
        where: { id: existingCard.id },
        data: {
          quantity: existingCard.quantity + quantity,
          notes: notes || existingCard.notes,
        },
      });
    } else {
      // Create new deck card entry
      data = await prisma.deckCard.create({
        data: {
          deckId,
          cardType,
          cardId,
          cardNumber,
          quantity,
          isSideboard,
          notes,
        },
      });
    }

    // Update deck statistics (build points, card count, isLegal)
    await updateDeckStatistics(deckId);

    return res.status(200).json({
      ...data,
      canAdd: true,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Something went wrong" });
  }
}
