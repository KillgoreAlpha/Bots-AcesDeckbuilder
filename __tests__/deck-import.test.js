// Mock next-auth/jwt — the import handler uses getToken, not getSession
jest.mock('next-auth/jwt', () => ({
  getToken: jest.fn(),
}));

// Mock Prisma before requiring handler
const mockPrisma = {
  deck: { findUnique: jest.fn(), create: jest.fn() },
  weapon: { findUnique: jest.fn() },
  attack: { findUnique: jest.fn() },
  subSystem: { findUnique: jest.fn() },
  skill: { findUnique: jest.fn() },
  terrain: { findUnique: jest.fn() },
};

jest.mock('../lib/prisma', () => ({ __esModule: true, default: mockPrisma }));

// Also mock lib/api so parseRequestBody works in the test environment
jest.mock('../lib/api', () => ({
  parseRequestBody: (body) => (typeof body === 'string' ? JSON.parse(body) : body),
}));

const handler = require('../pages/api/decks/import').default;
const { getToken } = require('next-auth/jwt');

function makeReq(body, method = 'POST') {
  return {
    method,
    body: typeof body === 'string' ? body : JSON.stringify(body),
    headers: { 'content-type': 'application/json' },
  };
}

function makeRes() {
  let statusCode = 200;
  const res = {
    status: jest.fn((code) => {
      statusCode = code;
      return res;
    }),
    json: jest.fn((data) => ({ statusCode, data })),
    getStatusCode: () => statusCode,
  };
  return res;
}

beforeEach(() => {
  jest.resetAllMocks();
  // Restore the default authenticated token after each reset
  getToken.mockResolvedValue({ id: 'user-1', name: 'Test', email: 'test@example.com' });
});

describe('POST /api/decks/import', () => {
  test('returns 405 for non-POST requests', async () => {
    const req = makeReq({}, 'GET');
    const res = makeRes();

    await handler(req, res);

    expect(res.status).toHaveBeenCalledWith(405);
    expect(res.json).toHaveBeenCalledWith({ message: 'Method not allowed' });
  });

  test('returns 400 when body has neither deckData nor deckUrl', async () => {
    const req = makeReq({});
    const res = makeRes();

    await handler(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'Either deckData or deckUrl is required' });
  });

  test('URL clone: returns 404 when source deck not found', async () => {
    mockPrisma.deck.findUnique.mockResolvedValue(null);

    const req = makeReq({ deckUrl: 'https://example.com/decks/nonexistent-deck-id' });
    const res = makeRes();

    await handler(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Deck not found' });
  });

  test('URL clone: returns 403 for private deck not owned by the current user', async () => {
    mockPrisma.deck.findUnique.mockResolvedValue({
      id: 'source-deck-id',
      title: 'Private Deck',
      isPublic: false,
      userId: 'other-user', // different from session user 'user-1'
      deckCards: [],
    });

    const req = makeReq({ deckUrl: 'https://example.com/decks/source-deck-id' });
    const res = makeRes();

    await handler(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      message: 'You do not have permission to import this deck',
    });
  });

  test('URL clone: creates new deck with (Imported) suffix in title', async () => {
    const sourceDeck = {
      id: 'source-deck-id',
      title: 'My Public Deck',
      description: 'A great deck',
      isPublic: true,
      userId: 'other-user',
      pilotRank: 3,
      buildPoints: 500,
      totalBuildPoints: 450,
      totalCards: 60,
      isLegal: true,
      deckCards: [
        { cardType: 'weapon', cardId: 1, cardNumber: 'W001', quantity: 2 },
      ],
    };

    mockPrisma.deck.findUnique.mockResolvedValue(sourceDeck);
    mockPrisma.deck.create.mockResolvedValue({ id: 'new-deck-id' });

    const req = makeReq({ deckUrl: 'https://example.com/decks/source-deck-id' });
    const res = makeRes();

    await handler(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ deckId: 'new-deck-id' });
    expect(mockPrisma.deck.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          title: 'My Public Deck (Imported)',
          userId: 'user-1',
          isPublic: false,
        }),
      })
    );
  });

  test('JSON import: returns 422 for unrecognized format', async () => {
    const req = makeReq({
      deckData: {
        format: 'some-other-format',
        deck: { name: 'Test', cards: {} },
      },
    });
    const res = makeRes();

    await handler(req, res);

    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({ message: 'Unrecognized deck format' });
  });

  test('JSON import: creates deck and skips unresolved cards', async () => {
    // weapon W001 resolves, weapon W999 does not
    mockPrisma.weapon.findUnique
      .mockResolvedValueOnce({ id: 42 })   // W001 found
      .mockResolvedValueOnce(null);         // W999 not found

    const newDeckId = 'created-deck-id';
    mockPrisma.deck.create.mockResolvedValue({ id: newDeckId });

    const req = makeReq({
      deckData: {
        format: 'bots-and-aces-deck',
        deck: {
          name: 'Import Me',
          description: 'Testing import',
          pilotRank: 2,
          cards: {
            pilot: [],
            weapons: [
              { cardNumber: 'W001', type: 'weapon', quantity: 2 },
              { cardNumber: 'W999', type: 'weapon', quantity: 1 },
            ],
          },
          stats: { totalBuildPoints: 200, isLegal: true },
        },
      },
    });
    const res = makeRes();

    await handler(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ deckId: newDeckId });

    // Only W001 (resolved) should be included; W999 (null) must be skipped
    const createCall = mockPrisma.deck.create.mock.calls[0][0];
    const createdCards = createCall.data.deckCards.create;
    expect(createdCards).toHaveLength(1);
    expect(createdCards[0].cardNumber).toBe('W001');
    expect(createdCards[0].quantity).toBe(2);

    // Title should have (Imported) suffix
    expect(createCall.data.title).toBe('Import Me (Imported)');
    expect(createCall.data.userId).toBe('user-1');
  });
});
