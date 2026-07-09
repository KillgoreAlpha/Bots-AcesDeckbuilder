// Mock Prisma before requiring the handler
const mockPrisma = {
  deck: {
    findMany: jest.fn(),
    count: jest.fn(),
  },
  deckComment: {
    findMany: jest.fn(),
    count: jest.fn(),
  },
  deckLike: {
    findMany: jest.fn(),
    count: jest.fn(),
  },
  user: {
    findMany: jest.fn(),
    count: jest.fn(),
  },
};

jest.mock('../lib/prisma', () => mockPrisma);

const { createMocks } = require('node-mocks-http');
const handler = require('../pages/api/activity').default;

const VALID_DECK = {
  id: 'deck-1',
  title: 'Test Deck',
  description: '',
  pilotRank: 5,
  buildPoints: 400,
  views: 10,
  likes: 5,
  totalCards: 65,
  coverImage: null,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
  user: { id: 'user-1', name: 'Test User', image: null },
  _count: { deckComments: 0 },
};

beforeEach(() => {
  jest.clearAllMocks();

  mockPrisma.deck.findMany.mockResolvedValue([]);
  mockPrisma.deck.count.mockResolvedValue(0);
  mockPrisma.deckComment.findMany.mockResolvedValue([]);
  mockPrisma.deckComment.count.mockResolvedValue(0);
  mockPrisma.deckLike.findMany.mockResolvedValue([]);
  mockPrisma.deckLike.count.mockResolvedValue(0);
  mockPrisma.user.findMany.mockResolvedValue([]);
  mockPrisma.user.count.mockResolvedValue(0);
});

describe('GET /api/activity', () => {
  test('returns 405 for non-GET requests', async () => {
    const { req, res } = createMocks({ method: 'POST' });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(405);
  });

  test('returns expected response shape', async () => {
    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler(req, res);

    expect(res._getStatusCode()).toBe(200);
    const data = JSON.parse(res._getData());
    expect(data).toHaveProperty('activities');
    expect(data).toHaveProperty('trending');
    expect(data).toHaveProperty('activeBuilders');
    expect(data).toHaveProperty('statistics');
    expect(data).toHaveProperty('pagination');
  });

  test('recentDecks query includes user orphan filter', async () => {
    const { req, res } = createMocks({ method: 'GET', query: { type: 'decks' } });
    await handler(req, res);

    const deckCall = mockPrisma.deck.findMany.mock.calls.find(
      ([args]) => args.where?.isPublic === true
    );
    expect(deckCall).toBeDefined();
    const [args] = deckCall;
    expect(args.where).toHaveProperty('user');
    expect(args.where.user).toEqual({ id: { not: '' } });
  });

  test('trendingDecks query includes user orphan filter', async () => {
    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler(req, res);

    // Both findMany calls should have the user filter
    const allDeckCalls = mockPrisma.deck.findMany.mock.calls;
    allDeckCalls.forEach(([args]) => {
      expect(args.where.user).toEqual({ id: { not: '' } });
    });
  });

  test('maps deck events as deck_created activities', async () => {
    mockPrisma.deck.findMany.mockResolvedValue([VALID_DECK]);

    const { req, res } = createMocks({ method: 'GET', query: { type: 'decks' } });
    await handler(req, res);

    const data = JSON.parse(res._getData());
    expect(data.activities).toHaveLength(1);
    expect(data.activities[0].type).toBe('deck_created');
    expect(data.activities[0].data.deck.id).toBe('deck-1');
    expect(data.activities[0].data.user).toEqual(VALID_DECK.user);
  });

  test('filters by type=comments', async () => {
    mockPrisma.deckComment.findMany.mockResolvedValue([
      {
        id: 'c-1',
        comment: 'Great deck!',
        parentCommentId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        user: { id: 'user-2', name: 'Commenter', image: null },
        deck: { id: 'deck-1', title: 'Test Deck', user: { id: 'user-1', name: 'Owner' } },
        parentComment: null,
      },
    ]);

    const { req, res } = createMocks({ method: 'GET', query: { type: 'comments' } });
    await handler(req, res);

    const data = JSON.parse(res._getData());
    const commentActivities = data.activities.filter(a => a.type === 'comment_created');
    expect(commentActivities).toHaveLength(1);
    // Deck events should not be in activities list when type=comments, but
    // the trending sidebar query always runs unconditionally
    const deckActivities = data.activities.filter(a => a.type === 'deck_created');
    expect(deckActivities).toHaveLength(0);
  });

  test('type=all requests enough rows per type to cover later pages', async () => {
    // Regression test: each per-type query used to always take exactly 10
    // rows when type=all, regardless of page, so "Load More" could never
    // reach activity older than the 10 most-recent-per-type. Page 2 at the
    // default limit (20) must now ask for at least 40 rows per type.
    const { req, res } = createMocks({
      method: 'GET',
      query: { type: 'all', page: '2', limit: '20' },
    });
    await handler(req, res);

    expect(res._getStatusCode()).toBe(200);
    expect(mockPrisma.deck.findMany.mock.calls[0][0].take).toBeGreaterThanOrEqual(40);
    expect(mockPrisma.deckComment.findMany.mock.calls[0][0].take).toBeGreaterThanOrEqual(40);
    expect(mockPrisma.deckLike.findMany.mock.calls[0][0].take).toBeGreaterThanOrEqual(40);
  });

  test('returns 500 on database error', async () => {
    mockPrisma.deck.findMany.mockRejectedValue(new Error('DB error'));

    const { req, res } = createMocks({ method: 'GET' });
    await handler(req, res);

    expect(res._getStatusCode()).toBe(500);
    const data = JSON.parse(res._getData());
    expect(data.message).toBe('Failed to fetch activity feed');
  });

  test('statistics block includes counts for all entity types', async () => {
    mockPrisma.deck.count.mockResolvedValue(5);
    mockPrisma.deckComment.count.mockResolvedValue(12);
    mockPrisma.deckLike.count.mockResolvedValue(30);
    mockPrisma.user.count.mockResolvedValue(4);

    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler(req, res);

    const data = JSON.parse(res._getData());
    expect(data.statistics).toEqual({
      totalPublicDecks: 5,
      totalComments: 12,
      totalLikes: 30,
      totalUsers: 4,
    });
  });
});
