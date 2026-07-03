import { NextApiRequest, NextApiResponse } from "next";
import { getToken } from "next-auth/jwt";
import { canAddCardToDeck } from "../../../lib/deckValidation";
import { parseRequestBody } from "../../../lib/api";

/**
 * API endpoint to check if a card can be added to a deck
 * without actually adding it. Useful for UI validation.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const token = await getToken({ req, cookieName: 'next-auth.session-token' });

  if (!token) {
    return res.status(401).json({ message: "Not Authenticated!" });
  }

  const {
    deckId,
    cardNumber,
    cardType,
    quantity = 1,
    isSideboard = false,
  } = parseRequestBody(req.body);

  if (!deckId || !cardNumber || !cardType) {
    return res.status(400).json({
      msg: "Missing required fields: deckId, cardNumber, cardType",
    });
  }

  try {
    const result = await canAddCardToDeck(
      deckId,
      cardNumber,
      cardType,
      quantity,
      isSideboard
    );

    return res.status(200).json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Something went wrong" });
  }
}
