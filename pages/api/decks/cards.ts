import { NextApiRequest, NextApiResponse } from "next";
import prisma, { DECK_CARD_RELATIONS } from "../../../lib/prisma";
import { parseRequestBody } from "../../../lib/api";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === "POST") {
    const { id: deckId } = parseRequestBody(req.body);
    try {
      const deck = await prisma.deck.findFirst({
        where: {
          id: deckId,
        },
        include: {
          deckCards: {
            include: DECK_CARD_RELATIONS,
          },
          supportUnitSlots: {
            include: {
              loadout: true,
            },
            orderBy: [{ cardNumber: 'asc' }, { slotIndex: 'asc' }],
          },
          _count: {
            select: {
              deckCards: true,
            },
          },
        },
      });

      return res.status(200).json(deck);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ msg: "Something went wrong" });
    }
  } else if (req.method === "DELETE") {
    const { id } = parseRequestBody(req.body);
    try {
      const deletedDeckCard = await prisma.deckCard.delete({
        where: {
          id: id,
        },
      });

      return res.status(200).json(deletedDeckCard);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ msg: "Something went wrong" });
    }
  } else {
    return res.status(405).json({ msg: "Method not allowed" });
  }
}
