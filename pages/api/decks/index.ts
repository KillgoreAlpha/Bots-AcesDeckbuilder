import { NextApiRequest, NextApiResponse } from "next";
import prisma, { DECK_CARD_RELATIONS } from "../../../lib/prisma";
import { parseRequestBody } from "../../../lib/api";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ msg: "Method not allowed" });
  }

  const body = parseRequestBody(req.body);
  const takeInput = body.take ? body.take : undefined;
  const orderByInput = body.orderBy ? body.orderBy : undefined;
  const skipInput = body.skip ? body.skip : undefined;

  try {
    const decks = await prisma.deck.findMany({
      where: {
        user: { id: { not: '' } },
      },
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
      take: takeInput,
      skip: skipInput,
      orderBy: orderByInput,
    });

    const count = await prisma.deck.count();

    const data = {
      decks,
      count,
    };
    return res.status(200).json(data);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Something went wrong" });
  }
}
