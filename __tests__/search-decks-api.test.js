// Mock Prisma before requiring the handler
const mockPrisma = {
  deck: {
    findMany: jest.fn(),
    count: jest.fn(),
  },
};

jest.mock('../lib/prisma', () => mockPrisma);

const { createMocks } = require('node-mocks-http');
const handler = require('../pages/api/search/decks').default;

const VALID_DECK = {
  id: 'deck-1',
  title: 'Alpha Deck',
  description: 'A solid build',
  pilotRank: 3,
  buildPoints: 500,
  views: 20,
  likes: 8,
  totalCards: 65,
  coverImage: null,
  isPublic: true,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
  user: { id: 'user-1', name: 'Builder', image: null },
  deckTags: [],
  _count: { deckComments: 3 },
};

beforeEach(() => {
  jest.clearAllMocks();
  mockPrisma.deck.findMany.mockResolvedValue([]);
  mockPrisma.deck.count.mockResolvedValue(0);
});

describe('GET /api/search/decks', () => {
  test('returns 405 for non-GET requests', async () => {
    const { req, res } = createMocks({ method: 'POST' });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(405);
  });

  test('returns paginated response shape', async () => {
    mockPrisma.deck.findMany.mockResolvedValue([VALID_DECK]);
    mockPrisma.deck.count.mockResolvedValue(1);

    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler(req, res);

    expect(res._getStatusCode()).toBe(200);
    const data = JSON.parse(res._getData());
    expect(data).toHaveProperty('decks');
    expect(data).toHaveProperty('pagination');
    expect(data.pagination).toMatchObject({
      currentPage: 1,
      totalPages: 1,
      totalCount: 1,
    });
  });

  test('always includes user orphan filter in where clause', async () => {
    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler(req, res);

    const [findManyArgs] = mockPrisma.deck.findMany.mock.calls[0];
    const orphanFilter = findManyArgs.where.AND.find(
      clause => clause.user?.id?.not === ''
    );
    expect(orphanFilter).toBeDefined();
  });

  test('formats decks with flattened tags and commentCount', async () => {
    const deckWithTags = {
      ...VALID_DECK,
      deckTags: [
        { tag: { id: 1, tagName: 'Aggressive' } },
        { tag: { id: 2, tagName: 'Beam' } },
      ],
    };
    mockPrisma.deck.findMany.mockResolvedValue([deckWithTags]);
    mockPrisma.deck.count.mockResolvedValue(1);

    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler(req, res);

    const data = JSON.parse(res._getData());
    const deck = data.decks[0];
    expect(deck.tags).toEqual([
      { id: 1, tagName: 'Aggressive' },
      { id: 2, tagName: 'Beam' },
    ]);
    expect(deck.commentCount).toBe(3);
  });

  test('applies isPublic=true filter', async () => {
    const { req, res } = createMocks({ method: 'GET', query: { isPublic: 'true' } });
    await handler(req, res);

    const [findManyArgs] = mockPrisma.deck.findMany.mock.calls[0];
    const publicFilter = findManyArgs.where.AND.find(c => c.isPublic === true);
    expect(publicFilter).toBeDefined();
  });

  test('applies pilotRank filter', async () => {
    const { req, res } = createMocks({ method: 'GET', query: { pilotRank: '5' } });
    await handler(req, res);

    const [findManyArgs] = mockPrisma.deck.findMany.mock.calls[0];
    const rankFilter = findManyArgs.where.AND.find(c => c.pilotRank === 5);
    expect(rankFilter).toBeDefined();
  });

  test('applies text search filter', async () => {
    const { req, res } = createMocks({ method: 'GET', query: { q: 'beam' } });
    await handler(req, res);

    const [findManyArgs] = mockPrisma.deck.findMany.mock.calls[0];
    const textFilter = findManyArgs.where.AND.find(c => c.OR);
    expect(textFilter).toBeDefined();
    expect(textFilter.OR).toEqual(
      expect.arrayContaining([
        { title: { contains: 'beam' } },
        { description: { contains: 'beam' } },
      ])
    );
  });

  test('sorts by likes when sortBy=popular', async () => {
    const { req, res } = createMocks({ method: 'GET', query: { sortBy: 'popular' } });
    await handler(req, res);

    const [findManyArgs] = mockPrisma.deck.findMany.mock.calls[0];
    expect(findManyArgs.orderBy).toEqual({ likes: 'desc' });
  });

  test('sorts by createdAt by default', async () => {
    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler(req, res);

    const [findManyArgs] = mockPrisma.deck.findMany.mock.calls[0];
    expect(findManyArgs.orderBy).toEqual({ createdAt: 'desc' });
  });

  test('paginates with page and limit params', async () => {
    mockPrisma.deck.count.mockResolvedValue(50);
    const { req, res } = createMocks({ method: 'GET', query: { page: '3', limit: '10' } });
    await handler(req, res);

    const [findManyArgs] = mockPrisma.deck.findMany.mock.calls[0];
    expect(findManyArgs.skip).toBe(20); // (3-1) * 10
    expect(findManyArgs.take).toBe(10);

    const data = JSON.parse(res._getData());
    expect(data.pagination.currentPage).toBe(3);
    expect(data.pagination.totalPages).toBe(5);
  });

  test('returns 500 on database error', async () => {
    mockPrisma.deck.findMany.mockRejectedValue(new Error('DB error'));

    const { req, res } = createMocks({ method: 'GET' });
    await handler(req, res);

    expect(res._getStatusCode()).toBe(500);
    const data = JSON.parse(res._getData());
    expect(data.message).toBe('Failed to search decks');
  });
});
