jest.mock('next-auth/jwt', () => ({
  getToken: jest.fn(() => Promise.resolve({ id: 'test-user-id' })),
}));

const mockPrisma = {
  deck: {
    findUnique: jest.fn(),
    delete: jest.fn(),
  },
  deckCard: {
    deleteMany: jest.fn(),
  },
};

jest.mock('../lib/prisma', () => mockPrisma);

const { createMocks } = require('node-mocks-http');
const handler = require('../pages/api/decks/[id]').default;
const { getToken } = require('next-auth/jwt');

describe('DELETE /api/decks/[id] — ownership check', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Default: authenticated as user-1
    getToken.mockResolvedValue({ id: 'user-1' });
  });

  test('returns 401 when unauthenticated', async () => {
    getToken.mockResolvedValueOnce(null);
    const { req, res } = createMocks({ method: 'DELETE', query: { id: 'deck-1' } });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(401);
  });

  test('returns 404 when deck does not exist', async () => {
    mockPrisma.deck.findUnique.mockResolvedValueOnce(null);
    const { req, res } = createMocks({ method: 'DELETE', query: { id: 'deck-missing' } });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(404);
  });

  test('returns 403 when authenticated user does not own the deck', async () => {
    mockPrisma.deck.findUnique.mockResolvedValueOnce({ userId: 'user-2' });
    const { req, res } = createMocks({ method: 'DELETE', query: { id: 'deck-1' } });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(403);
    expect(mockPrisma.deck.delete).not.toHaveBeenCalled();
  });

  test('deletes deck cards then deck when owner makes request', async () => {
    mockPrisma.deck.findUnique.mockResolvedValueOnce({ userId: 'user-1' });
    mockPrisma.deckCard.deleteMany.mockResolvedValueOnce({ count: 5 });
    mockPrisma.deck.delete.mockResolvedValueOnce({ id: 'deck-1', title: 'My Deck' });

    const { req, res } = createMocks({ method: 'DELETE', query: { id: 'deck-1' } });
    await handler(req, res);

    expect(res._getStatusCode()).toBe(200);
    expect(mockPrisma.deckCard.deleteMany).toHaveBeenCalledWith({ where: { deckId: 'deck-1' } });
    expect(mockPrisma.deck.delete).toHaveBeenCalledWith({ where: { id: 'deck-1' } });
  });
});
