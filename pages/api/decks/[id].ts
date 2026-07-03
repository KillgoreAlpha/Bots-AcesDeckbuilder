import { NextApiRequest, NextApiResponse } from "next";
import { getToken } from "next-auth/jwt";
import prisma from "../../../lib/prisma";
import { parseRequestBody } from "../../../lib/api";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const token = await getToken({ req, cookieName: 'next-auth.session-token' });
  const id = req.query.id as string;

  if (req.method === "GET") {
    try {
      const decks = await prisma.deck.findMany({
        where: {
          userId: id,
        },
        select: {
          id: true,
          title: true,
        },
      });

      const data = {
        decks,
      };

      return res.status(200).json(data);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ msg: "Something went wrong" });
    }
  } else if (req.method === "PUT") {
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
      // Verify deck ownership
      const existingDeck = await prisma.deck.findUnique({
        where: { id: id },
        select: { userId: true },
      });

      if (!existingDeck) {
        return res.status(404).json({ message: "Deck not found" });
      }

      if (existingDeck.userId !== (token.id as string)) {
        return res.status(403).json({ message: "Not authorized to edit this deck" });
      }

      // Delete existing deck cards
      await prisma.deckCard.deleteMany({
        where: { deckId: id },
      });

      // Delete existing support unit slots (cascade deletes loadout cards)
      await prisma.supportUnitSlot.deleteMany({
        where: { deckId: id },
      });

      // Create new deck cards array
      const deckCardsData = [];

      // Add terrain card if selected
      if (terrainCardId) {
        const terrainCard = await prisma.terrain.findUnique({
          where: { id: typeof terrainCardId === 'string' ? parseInt(terrainCardId, 10) : terrainCardId },
          select: { cardNumber: true },
        });
        deckCardsData.push({
          cardType: "terrain",
          cardId: terrainCardId,
          cardNumber: terrainCard?.cardNumber ?? "",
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

      // Update deck and create new deck cards
      const updatedDeck = await prisma.deck.update({
        where: { id: id },
        data: {
          title,
          description,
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

      return res.status(200).json(updatedDeck);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ msg: "Something went wrong" });
    }
  } else if (req.method === "DELETE") {
    if (!token) {
      return res.status(401).json({ message: "Not Authenticated!" });
    }
    try {
      const deckToDelete = await prisma.deck.findUnique({
        where: { id },
        select: { userId: true },
      });

      if (!deckToDelete) {
        return res.status(404).json({ msg: "Deck not found" });
      }

      if (deckToDelete.userId !== (token.id as string)) {
        return res.status(403).json({ msg: "Not authorized to delete this deck" });
      }

      await prisma.deckCard.deleteMany({ where: { deckId: id } });
      const deleteDeck = await prisma.deck.delete({ where: { id } });

      return res.status(200).json(deleteDeck);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ msg: "Something went wrong" });
    }
  } else {
    return res.status(405).json({ msg: "Method not allowed" });
  }
}
