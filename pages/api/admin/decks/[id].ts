import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../../../lib/prisma';
import { requireAdmin, writeAdminLog } from '../../../../lib/adminUtils';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') return res.status(405).json({ error: 'Method not allowed' });
  const auth = await requireAdmin(req, res);
  if (!auth) return;

  const deckId = req.query.id as string;
  const { reason } = req.body ?? {};

  const slots = await prisma.supportUnitSlot.findMany({ where: { deckId }, select: { id: true } });
  if (slots.length > 0) {
    await prisma.supportUnitLoadoutCard.deleteMany({ where: { slotId: { in: slots.map(s => s.id) } } });
  }
  await prisma.supportUnitSlot.deleteMany({ where: { deckId } });
  await prisma.deckCard.deleteMany({ where: { deckId } });
  await prisma.deckView.deleteMany({ where: { deckId } });
  await prisma.deckLike.deleteMany({ where: { deckId } });
  await prisma.deckTag.deleteMany({ where: { deckId } });
  await prisma.deckPerformance.deleteMany({ where: { deckId } });
  await prisma.deckComment.deleteMany({ where: { deckId } });
  await prisma.deck.delete({ where: { id: deckId } });
  await writeAdminLog({ adminId: auth.adminId, action: 'delete_deck', targetType: 'deck', targetId: deckId, reason });
  return res.status(200).json({ ok: true });
}
