import { NextApiRequest, NextApiResponse } from "next";
import prisma, { DECK_CARD_RELATIONS } from "../../../../lib/prisma";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).json({ msg: "Method not allowed" });
  }

  const userId = req.query.id as string;

  if (!userId) {
    return res.status(400).json({ msg: "userId is required" });
  }

  try {
    const data = await prisma.deck.findMany({
      where: { userId },
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
        deckCards: {
          include: DECK_CARD_RELATIONS,
        },
        _count: {
          select: {
            deckCards: true,
          },
        },
      },
      take: 20,
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json(data);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Something went wrong" });
  }
}
