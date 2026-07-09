import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../../../../lib/prisma';
import { requireAdmin, writeAdminLog } from '../../../../../lib/adminUtils';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const auth = await requireAdmin(req, res);
  if (!auth) return;

  const targetId = req.query.id as string;

  if (req.method === 'GET') {
    const user = await prisma.user.findUnique({
      where: { id: targetId },
      select: {
        id: true, name: true, email: true, isAdmin: true, isBanned: true, image: true, createdAt: true,
        decks: { select: { id: true, title: true, isPublic: true, isHidden: true, createdAt: true }, orderBy: { createdAt: 'desc' }, take: 50 },
        deckComments: { select: { id: true, comment: true, deckId: true, createdAt: true }, orderBy: { createdAt: 'desc' }, take: 50 },
        _count: { select: { decks: true, deckComments: true } },
      },
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const { decks, deckComments, _count, ...userFields } = user;
    return res.status(200).json({
      user: userFields,
      decks,
      comments: deckComments,
      totalDecks: _count.decks,
      totalComments: _count.deckComments,
    });
  }

  if (req.method === 'DELETE') {
    if (targetId === auth.adminId) {
      return res.status(400).json({ error: 'Cannot delete yourself' });
    }
    const { reason } = req.body ?? {};
    const targetUser = await prisma.user.findUnique({ where: { id: targetId }, select: { name: true } });
    if (targetUser?.name === 'CBG-Admin') {
      return res.status(403).json({ error: 'CBG-Admin cannot be deleted' });
    }
    const deckIds = (
      await prisma.deck.findMany({ where: { userId: targetId }, select: { id: true } })
    ).map((d) => d.id);

    if (deckIds.length > 0) {
      const slotIds = (
        await prisma.supportUnitSlot.findMany({ where: { deckId: { in: deckIds } }, select: { id: true } })
      ).map((s) => s.id);
      if (slotIds.length > 0) {
        await prisma.supportUnitLoadoutCard.deleteMany({ where: { slotId: { in: slotIds } } });
      }
      await prisma.supportUnitSlot.deleteMany({ where: { deckId: { in: deckIds } } });
      await prisma.deckCard.deleteMany({ where: { deckId: { in: deckIds } } });
      await prisma.deckView.deleteMany({ where: { deckId: { in: deckIds } } });
      await prisma.deckLike.deleteMany({ where: { deckId: { in: deckIds } } });
      await prisma.deckTag.deleteMany({ where: { deckId: { in: deckIds } } });
      await prisma.deckPerformance.deleteMany({ where: { deckId: { in: deckIds } } });
      await prisma.deckComment.deleteMany({ where: { deckId: { in: deckIds } } });
      await prisma.deck.deleteMany({ where: { id: { in: deckIds } } });
    }
    await prisma.deckLike.deleteMany({ where: { userId: targetId } });
    await prisma.deckComment.deleteMany({ where: { userId: targetId } });
    await prisma.user.delete({ where: { id: targetId } });
    await writeAdminLog({ adminId: auth.adminId, action: 'delete_user', targetType: 'user', targetId, reason });
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
