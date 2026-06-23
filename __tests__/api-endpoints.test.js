// Mock Next-Auth first
jest.mock('next-auth/next', () => ({
  getServerSession: jest.fn(() =>
    Promise.resolve({
      user: { id: 'test-user-id', name: 'Test User', email: 'test@example.com' }
    })
  )
}));


// Mock Prisma before requiring any handlers
const mockPrisma = {
  deck: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  deckCard: {
    findMany: jest.fn(),
    create: jest.fn(),
    aggregate: jest.fn(),
    deleteMany: jest.fn(),
  },
  weapon: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  attack: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  subSystem: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  skill: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  terrain: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  user: {
    findUnique: jest.fn(),
  },
};

jest.mock('../lib/prisma', () => mockPrisma);

// Now require handlers after mocks are set up
const { createMocks } = require('node-mocks-http');
const handler = require('../pages/api/decks/validate').default;
const addCardHandler = require('../pages/api/decks/add').default;
const canAddCardHandler = require('../pages/api/decks/canAddCard').default;
const cardsHandler = require('../pages/api/cards/index').default;
const deckHandler = require('../pages/api/decks/index').default;

describe('API Endpoints Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('/api/decks/validate', () => {
    test('should validate a legal deck', async () => {
      const mockDeck = {
        id: 'test-deck-id',
        pilotRank: 5,
        format: 'standard',
        userId: 'test-user-id'
      };

      // Mock a valid deck with proper card distribution
      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
      mockPrisma.deckCard.findMany.mockResolvedValue([
        {
          cardType: 'terrain',
          quantity: 1,
          terrain: { cardName: 'Urban Terrain' }
        }
      ]);
      mockPrisma.deckCard.aggregate
        .mockResolvedValueOnce({ _sum: { quantity: 0 } }) // main deck
        .mockResolvedValueOnce({ _sum: { quantity: 0 } }) // sideboard
        .mockResolvedValueOnce({ _sum: { quantity: 60 } }); // pilot deck

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          deckId: 'test-deck-id',
          pilotRank: 5,
          format: 'standard'
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.buildPoints).toBeDefined();
      expect(data.pilotDeck).toBeDefined();
      expect(data.skillRanks).toBeDefined();
    });

    test('should return validation errors for illegal deck', async () => {
      const mockDeck = {
        id: 'test-deck-id',
        pilotRank: 5,
        format: 'standard',
        userId: 'test-user-id'
      };

      // Mock an invalid deck (no terrain, wrong pilot deck size)
      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
      mockPrisma.deckCard.findMany.mockResolvedValue([]);
      mockPrisma.deckCard.aggregate
        .mockResolvedValueOnce({ _sum: { quantity: 0 } }) // main deck
        .mockResolvedValueOnce({ _sum: { quantity: 0 } }) // sideboard
        .mockResolvedValueOnce({ _sum: { quantity: 45 } }); // pilot deck (invalid)

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          deckId: 'test-deck-id'
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.isValid).toBe(false);
      expect(data.errors).toContain(expect.stringContaining('Pilot Deck must have exactly 60 cards'));
      expect(data.errors).toContain(expect.stringContaining('Deck must include exactly 1 terrain card'));
    });

    test('should return 404 for non-existent deck', async () => {
      mockPrisma.deck.findUnique.mockResolvedValue(null);

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          deckId: 'non-existent-deck'
        },
      });

      await handler(req, res);

      const data = JSON.parse(res._getData());
      expect(data.errors).toContain('Deck not found');
    });

    test('should handle method not allowed', async () => {
      const { req, res } = createMocks({
        method: 'GET',
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(405);
    });
  });

  describe('/api/decks/canAddCard', () => {
    beforeEach(() => {
      const mockDeck = {
        id: 'test-deck-id',
        pilotRank: 5,
        format: 'standard',
        userId: 'test-user-id'
      };
      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
    });

    test('should allow adding valid card', async () => {
      const mockWeapon = {
        cardName: 'Test Weapon',
        buildPoint: 50
      };

      mockPrisma.weapon.findUnique.mockResolvedValue(mockWeapon);
      mockPrisma.deckCard.findMany.mockResolvedValue([]);
      mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 30 } });

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          deckId: 'test-deck-id',
          cardNumber: 'W001',
          cardType: 'weapon',
          quantity: 1,
          isSideboard: false
        },
      });

      await canAddCardHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.canAdd).toBe(true);
    });

    test('should prevent adding card that exceeds build point limit', async () => {
      const mockWeapon = {
        cardName: 'Expensive Weapon',
        buildPoint: 500
      };

      mockPrisma.weapon.findUnique.mockResolvedValue(mockWeapon);
      mockPrisma.deckCard.findMany.mockResolvedValue([
        {
          cardType: 'weapon',
          quantity: 1,
          weapon: { buildPoint: 400, cardName: 'Existing Weapon' }
        }
      ]);

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          deckId: 'test-deck-id',
          cardNumber: 'W999',
          cardType: 'weapon',
          quantity: 1
        },
      });

      await canAddCardHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.canAdd).toBe(false);
      expect(data.reason).toContain('Would exceed build point limit');
    });

    test('should prevent sideboard cards', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          deckId: 'test-deck-id',
          cardNumber: 'W001',
          cardType: 'weapon',
          quantity: 1,
          isSideboard: true
        },
      });

      await canAddCardHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.canAdd).toBe(false);
      expect(data.reason).toBe('Sideboards are not allowed');
    });
  });

  describe('/api/decks/add', () => {
    beforeEach(() => {
      const mockDeck = {
        id: 'test-deck-id',
        pilotRank: 5,
        format: 'standard',
        userId: 'test-user-id'
      };
      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
    });

    test('should successfully add card to deck', async () => {
      const mockWeapon = {
        cardName: 'Test Weapon',
        buildPoint: 50
      };

      const mockDeckCard = {
        id: 1,
        deckId: 'test-deck-id',
        cardType: 'weapon',
        cardId: 1,
        cardNumber: 'W001',
        quantity: 1,
        isSideboard: false
      };

      mockPrisma.weapon.findUnique.mockResolvedValue(mockWeapon);
      mockPrisma.deckCard.findMany.mockResolvedValue([]);
      mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 30 } });
      mockPrisma.deckCard.create.mockResolvedValue(mockDeckCard);

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          deckId: 'test-deck-id',
          cardType: 'weapon',
          cardId: 1,
          cardNumber: 'W001',
          quantity: 1,
          isSideboard: false,
          notes: 'Test addition'
        },
      });

      await addCardHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.id).toBe(1);
      expect(data.canAdd).toBe(true);
      expect(mockPrisma.deckCard.create).toHaveBeenCalledWith({
        data: {
          deckId: 'test-deck-id',
          cardType: 'weapon',
          cardId: 1,
          cardNumber: 'W001',
          quantity: 1,
          isSideboard: false,
          notes: 'Test addition'
        }
      });
    });

    test('should reject adding invalid card', async () => {
      const mockWeapon = {
        cardName: 'Expensive Weapon',
        buildPoint: 800 // Too expensive
      };

      mockPrisma.weapon.findUnique.mockResolvedValue(mockWeapon);
      mockPrisma.deckCard.findMany.mockResolvedValue([]);

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          deckId: 'test-deck-id',
          cardType: 'weapon',
          cardId: 1,
          cardNumber: 'W999',
          quantity: 1
        },
      });

      await addCardHandler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const data = JSON.parse(res._getData());
      expect(data.canAdd).toBe(false);
      expect(data.msg).toContain('Would exceed build point limit');
    });
  });

  describe('/api/cards/index', () => {
    test('should return paginated cards with type filtering', async () => {
      const mockWeapons = [
        { id: 1, cardNumber: 'W001', cardName: 'Beam Rifle', buildPoint: 80 },
        { id: 2, cardNumber: 'W002', cardName: 'Beam Saber', buildPoint: 70 }
      ];

      mockPrisma.weapon.findMany.mockResolvedValue(mockWeapons);

      const { req, res } = createMocks({
        method: 'GET',
        query: {
          type: 'weapon',
          page: '1',
          limit: '20'
        },
      });

      await cardsHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.cards).toHaveLength(2);
      expect(data.cards[0].cardName).toBe('Beam Rifle');
      expect(data.pagination).toBeDefined();
    });

    test('should handle search functionality', async () => {
      const mockWeapons = [
        { id: 1, cardNumber: 'W001', cardName: 'Beam Rifle', buildPoint: 80 }
      ];

      mockPrisma.weapon.findMany.mockResolvedValue(mockWeapons);

      const { req, res } = createMocks({
        method: 'GET',
        query: {
          search: 'beam',
          type: 'weapon'
        },
      });

      await cardsHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.cards).toHaveLength(1);
      expect(mockPrisma.weapon.findMany).toHaveBeenCalledWith({
        where: {
          cardName: {
            contains: 'beam',
            mode: 'insensitive'
          }
        },
        take: 50,
        skip: 0,
        orderBy: { cardNumber: 'asc' }
      });
    });
  });

  describe('/api/decks/index', () => {
    test('should return user decks', async () => {
      const mockDecks = [
        {
          id: 'deck1',
          title: 'Test Deck 1',
          pilotRank: 5,
          totalBuildPoints: 400,
          isLegal: true,
          totalCards: 60
        },
        {
          id: 'deck2',
          title: 'Test Deck 2',
          pilotRank: 3,
          totalBuildPoints: 300,
          isLegal: false,
          totalCards: 45
        }
      ];

      mockPrisma.deck.findMany.mockResolvedValue(mockDecks);

      const { req, res } = createMocks({
        method: 'GET',
      });

      await deckHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data).toHaveLength(2);
      expect(data[0].title).toBe('Test Deck 1');
      expect(data[0].isLegal).toBe(true);
    });

    test('should create new deck', async () => {
      const mockNewDeck = {
        id: 'new-deck-id',
        title: 'New Test Deck',
        pilotRank: 1,
        buildPoints: 750,
        totalBuildPoints: 0,
        isLegal: false,
        totalCards: 0,
        userId: 'test-user-id'
      };

      mockPrisma.deck.create.mockResolvedValue(mockNewDeck);

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          title: 'New Test Deck',
          description: 'A test deck for API testing',
          pilotRank: 1
        },
      });

      await deckHandler(req, res);

      expect(res._getStatusCode()).toBe(201);
      const data = JSON.parse(res._getData());
      expect(data.title).toBe('New Test Deck');
      expect(data.pilotRank).toBe(1);
      expect(mockPrisma.deck.create).toHaveBeenCalledWith({
        data: {
          title: 'New Test Deck',
          description: 'A test deck for API testing',
          pilotRank: 1,
          buildPoints: 750,
          totalBuildPoints: 0,
          isLegal: false,
          totalCards: 0,
          userId: 'test-user-id',
          format: 'standard'
        }
      });
    });
  });

  describe('Error Handling', () => {
    test('should handle database errors gracefully', async () => {
      mockPrisma.deck.findUnique.mockRejectedValue(new Error('Database connection failed'));

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          deckId: 'test-deck-id'
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(500);
      const data = JSON.parse(res._getData());
      expect(data.error).toBeDefined();
    });

    test('should validate required parameters', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          // Missing deckId
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const data = JSON.parse(res._getData());
      expect(data.error).toContain('deckId is required');
    });

    test('should handle malformed requests', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: null,
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(400);
    });
  });

  describe('Authorization', () => {
    test('should require authentication for protected endpoints', async () => {
      // Mock no session
      const { getServerSession } = require('next-auth/next');
      getServerSession.mockResolvedValueOnce(null);

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          deckId: 'test-deck-id'
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(401);
      const data = JSON.parse(res._getData());
      expect(data.error).toBe('Unauthorized');
    });

    test('should prevent access to other users decks', async () => {
      const mockDeck = {
        id: 'test-deck-id',
        pilotRank: 5,
        format: 'standard',
        userId: 'other-user-id' // Different user
      };

      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          deckId: 'test-deck-id'
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(403);
      const data = JSON.parse(res._getData());
      expect(data.error).toBe('Access denied');
    });
  });

});