import { NextApiRequest, NextApiResponse } from "next";

// The old OpenDeck.io `Card` model does not exist in the Bots and Aces schema.
// Cards are now split into Weapon, Attack, SubSystem, Skill, and Terrain models
// and are browsed via /api/cards or the deck builder, not per-user.
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).json({ msg: "Method not allowed" });
  }

  return res.status(200).json([]);
}
