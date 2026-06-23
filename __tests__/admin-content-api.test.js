jest.mock('next-auth/jwt', () => ({ getToken: jest.fn() }));

const mockPrisma = {
  deckCard: { deleteMany: jest.fn() },
  supportUnitLoadoutCard: { deleteMany: jest.fn() },
  supportUnitSlot: { deleteMany: jest.fn(), findMany: jest.fn() },
  deckView: { deleteMany: jest.fn() },
  deckLike: { deleteMany: jest.fn() },
  deckTag: { deleteMany: jest.fn() },
  deckPerformance: { deleteMany: jest.fn() },
  deckComment: { delete: jest.fn(), deleteMany: jest.fn() },
  deck: { delete: jest.fn() },
  adminLog: { create: jest.fn() },
};
jest.mock('../lib/prisma', () => mockPrisma);

const { getToken } = require('next-auth/jwt');
const { createMocks } = require('node-mocks-http');

beforeEach(() => {
  jest.clearAllMocks();
  getToken.mockResolvedValue({ id: 'admin-1', isAdmin: true });
  mockPrisma.adminLog.create.mockResolvedValue({});
});

describe('DELETE /api/admin/decks/[id]', () => {
  const handler = () => require('../pages/api/admin/decks/[id]').default;

  test('returns 403 for non-admin', async () => {
    getToken.mockResolvedValue({ id: 'u1', isAdmin: false });
    const { req, res } = createMocks({ method: 'DELETE', query: { id: 'd1' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(403);
  });

  test('deletes deck with all related records and writes log', async () => {
    mockPrisma.supportUnitSlot.findMany.mockResolvedValueOnce([{ id: 1 }]);
    [
      'supportUnitLoadoutCard','supportUnitSlot','deckCard','deckView','deckLike','deckTag','deckPerformance','deckComment',
    ].forEach(m => mockPrisma[m].deleteMany.mockResolvedValueOnce({ count: 0 }));
    mockPrisma.deck.delete.mockResolvedValueOnce({ id: 'd1' });
    const { req, res } = createMocks({ method: 'DELETE', query: { id: 'd1' }, body: { reason: 'spam' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(200);
    expect(mockPrisma.deck.delete).toHaveBeenCalledWith({ where: { id: 'd1' } });
    expect(mockPrisma.adminLog.create).toHaveBeenCalled();
  });
});

describe('DELETE /api/admin/comments/[id]', () => {
  const handler = () => require('../pages/api/admin/comments/[id]').default;

  test('returns 403 for non-admin', async () => {
    getToken.mockResolvedValue({ id: 'u1', isAdmin: false });
    const { req, res } = createMocks({ method: 'DELETE', query: { id: '5' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(403);
  });

  test('deletes comment and writes log', async () => {
    mockPrisma.deckComment.delete.mockResolvedValueOnce({ id: 5 });
    const { req, res } = createMocks({ method: 'DELETE', query: { id: '5' }, body: { reason: 'harassment' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(200);
    expect(mockPrisma.deckComment.delete).toHaveBeenCalledWith({ where: { id: 5 } });
    expect(mockPrisma.adminLog.create).toHaveBeenCalled();
  });
});
