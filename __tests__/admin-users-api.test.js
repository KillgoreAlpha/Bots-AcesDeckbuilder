jest.mock('next-auth/jwt', () => ({ getToken: jest.fn() }));

const mockPrisma = {
  user: {
    findMany: jest.fn(),
    count: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  deck: { findMany: jest.fn(), updateMany: jest.fn(), deleteMany: jest.fn() },
  deckComment: { deleteMany: jest.fn() },
  deckLike: { deleteMany: jest.fn() },
  deckCard: { deleteMany: jest.fn() },
  deckView: { deleteMany: jest.fn() },
  deckTag: { deleteMany: jest.fn() },
  deckPerformance: { deleteMany: jest.fn() },
  supportUnitLoadoutCard: { deleteMany: jest.fn() },
  supportUnitSlot: { findMany: jest.fn(), deleteMany: jest.fn() },
  adminLog: { create: jest.fn() },
};
jest.mock('../lib/prisma', () => mockPrisma);

const { getToken } = require('next-auth/jwt');
const { createMocks } = require('node-mocks-http');

function asAdmin() {
  getToken.mockResolvedValue({ id: 'admin-1', isAdmin: true });
}
function asNonAdmin() {
  getToken.mockResolvedValue({ id: 'user-1', isAdmin: false });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockPrisma.adminLog.create.mockResolvedValue({});
});

