import { NextApiRequest, NextApiResponse } from "next";
import { getToken } from "next-auth/jwt";
import { validateDeck } from "../../../lib/deckValidation";
import { parseRequestBody } from "../../../lib/api";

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

  const { deckId, pilotRank, format } = parseRequestBody(req.body);

  if (!deckId) {
    return res.status(400).json({ msg: "deckId is required" });
  }

  try {
    const validation = await validateDeck(deckId, pilotRank, format);

    return res.status(200).json(validation);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Something went wrong" });
  }
}
