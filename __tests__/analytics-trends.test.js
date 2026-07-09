// Mock Prisma before requiring the handler
const mockPrisma = {
  deck: {
    findMany: jest.fn(),
    count: jest.fn(),
  },
  deckCard: {
    findMany: jest.fn(),
  },
  user: {
    findMany: jest.fn(),
    count: jest.fn(),
  },
  cardStatistic: {
    findUnique: jest.fn(),
    update: jest.fn(),
    create: jest.fn(),
    deleteMany: jest.fn(),
  },
  deckComment: {
    count: jest.fn(),
  },
  deckLike: {
    count: jest.fn(),
  },
};

jest.mock('../lib/prisma', () => mockPrisma);

const { createMocks } = require('node-mocks-http');
const handler = require('../pages/api/analytics/trends').default;
const updateStatsHandler = require('../pages/api/analytics/update-stats').default;

const VALID_DECK = {
  id: 'deck-1',
  title: 'Test Deck',
  description: 'A deck',
  pilotRank: 5,
  buildPoints: 400,
  views: 10,
  likes: 5,
  totalCards: 65,
  createdAt: new Date(),
  updatedAt: new Date(),
  user: { id: 'user-1', name: 'Test User', image: null },
  _count: { deckComments: 2 },
};

beforeEach(() => {
  jest.clearAllMocks();

  // Defaults: empty results for all queries
  mockPrisma.deck.findMany.mockResolvedValue([]);
  mockPrisma.deck.count.mockResolvedValue(0);
  mockPrisma.deckCard.findMany.mockResolvedValue([]);
  mockPrisma.user.findMany.mockResolvedValue([]);
  mockPrisma.user.count.mockResolvedValue(0);
});