// ---- /api/admin/users (list) ----
describe('GET /api/admin/users', () => {
  const handler = () => require('../pages/api/admin/users/index').default;

  test('returns 403 for non-admin', async () => {
    asNonAdmin();
    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(403);
  });

  test('returns paginated user list for admin', async () => {
    asAdmin();
    mockPrisma.user.findMany.mockResolvedValueOnce([
      { id: 'u1', name: 'Alice', email: 'a@b.com', isAdmin: false, isBanned: false, createdAt: new Date(), _count: { decks: 3 } },
    ]);
    mockPrisma.user.count.mockResolvedValueOnce(1);
    const { req, res } = createMocks({ method: 'GET', query: { page: '1' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(200);
    const data = res._getJSONData();
    expect(data.users).toHaveLength(1);
    expect(data.total).toBe(1);
  });
});

// ---- /api/admin/users/[id] (detail + delete) ----
describe('GET /api/admin/users/[id]', () => {
  const handler = () => require('../pages/api/admin/users/[id]/index').default;

  test('returns 403 for non-admin', async () => {
    asNonAdmin();
    const { req, res } = createMocks({ method: 'GET', query: { id: 'u1' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(403);
  });

  test('returns 404 when user not found', async () => {
    asAdmin();
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    const { req, res } = createMocks({ method: 'GET', query: { id: 'u-missing' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(404);
  });

  test('returns user detail for admin', async () => {
    asAdmin();
    mockPrisma.user.findUnique.mockResolvedValueOnce({
      id: 'u1', name: 'Alice', email: 'a@b.com', isAdmin: false, isBanned: false, image: null, createdAt: new Date(),
      decks: [{ id: 'd1', title: 'My Deck', isPublic: true, isHidden: false, createdAt: new Date() }],
      deckComments: [{ id: 1, comment: 'nice', deckId: 'd1', createdAt: new Date() }],
      _count: { decks: 1, deckComments: 1 },
    });
    const { req, res } = createMocks({ method: 'GET', query: { id: 'u1' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(200);
    const data = res._getJSONData();
    expect(data.user.name).toBe('Alice');
    expect(data.decks).toHaveLength(1);
    expect(data.totalDecks).toBe(1);
    expect(data.totalComments).toBe(1);
  });
});

describe('DELETE /api/admin/users/[id]', () => {
  const handler = () => require('../pages/api/admin/users/[id]/index').default;

  test('returns 403 for non-admin', async () => {
    asNonAdmin();
    const { req, res } = createMocks({ method: 'DELETE', query: { id: 'u1' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(403);
  });

  test('returns 400 when admin tries to delete themselves', async () => {
    asAdmin();
    const { req, res } = createMocks({ method: 'DELETE', query: { id: 'admin-1' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(400);
    expect(mockPrisma.user.delete).not.toHaveBeenCalled();
  });

  test('deletes user and writes log', async () => {
    asAdmin();
    mockPrisma.deck.findMany.mockResolvedValueOnce([{ id: 'd1' }]);
    mockPrisma.supportUnitSlot.findMany.mockResolvedValueOnce([{ id: 1 }]);
    ['supportUnitLoadoutCard','supportUnitSlot','deckCard','deckView','deckLike','deckTag','deckPerformance','deckComment','deck'].forEach(
      m => mockPrisma[m].deleteMany.mockResolvedValueOnce({ count: 0 })
    );
    mockPrisma.deckLike.deleteMany.mockResolvedValueOnce({ count: 0 });
    mockPrisma.deckComment.deleteMany.mockResolvedValueOnce({ count: 0 });
    mockPrisma.user.delete.mockResolvedValueOnce({ id: 'u1' });
    const { req, res } = createMocks({ method: 'DELETE', query: { id: 'u1' }, body: { reason: 'spammer' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(200);
    expect(mockPrisma.user.delete).toHaveBeenCalledWith({ where: { id: 'u1' } });
    expect(mockPrisma.adminLog.create).toHaveBeenCalled();
  });
});

// ---- ban / unban ----
describe('POST /api/admin/users/[id]/ban', () => {
  const handler = () => require('../pages/api/admin/users/[id]/ban').default;

  test('returns 403 for non-admin', async () => {
    asNonAdmin();
    const { req, res } = createMocks({ method: 'POST', query: { id: 'u1' }, body: { hideContent: false } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(403);
  });

  test('returns 400 when admin tries to ban themselves', async () => {
    asAdmin();
    const { req, res } = createMocks({ method: 'POST', query: { id: 'admin-1' }, body: {} });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(400);
    expect(mockPrisma.user.update).not.toHaveBeenCalled();
  });

  test('bans user and hides decks when hideContent is true', async () => {
    asAdmin();
    mockPrisma.user.update.mockResolvedValueOnce({ id: 'u1' });
    mockPrisma.deck.updateMany.mockResolvedValueOnce({ count: 2 });
    const { req, res } = createMocks({ method: 'POST', query: { id: 'u1' }, body: { reason: 'bad actor', hideContent: true } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(200);
    expect(mockPrisma.user.update).toHaveBeenCalledWith({ where: { id: 'u1' }, data: { isBanned: true } });
    expect(mockPrisma.deck.updateMany).toHaveBeenCalledWith({ where: { userId: 'u1' }, data: { isHidden: true } });
  });

  test('bans user without hiding decks when hideContent is false', async () => {
    asAdmin();
    mockPrisma.user.update.mockResolvedValueOnce({ id: 'u1' });
    const { req, res } = createMocks({ method: 'POST', query: { id: 'u1' }, body: { hideContent: false } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(200);
    expect(mockPrisma.deck.updateMany).not.toHaveBeenCalled();
  });
});

describe('POST /api/admin/users/[id]/unban', () => {
  const handler = () => require('../pages/api/admin/users/[id]/unban').default;

  test('unbans user', async () => {
    asAdmin();
    mockPrisma.user.update.mockResolvedValueOnce({ id: 'u1' });
    const { req, res } = createMocks({ method: 'POST', query: { id: 'u1' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(200);
    expect(mockPrisma.user.update).toHaveBeenCalledWith({ where: { id: 'u1' }, data: { isBanned: false } });
  });
});

// ---- promote / demote ----
describe('POST /api/admin/users/[id]/promote', () => {
  const handler = () => require('../pages/api/admin/users/[id]/promote').default;

  test('promotes user to admin', async () => {
    asAdmin();
    mockPrisma.user.update.mockResolvedValueOnce({ id: 'u1' });
    const { req, res } = createMocks({ method: 'POST', query: { id: 'u1' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(200);
    expect(mockPrisma.user.update).toHaveBeenCalledWith({ where: { id: 'u1' }, data: { isAdmin: true } });
  });
});

describe('POST /api/admin/users/[id]/demote', () => {
  const handler = () => require('../pages/api/admin/users/[id]/demote').default;

  test('returns 400 when admin tries to demote themselves', async () => {
    getToken.mockResolvedValue({ id: 'admin-1', isAdmin: true });
    const { req, res } = createMocks({ method: 'POST', query: { id: 'admin-1' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(400);
  });

  test('demotes another admin', async () => {
    asAdmin();
    mockPrisma.user.update.mockResolvedValueOnce({ id: 'u2' });
    const { req, res } = createMocks({ method: 'POST', query: { id: 'u2' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(200);
    expect(mockPrisma.user.update).toHaveBeenCalledWith({ where: { id: 'u2' }, data: { isAdmin: false } });
  });
});
