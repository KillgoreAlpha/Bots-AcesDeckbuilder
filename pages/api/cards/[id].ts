import { NextApiRequest, NextApiResponse } from "next";
import { getToken } from "next-auth/jwt";
import { findCardByNumber, getCardByTypeAndId, invalidateCardCache, CardType } from "../../../lib/cards";
import prisma from "../../../lib/prisma";
import { parseRequestBody } from "../../../lib/api";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const cardIdentifier = req.query.id as string;

  if (req.method === "GET") {
    try {
      // Try to find card by card number (e.g., "A001", "T1")
      const cardData = await findCardByNumber(cardIdentifier);

      if (!cardData) {
        return res.status(404).json({ msg: "Card not found" });
      }

      return res.status(200).json(cardData);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ msg: "Something went wrong" });
    }
  } else if (req.method === "PUT") {
    const token = await getToken({ req, cookieName: 'next-auth.session-token' });

    if (!token) {
      return res.status(401).json({ message: "Not Authenticated!" });
    }

    // Card data mutations require an admin secret — no public user should modify card definitions
    const adminSecret = process.env.ADMIN_SECRET;
    if (!adminSecret || req.headers['x-admin-secret'] !== adminSecret) {
      return res.status(403).json({ message: "Admin access required" });
    }

    const { cardType, cardId, cardData } = parseRequestBody(req.body);

    if (!cardType || !cardId) {
      return res.status(400).json({ msg: "cardType and cardId are required" });
    }

    try {
      let updatedCard;

      switch (cardType as CardType) {
        case 'weapon':
          updatedCard = await prisma.weapon.update({
            where: { id: cardId },
            data: cardData,
          });
          break;
        case 'attack':
          updatedCard = await prisma.attack.update({
            where: { id: cardId },
            data: cardData,
          });
          break;
        case 'sub_system':
          updatedCard = await prisma.subSystem.update({
            where: { id: cardId },
            data: cardData,
          });
          break;
        case 'skill':
          updatedCard = await prisma.skill.update({
            where: { id: cardId },
            data: cardData,
          });
          break;
        case 'terrain':
          updatedCard = await prisma.terrain.update({
            where: { id: cardId },
            data: cardData,
          });
          break;
        default:
          return res.status(400).json({ msg: "Invalid card type" });
      }

      invalidateCardCache();
      return res.status(200).json({ cardType, card: updatedCard });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ msg: "Something went wrong" });
    }
  } else if (req.method === "DELETE") {
    const token = await getToken({ req, cookieName: 'next-auth.session-token' });

    if (!token) {
      return res.status(401).json({ message: "Not Authenticated!" });
    }

    // Card data mutations require an admin secret — no public user should modify card definitions
    const adminSecret = process.env.ADMIN_SECRET;
    if (!adminSecret || req.headers['x-admin-secret'] !== adminSecret) {
      return res.status(403).json({ message: "Admin access required" });
    }

    // Support both query params and body for flexibility
    let cardType: string;
    let cardId: number;

    if (req.query.type) {
      // Query parameter approach (from CardList component)
      cardType = req.query.type as string;
      cardId = parseInt(cardIdentifier, 10);
    } else if (req.body) {
      // Body approach (legacy/alternative)
      const parsed = parseRequestBody(req.body);
      cardType = parsed.cardType;
      cardId = parsed.cardId;
    } else {
      return res.status(400).json({ msg: "cardType and cardId are required" });
    }

    if (!cardType || !cardId || isNaN(cardId)) {
      return res.status(400).json({ msg: "Valid cardType and cardId are required" });
    }

    try {
      let deletedCard;

      switch (cardType as CardType) {
        case 'weapon':
          deletedCard = await prisma.weapon.delete({
            where: { id: cardId },
          });
          break;
        case 'attack':
          deletedCard = await prisma.attack.delete({
            where: { id: cardId },
          });
          break;
        case 'sub_system':
          deletedCard = await prisma.subSystem.delete({
            where: { id: cardId },
          });
          break;
        case 'skill':
          deletedCard = await prisma.skill.delete({
            where: { id: cardId },
          });
          break;
        case 'terrain':
          deletedCard = await prisma.terrain.delete({
            where: { id: cardId },
          });
          break;
        default:
          return res.status(400).json({ msg: "Invalid card type" });
      }

      invalidateCardCache();
      return res.status(200).json({ cardType, card: deletedCard });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ msg: "Something went wrong" });
    }
  } else {
    return res.status(405).json({ msg: "Method not allowed" });
  }
}
