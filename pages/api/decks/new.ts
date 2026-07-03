import { NextApiRequest, NextApiResponse } from "next";
import { getToken } from "next-auth/jwt";
import prisma from "../../../lib/prisma";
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

  const body = parseRequestBody(req.body);
  const {
    title,
    description,
    pilotRank,
    buildPoints,
    totalBuildPoints,
    totalCards,
    isLegal,
    isPublic,
    cards,
    terrainCardId,
    supportUnitSlots = [],
    weaponSystems = [],
  } = body;

  try {
    // Create deck cards array
    const deckCardsData = [];

    // Add terrain card if selected
    if (terrainCardId) {
      deckCardsData.push({
        cardType: "terrain",
        cardId: terrainCardId,
        cardNumber: "", // Will be populated if needed
        quantity: 1,
      });
    }

    // Add other cards
    if (cards && Array.isArray(cards)) {
      for (const card of cards) {
        deckCardsData.push({
          cardType: card.cardType,
          cardId: card.cardId,
          cardNumber: card.cardNumber,
          quantity: card.quantity || 1,
        });
      }
    }

    const slotsData = Array.isArray(supportUnitSlots)
      ? supportUnitSlots.map((slot: any) => ({
          cardNumber: slot.cardNumber,
          slotIndex: slot.slotIndex,
          loadout: {
            create: Array.isArray(slot.loadout)
              ? slot.loadout.map((lc: any) => ({
                  cardType: lc.cardType,
                  cardId: lc.cardId,
                  quantity: lc.quantity ?? 1,
                }))
              : [],
          },
        }))
      : [];

    // Create deck with cards
    const data = await prisma.deck.create({
      data: {
        title,
        description: description || "",
        userId: token.id as string,
        pilotRank: pilotRank || 1,
        buildPoints: buildPoints || 0,
        totalBuildPoints: totalBuildPoints || 0,
        totalCards: totalCards || 0,
        isLegal: isLegal !== undefined ? isLegal : true,
        isPublic: isPublic !== undefined ? isPublic : false,
        weaponSystems: JSON.stringify(weaponSystems),
        deckCards: {
          create: deckCardsData,
        },
        supportUnitSlots: {
          create: slotsData,
        },
      },
      include: {
        deckCards: true,
      },
    });

    return res.status(200).json(data);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Something went wrong" });
  }
}
