import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../../../lib/prisma';
import { requireAdmin, writeAdminLog } from '../../../../lib/adminUtils';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') return res.status(405).json({ error: 'Method not allowed' });
  const auth = await requireAdmin(req, res);
  if (!auth) return;

  const deckId = req.query.id as string;
  const { reason } = req.body ?? {};

  // All child relations (deckCards, supportUnitSlots + their loadout cards,
  // deckViews, deckLikes, deckTags, deckPerformance, deckComments) declare
  // onDelete: Cascade in schema.prisma, so deleting the deck removes them
  // all at the DB level -- no need to delete each child table first.
  await prisma.deck.delete({ where: { id: deckId } });
  await writeAdminLog({ adminId: auth.adminId, action: 'delete_deck', targetType: 'deck', targetId: deckId, reason });
  return res.status(200).json({ ok: true });
}
