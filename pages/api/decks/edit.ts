import { NextApiRequest, NextApiResponse } from "next";
import prisma, { DECK_CARD_RELATIONS } from "../../../lib/prisma";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).json({ msg: "Method not allowed" });
  }

  const deckId = req.query.id as string | undefined;

  if (!deckId) {
    return res.status(400).json({ msg: "id is required" });
  }

  try {
    const deck = await prisma.deck.findFirst({
      where: { id: deckId },
      include: {
        deckCards: {
          include: DECK_CARD_RELATIONS,
        },
      },
    });

    return res.status(200).json({ deck });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Something went wrong" });
  }
}
