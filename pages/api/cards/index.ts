import { NextApiRequest, NextApiResponse } from "next";
import { getAllCards, getCardCount, getCardsByType, getCardCountByType } from "../../../lib/cards";
import { parseRequestBody } from "../../../lib/api";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).json({ msg: "Method not allowed" });
  }

  // Handle both GET (query params) and POST (body) requests
  let takeInput: number | undefined, orderByInput: any, skipInput: number | undefined, cardType: string | undefined;
  
  if (req.method === "GET") {
    // GET request - use query parameters
    takeInput = req.query.take ? parseInt(req.query.take as string) : undefined;
    skipInput = req.query.skip ? parseInt(req.query.skip as string) : undefined;
    cardType = req.query.type as string || req.query.cardType as string || undefined;
    try {
      orderByInput = req.query.orderBy ? JSON.parse(req.query.orderBy as string) : undefined;
    } catch {
      return res.status(400).json({ message: 'Invalid orderBy parameter' });
    }
  } else {
    // POST request - use body
    const body = parseRequestBody(req.body);
    takeInput = body.take ? body.take : undefined;
    orderByInput = body.orderBy ? body.orderBy : undefined;
    skipInput = body.skip ? body.skip : undefined;
    cardType = body.cardType ? body.cardType : undefined;
  }

  try {
    let cards;
    let count;

    if (cardType) {
      // Get cards of a specific type
      const [rawCards, cardCount] = await Promise.all([
        getCardsByType(cardType as any, {
          take: takeInput,
          skip: skipInput,
          orderBy: orderByInput,
        }),
        getCardCountByType(cardType as any),
      ]);
      cards = (rawCards as any[]).map(card => ({ cardType, card }));
      count = cardCount;
    } else {
      // Get all cards across all types
      [cards, count] = await Promise.all([
        getAllCards({
          take: takeInput,
          skip: skipInput,
          orderBy: orderByInput,
        }),
        getCardCount(),
      ]);
    }

    const data = {
      cards,
      count,
    };
    return res.status(200).json(data);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Something went wrong" });
  }
}