describe('GET /api/analytics/trends', () => {
  test('returns 405 for non-GET requests', async () => {
    const { req, res } = createMocks({ method: 'POST' });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(405);
  });

  test('returns expected response shape on success', async () => {
    mockPrisma.deck.findMany.mockResolvedValue([VALID_DECK]);
    mockPrisma.deck.count.mockResolvedValue(3);
    mockPrisma.user.count.mockResolvedValue(2);

    const { req, res } = createMocks({ method: 'GET', query: { days: '7' } });
    await handler(req, res);

    expect(res._getStatusCode()).toBe(200);
    const data = JSON.parse(res._getData());
    expect(data).toHaveProperty('trendingDecks');
    expect(data).toHaveProperty('mostLikedDecks');
    expect(data).toHaveProperty('recentDecks');
    expect(data).toHaveProperty('topBuilders');
    expect(data).toHaveProperty('trendingCards');
    expect(data).toHaveProperty('globalStats');
    expect(data).toHaveProperty('recentActivity');
    expect(data).toHaveProperty('period');
  });

  test('includes user: { id: { not: "" } } filter on all three deck queries', async () => {
    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler(req, res);

    const calls = mockPrisma.deck.findMany.mock.calls;
    // Three deck queries: trendingDecks, mostLikedDecks, recentDecks
    expect(calls.length).toBe(3);
    calls.forEach(([args]) => {
      expect(args.where).toHaveProperty('user');
      expect(args.where.user).toEqual({ id: { not: '' } });
    });
  });

  test('maps trendingDecks with owner field from user relation', async () => {
    mockPrisma.deck.findMany
      .mockResolvedValueOnce([VALID_DECK]) // trendingDecks
      .mockResolvedValue([]);

    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler(req, res);

    expect(res._getStatusCode()).toBe(200);
    const data = JSON.parse(res._getData());
    expect(data.trendingDecks[0].owner).toEqual(VALID_DECK.user);
    expect(data.trendingDecks[0].comments).toBe(2);
  });

  test('aggregates trendingCards from recent deckCard activity', async () => {
    mockPrisma.deckCard.findMany.mockResolvedValue([
      { cardNumber: 'A001', cardType: 'weapon' },
      { cardNumber: 'A001', cardType: 'weapon' },
      { cardNumber: 'B001', cardType: 'attack' },
    ]);

    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler(req, res);

    const data = JSON.parse(res._getData());
    const a001 = data.trendingCards.find(c => c.cardNumber === 'A001');
    expect(a001).toBeDefined();
    expect(a001.recentAdditions).toBe(2);
    const b001 = data.trendingCards.find(c => c.cardNumber === 'B001');
    expect(b001.recentAdditions).toBe(1);
  });

  test('skips deckCards with empty cardNumber', async () => {
    mockPrisma.deckCard.findMany.mockResolvedValue([
      { cardNumber: '', cardType: 'terrain' },   // terrain saved without number
      { cardNumber: 'A001', cardType: 'weapon' },
    ]);

    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler(req, res);

    const data = JSON.parse(res._getData());
    expect(data.trendingCards).toHaveLength(1);
    expect(data.trendingCards[0].cardNumber).toBe('A001');
  });

  test('returns 500 on database error', async () => {
    mockPrisma.deck.findMany.mockRejectedValue(new Error('DB down'));

    const { req, res } = createMocks({ method: 'GET' });
    await handler(req, res);

    expect(res._getStatusCode()).toBe(500);
    const data = JSON.parse(res._getData());
    expect(data.message).toBe('Failed to fetch trending data');
  });

  test('uses days query param to set date range', async () => {
    const { req, res } = createMocks({ method: 'GET', query: { days: '30' } });
    await handler(req, res);

    const data = JSON.parse(res._getData());
    expect(data.period.days).toBe(30);
  });

  test('defaults to 7 days when days param is omitted', async () => {
    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler(req, res);

    const data = JSON.parse(res._getData());
    expect(data.period.days).toBe(7);
  });

  test('global deck counts filter out the orphan placeholder user', async () => {
    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler(req, res);

    expect(res._getStatusCode()).toBe(200);
    const calls = mockPrisma.deck.count.mock.calls;
    expect(calls.length).toBe(3);
    calls.forEach(([args]) => {
      expect(args.where.user).toEqual({ id: { not: '' } });
    });
  });

  test('recentActivity.decksCreated counts decks created within the selected period, not the display-capped recentDecks list', async () => {
    // Regression test: previously decksCreated was recentDecks.length, which
    // is capped at 10 and completely ignores the days filter.
    mockPrisma.deck.findMany.mockResolvedValue(Array(10).fill(VALID_DECK));
    mockPrisma.deck.count.mockResolvedValue(42);

    const { req, res } = createMocks({ method: 'GET', query: { days: '30' } });
    await handler(req, res);

    expect(res._getStatusCode()).toBe(200);
    const data = JSON.parse(res._getData());
    expect(data.recentActivity.decksCreated).toBe(42);

    const dateFilteredCall = mockPrisma.deck.count.mock.calls.find(
      ([args]) => args.where?.createdAt?.gte instanceof Date
    );
    expect(dateFilteredCall).toBeDefined();
  });

  test('topBuilders pulls a candidate pool ordered by deck count, not just the first 10', async () => {
    // Regression test: previously `take: 10` with no orderBy meant the top
    // builders by likes could be excluded before the in-memory sort ever ran.
    // 15 candidates here, with the highest-liked builder placed last in DB
    // order, must still surface first after sorting.
    const candidates = Array.from({ length: 15 }, (_, i) => ({
      id: `user-${i}`,
      name: `Builder ${i}`,
      image: null,
      _count: { decks: 1 },
      decks: [{ likes: i === 14 ? 1000 : i, views: 0 }],
    }));
    mockPrisma.user.findMany.mockResolvedValueOnce(candidates);

    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler(req, res);

    expect(res._getStatusCode()).toBe(200);
    const [args] = mockPrisma.user.findMany.mock.calls[0];
    expect(args.orderBy).toEqual({ decks: { _count: 'desc' } });
    expect(args.take).toBeGreaterThanOrEqual(15);

    const data = JSON.parse(res._getData());
    expect(data.topBuilders).toHaveLength(10);
    expect(data.topBuilders[0].id).toBe('user-14');
    expect(data.topBuilders[0].totalLikes).toBe(1000);
  });
});

// ─── update-stats cron auth ──────────────────────────────────────────────────

describe('POST /api/analytics/update-stats — cron auth', () => {
  const OLD_ENV = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...OLD_ENV, CRON_SECRET: 'test-cron-secret' };
    // Stub out the heavy DB work so the handler can complete
    mockPrisma.deckCard.findMany.mockResolvedValue([]);
  });

  afterEach(() => {
    process.env = OLD_ENV;
  });

  test('returns 401 when CRON_SECRET env var is not set', async () => {
    delete process.env.CRON_SECRET;
    const { req, res } = createMocks({ method: 'POST' });
    await updateStatsHandler(req, res);
    expect(res._getStatusCode()).toBe(401);
  });

  test('returns 401 when Authorization header is missing', async () => {
    const { req, res } = createMocks({ method: 'POST' });
    await updateStatsHandler(req, res);
    expect(res._getStatusCode()).toBe(401);
  });

  test('returns 401 when Authorization header has wrong secret', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      headers: { authorization: 'Bearer wrong-secret' },
    });
    await updateStatsHandler(req, res);
    expect(res._getStatusCode()).toBe(401);
  });

  test('proceeds when correct Bearer token is provided', async () => {
    mockPrisma.deckCard.findMany.mockResolvedValue([]);
    mockPrisma.cardStatistic.deleteMany.mockResolvedValue({ count: 0 });
    const { req, res } = createMocks({
      method: 'POST',
      headers: { authorization: 'Bearer test-cron-secret' },
    });
    await updateStatsHandler(req, res);
    expect(res._getStatusCode()).toBe(200);
  });
});
