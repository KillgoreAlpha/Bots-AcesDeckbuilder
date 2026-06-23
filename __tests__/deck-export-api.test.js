jest.mock('next-auth/jwt', () => ({
  getToken: jest.fn(),
}));

const mockPrisma = {
  deck: { findUnique: jest.fn() },
  extra: { findMany: jest.fn() },
};

jest.mock('../lib/prisma', () => ({
  __esModule: true,
  default: mockPrisma,
  DECK_CARD_RELATIONS: {
    weapon: true,
    attack: true,
    subSystem: true,
    skill: true,
    terrain: true,
  },
}));

jest.mock('../lib/exportUtils', () => ({
  buildDeckExportData: jest.fn(() => ({ format: 'bots-and-aces-deck', deck: { name: 'My Deck' } })),
  buildExtraImageList: jest.fn(() => []),
}));

const handler = require('../pages/api/decks/[id]/export').default;
const { getToken } = require('next-auth/jwt');
const { buildDeckExportData } = require('../lib/exportUtils');

function makeReq(method = 'GET', query = {}) {
  return { method, query: { id: 'deck-1', ...query }, headers: {} };
}

function makeRes() {
  let statusCode = 200;
  const headers = {};
  const res = {
    status: jest.fn((code) => { statusCode = code; return res; }),
    json: jest.fn((data) => ({ statusCode, data })),
    setHeader: jest.fn((key, val) => { headers[key] = val; }),
    end: jest.fn((body) => ({ statusCode, body })),
    getHeaders: () => headers,
    getStatusCode: () => statusCode,
  };
  return res;
}

const PUBLIC_DECK = {
  id: 'deck-1',
  title: 'My Deck',
  isPublic: true,
  userId: 'owner-1',
  pilotRank: 3,
  totalBuildPoints: 100,
  isLegal: true,
  description: '',
  createdAt: new Date(),
  user: { name: 'Alice', email: 'alice@example.com' },
  deckCards: [],
};

const PRIVATE_DECK = { ...PUBLIC_DECK, isPublic: false };

beforeEach(() => {
  jest.resetAllMocks();
  getToken.mockResolvedValue(null);
  mockPrisma.extra.findMany.mockResolvedValue([]);
});

describe('GET /api/decks/[id]/export', () => {
  test('returns 405 for non-GET requests', async () => {
    const req = makeReq('POST');
    const res = makeRes();
    await handler(req, res);
    expect(res.status).toHaveBeenCalledWith(405);
  });

  test('returns 404 when deck does not exist', async () => {
    mockPrisma.deck.findUnique.mockResolvedValue(null);
    const req = makeReq();
    const res = makeRes();
    await handler(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('returns 200 with JSON for a public deck (no auth)', async () => {
    mockPrisma.deck.findUnique.mockResolvedValue(PUBLIC_DECK);
    getToken.mockResolvedValue(null);
    const req = makeReq();
    const res = makeRes();
    await handler(req, res);
    expect(res.status).not.toHaveBeenCalledWith(403);
    expect(buildDeckExportData).toHaveBeenCalledWith(PUBLIC_DECK, { includeExtras: false, extraRecords: {} });
    expect(res.end).toHaveBeenCalled();
  });

  test('returns 403 for a private deck when not authenticated', async () => {
    mockPrisma.deck.findUnique.mockResolvedValue(PRIVATE_DECK);
    getToken.mockResolvedValue(null);
    const req = makeReq();
    const res = makeRes();
    await handler(req, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  test('returns 403 for a private deck when authenticated as non-owner', async () => {
    mockPrisma.deck.findUnique.mockResolvedValue(PRIVATE_DECK);
    getToken.mockResolvedValue({ id: 'other-user' });
    const req = makeReq();
    const res = makeRes();
    await handler(req, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  test('returns 200 for a private deck when authenticated as owner', async () => {
    mockPrisma.deck.findUnique.mockResolvedValue(PRIVATE_DECK);
    getToken.mockResolvedValue({ id: 'owner-1' });
    const req = makeReq();
    const res = makeRes();
    await handler(req, res);
    expect(res.status).not.toHaveBeenCalledWith(403);
    expect(res.end).toHaveBeenCalled();
  });

  test('sets Content-Disposition header with deck title', async () => {
    mockPrisma.deck.findUnique.mockResolvedValue(PUBLIC_DECK);
    const req = makeReq();
    const res = makeRes();
    await handler(req, res);
    const headers = res.getHeaders();
    expect(headers['Content-Disposition']).toContain('My_Deck_deck.json');
  });

  test('passes includeExtras:true and fetched extraRecords when ?extras=true', async () => {
    mockPrisma.deck.findUnique.mockResolvedValue(PUBLIC_DECK);
    mockPrisma.extra.findMany.mockResolvedValue([
      { cardNumber: 'X1', cardName: 'Ref', effect: 'See rules' },
    ]);
    const req = makeReq('GET', { extras: 'true' });
    const res = makeRes();
    await handler(req, res);
    expect(mockPrisma.extra.findMany).toHaveBeenCalled();
    expect(buildDeckExportData).toHaveBeenCalledWith(
      PUBLIC_DECK,
      expect.objectContaining({
        includeExtras: true,
        extraRecords: { X1: { cardNumber: 'X1', cardName: 'Ref', effect: 'See rules' } },
      })
    );
  });

  test('does not query extra table when ?extras is absent', async () => {
    mockPrisma.deck.findUnique.mockResolvedValue(PUBLIC_DECK);
    const req = makeReq();
    const res = makeRes();
    await handler(req, res);
    expect(mockPrisma.extra.findMany).not.toHaveBeenCalled();
  });
});
