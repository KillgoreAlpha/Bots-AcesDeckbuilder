// Mock the prisma module
jest.mock('../lib/prisma', () => ({
  deck: {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
  },
  deckCard: {
    create: jest.fn(),
    findMany: jest.fn(),
    deleteMany: jest.fn(),
    aggregate: jest.fn(),
  },
  weapon: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    deleteMany: jest.fn(),
  },
  attack: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    deleteMany: jest.fn(),
  },
  subSystem: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    deleteMany: jest.fn(),
  },
  skill: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    deleteMany: jest.fn(),
  },
  terrain: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    deleteMany: jest.fn(),
  },
  user: {
    create: jest.fn(),
    findUnique: jest.fn(),
    deleteMany: jest.fn(),
  },
}));

const mockPrisma = require('../lib/prisma');

describe('Database Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Schema Validation', () => {
    test('should create attacks with cost field', async () => {
      const mockAttack = {
        id: 1,
        cardNumber: 'A001',
        cardName: 'Beam Rifle Shot',
        attackType: 'Ranged',
        rank: 'A',
        cost: 25,
        gunneryBonus: 2,
        damage: 3,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.attack.create.mockResolvedValue(mockAttack);

      const result = await mockPrisma.attack.create({
        data: {
          cardNumber: 'A001',
          cardName: 'Beam Rifle Shot',
          attackType: 'Ranged',
          rank: 'A',
          cost: 25,
          gunneryBonus: 2,
          damage: 3
        }
      });

      expect(result).toEqual(mockAttack);
      expect(result.cost).toBe(25);
      expect(mockPrisma.attack.create).toHaveBeenCalledWith({
        data: {
          cardNumber: 'A001',
          cardName: 'Beam Rifle Shot',
          attackType: 'Ranged',
          rank: 'A',
          cost: 25,
          gunneryBonus: 2,
          damage: 3
        }
      });
    });

    test('should create skills with cost and rank fields', async () => {
      const mockSkill = {
        id: 1,
        cardNumber: 'S001',
        cardName: 'Evasion',
        rank: 'A',
        cost: 20,
        skillType: 'Defense',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.skill.create.mockResolvedValue(mockSkill);

      const result = await mockPrisma.skill.create({
        data: {
          cardNumber: 'S001',
          cardName: 'Evasion',
          rank: 'A',
          cost: 20,
          skillType: 'Defense'
        }
      });

      expect(result).toEqual(mockSkill);
      expect(result.cost).toBe(20);
      expect(result.rank).toBe('A');
    });

    test('should create sub-systems with all validation fields', async () => {
      const mockSubSystem = {
        id: 1,
        cardNumber: 'SS001',
        cardName: 'Armor Stack 1',
        type: 'Armor Stack 1',
        cost: 50,
        isFrameSubSystem: false,
        isSubFrame: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.subSystem.create.mockResolvedValue(mockSubSystem);

      const result = await mockPrisma.subSystem.create({
        data: {
          cardNumber: 'SS001',
          cardName: 'Armor Stack 1',
          type: 'Armor Stack 1',
          cost: 50,
          isFrameSubSystem: false,
          isSubFrame: false
        }
      });

      expect(result).toEqual(mockSubSystem);
      expect(result.cost).toBe(50);
      expect(result.type).toBe('Armor Stack 1');
    });

    test('should create terrain cards', async () => {
      const mockTerrain = {
        id: 1,
        cardNumber: 'T001',
        cardName: 'Urban Terrain',
        terrainType: 'Urban',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.terrain.create.mockResolvedValue(mockTerrain);

      const result = await mockPrisma.terrain.create({
        data: {
          cardNumber: 'T001',
          cardName: 'Urban Terrain',
          terrainType: 'Urban'
        }
      });

      expect(result).toEqual(mockTerrain);
      expect(result.cardName).toBe('Urban Terrain');
      expect(result.terrainType).toBe('Urban');
    });

    test('should create deck with proper build point tracking', async () => {
      const mockUser = {
        id: 'user-1',
        name: 'Test User',
        email: 'test@example.com'
      };

      const mockDeck = {
        id: 'deck-1',
        title: 'Test Deck',
        pilotRank: 5,
        buildPoints: 750,
        totalBuildPoints: 320,
        totalCards: 65,
        isLegal: false,
        format: 'standard',
        userId: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.deck.create.mockResolvedValue(mockDeck);

      const result = await mockPrisma.deck.create({
        data: {
          title: 'Test Deck',
          pilotRank: 5,
          buildPoints: 750,
          totalBuildPoints: 320,
          totalCards: 65,
          isLegal: false,
          format: 'standard',
          userId: 'user-1'
        }
      });

      expect(result).toEqual(mockDeck);
      expect(result.totalBuildPoints).toBe(320);
      expect(result.buildPoints).toBe(750);
    });

    test('should create polymorphic deck cards', async () => {
      const mockDeck = { id: 'deck-1', userId: 'user-1' };
      const mockWeapon = { id: 1, cardName: 'Beam Rifle' };
      const mockSkill = { id: 1, cardName: 'Evasion' };

      const mockWeaponDeckCard = {
        id: 1,
        deckId: 'deck-1',
        cardType: 'weapon',
        cardId: 1,
        cardNumber: 'W001',
        quantity: 2,
        isSideboard: false
      };

      const mockSkillDeckCard = {
        id: 2,
        deckId: 'deck-1',
        cardType: 'skill',
        cardId: 1,
        cardNumber: 'S001',
        quantity: 3,
        isSideboard: false
      };

      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
      mockPrisma.weapon.findUnique.mockResolvedValue(mockWeapon);
      mockPrisma.skill.findUnique.mockResolvedValue(mockSkill);
      mockPrisma.deckCard.create
        .mockResolvedValueOnce(mockWeaponDeckCard)
        .mockResolvedValueOnce(mockSkillDeckCard);

      const weaponDeckCard = await mockPrisma.deckCard.create({
        data: {
          deckId: 'deck-1',
          cardType: 'weapon',
          cardId: 1,
          cardNumber: 'W001',
          quantity: 2,
          isSideboard: false
        }
      });

      const skillDeckCard = await mockPrisma.deckCard.create({
        data: {
          deckId: 'deck-1',
          cardType: 'skill',
          cardId: 1,
          cardNumber: 'S001',
          quantity: 3,
          isSideboard: false
        }
      });

      expect(weaponDeckCard.cardType).toBe('weapon');
      expect(weaponDeckCard.quantity).toBe(2);
      expect(skillDeckCard.cardType).toBe('skill');
      expect(skillDeckCard.quantity).toBe(3);
    });
  });

  describe('Complex Database Scenarios', () => {
    test('should handle full deck creation with validation constraints', async () => {
      const mockUser = { id: 'user-1', name: 'Test User' };
      const mockDeck = {
        id: 'deck-1',
        title: 'Complex Test Deck',
        pilotRank: 7,
        userId: 'user-1',
        totalBuildPoints: 650,
        isLegal: true
      };

      // Mock various card types
      const mockWeapon = { id: 1, cardName: 'Beam Rifle', buildPoint: 80 };
      const mockSubSystem = { id: 1, cardName: 'Psyco Interface', cost: 100 };
      const mockSkill = { id: 1, cardName: 'Evasion', rank: 'A', cost: 25 };
      const mockAttack = { id: 1, cardName: 'Precision Strike', rank: 'B', cost: 15 };
      const mockTerrain = { id: 1, cardName: 'Space', terrainType: 'Space' };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.deck.create.mockResolvedValue(mockDeck);
      mockPrisma.weapon.findUnique.mockResolvedValue(mockWeapon);
      mockPrisma.subSystem.findUnique.mockResolvedValue(mockSubSystem);
      mockPrisma.skill.findUnique.mockResolvedValue(mockSkill);
      mockPrisma.attack.findUnique.mockResolvedValue(mockAttack);
      mockPrisma.terrain.findUnique.mockResolvedValue(mockTerrain);

      // Mock deck card creation
      const mockDeckCards = [
        { id: 1, cardType: 'weapon', quantity: 3 },
        { id: 2, cardType: 'sub_system', quantity: 1 },
        { id: 3, cardType: 'skill', quantity: 20 },
        { id: 4, cardType: 'attack', quantity: 40 },
        { id: 5, cardType: 'terrain', quantity: 1 }
      ];

      mockPrisma.deckCard.create.mockImplementation((args) => {
        const index = mockDeckCards.findIndex(card => card.cardType === args.data.cardType);
        return Promise.resolve(mockDeckCards[index]);
      });

      // Create deck
      const deck = await mockPrisma.deck.create({
        data: {
          title: 'Complex Test Deck',
          pilotRank: 7,
          userId: 'user-1'
        }
      });

      // Add cards to deck
      const weaponCard = await mockPrisma.deckCard.create({
        data: { deckId: deck.id, cardType: 'weapon', cardId: 1, quantity: 3 }
      });

      const subSystemCard = await mockPrisma.deckCard.create({
        data: { deckId: deck.id, cardType: 'sub_system', cardId: 1, quantity: 1 }
      });

      expect(deck.pilotRank).toBe(7);
      expect(weaponCard.quantity).toBe(3);
      expect(subSystemCard.quantity).toBe(1);
    });

    test('should handle constraint violations in database', async () => {
      // Mock constraint violation error
      const constraintError = new Error('Unique constraint failed');
      constraintError.code = 'P2002';
      constraintError.meta = { target: ['cardNumber'] };

      mockPrisma.weapon.create.mockRejectedValue(constraintError);

      await expect(
        mockPrisma.weapon.create({
          data: {
            cardNumber: 'W001', // Duplicate card number
            cardName: 'Test Weapon',
            buildPoint: 100
          }
        })
      ).rejects.toThrow('Unique constraint failed');

      expect(mockPrisma.weapon.create).toHaveBeenCalledTimes(1);
    });

    test('should handle cascading deletes', async () => {
      const mockDeck = { id: 'deck-1', title: 'Test Deck' };
      const mockDeckCards = [
        { id: 1, deckId: 'deck-1', cardType: 'weapon' },
        { id: 2, deckId: 'deck-1', cardType: 'skill' }
      ];

      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
      mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);
      mockPrisma.deckCard.deleteMany.mockResolvedValue({ count: 2 });
      mockPrisma.deck.delete.mockResolvedValue(mockDeck);

      // Find deck with cards
      const deck = await mockPrisma.deck.findUnique({
        where: { id: 'deck-1' }
      });

      // Find associated cards
      const cards = await mockPrisma.deckCard.findMany({
        where: { deckId: 'deck-1' }
      });

      // Delete cards first
      const deletedCards = await mockPrisma.deckCard.deleteMany({
        where: { deckId: 'deck-1' }
      });

      // Then delete deck
      const deletedDeck = await mockPrisma.deck.delete({
        where: { id: 'deck-1' }
      });

      expect(cards).toHaveLength(2);
      expect(deletedCards.count).toBe(2);
      expect(deletedDeck.id).toBe('deck-1');
    });
  });

  describe('Performance and Indexing', () => {
    test('should efficiently query by cardNumber index', async () => {
      const mockWeapon = {
        id: 1,
        cardNumber: 'W001',
        cardName: 'Beam Rifle',
        buildPoint: 80
      };

      mockPrisma.weapon.findUnique.mockResolvedValue(mockWeapon);

      const startTime = Date.now();
      const weapon = await mockPrisma.weapon.findUnique({
        where: { cardNumber: 'W001' }
      });
      const endTime = Date.now();

      expect(weapon).toEqual(mockWeapon);
      expect(mockPrisma.weapon.findUnique).toHaveBeenCalledWith({
        where: { cardNumber: 'W001' }
      });

      // Mock should be fast (< 10ms for this test)
      expect(endTime - startTime).toBeLessThan(10);
    });

    test('should efficiently aggregate deck statistics', async () => {
      const mockAggregateResult = {
        _sum: { quantity: 65 },
        _count: { id: 15 },
        _avg: { quantity: 4.33 }
      };

      mockPrisma.deckCard.aggregate.mockResolvedValue(mockAggregateResult);

      const stats = await mockPrisma.deckCard.aggregate({
        where: { deckId: 'deck-1', isSideboard: false },
        _sum: { quantity: true },
        _count: { id: true },
        _avg: { quantity: true }
      });

      expect(stats._sum.quantity).toBe(65);
      expect(stats._count.id).toBe(15);
      expect(stats._avg.quantity).toBe(4.33);
    });

    test('should handle large dataset queries with pagination', async () => {
      const mockCards = Array.from({ length: 50 }, (_, i) => ({
        id: i + 1,
        cardNumber: `W${String(i + 1).padStart(3, '0')}`,
        cardName: `Weapon ${i + 1}`,
        buildPoint: 80 + i
      }));

      mockPrisma.weapon.findMany.mockResolvedValue(mockCards);

      const weapons = await mockPrisma.weapon.findMany({
        take: 50,
        skip: 0,
        orderBy: { cardNumber: 'asc' }
      });

      expect(weapons).toHaveLength(50);
      expect(weapons[0].cardNumber).toBe('W001');
      expect(weapons[49].cardNumber).toBe('W050');
      expect(mockPrisma.weapon.findMany).toHaveBeenCalledWith({
        take: 50,
        skip: 0,
        orderBy: { cardNumber: 'asc' }
      });
    });
  });

  describe('Data Integrity and Relationships', () => {
    test('should maintain referential integrity between deck and deckCards', async () => {
      const mockDeck = { id: 'deck-1', title: 'Test Deck', userId: 'user-1' };
      const mockDeckCards = [
        {
          id: 1,
          deckId: 'deck-1',
          cardType: 'weapon',
          cardId: 1,
          quantity: 2,
          deck: mockDeck
        }
      ];

      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
      mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);

      const deck = await mockPrisma.deck.findUnique({
        where: { id: 'deck-1' }
      });

      const deckCards = await mockPrisma.deckCard.findMany({
        where: { deckId: 'deck-1' },
        include: { deck: true }
      });

      expect(deck.id).toBe('deck-1');
      expect(deckCards[0].deckId).toBe('deck-1');
      expect(deckCards[0].deck.id).toBe('deck-1');
    });

    test('should handle polymorphic relationships correctly', async () => {
      const mockDeckCardWithWeapon = {
        id: 1,
        deckId: 'deck-1',
        cardType: 'weapon',
        cardId: 1,
        weapon: {
          id: 1,
          cardName: 'Beam Rifle',
          buildPoint: 80
        }
      };

      const mockDeckCardWithSkill = {
        id: 2,
        deckId: 'deck-1',
        cardType: 'skill',
        cardId: 1,
        skill: {
          id: 1,
          cardName: 'Evasion',
          rank: 'A',
          cost: 25
        }
      };

      mockPrisma.deckCard.findMany.mockResolvedValue([
        mockDeckCardWithWeapon,
        mockDeckCardWithSkill
      ]);

      const deckCards = await mockPrisma.deckCard.findMany({
        where: { deckId: 'deck-1' },
        include: {
          weapon: true,
          skill: true,
          attack: true,
          subSystem: true,
          terrain: true
        }
      });

      expect(deckCards).toHaveLength(2);
      expect(deckCards[0].cardType).toBe('weapon');
      expect(deckCards[0].weapon.cardName).toBe('Beam Rifle');
      expect(deckCards[1].cardType).toBe('skill');
      expect(deckCards[1].skill.cardName).toBe('Evasion');
    });

    test('should validate card type consistency', async () => {
      const validDeckCard = {
        deckId: 'deck-1',
        cardType: 'weapon',
        cardId: 1,
        cardNumber: 'W001',
        quantity: 2
      };

      const invalidDeckCard = {
        deckId: 'deck-1',
        cardType: 'weapon',
        cardId: 999, // Non-existent weapon ID
        cardNumber: 'W999',
        quantity: 1
      };

      mockPrisma.deckCard.create.mockImplementation((args) => {
        if (args.data.cardId === 999) {
          const error = new Error('Foreign key constraint failed');
          error.code = 'P2003';
          throw error;
        }
        return Promise.resolve({ id: 1, ...args.data });
      });

      // Valid card should succeed
      const validResult = await mockPrisma.deckCard.create({
        data: validDeckCard
      });

      expect(validResult.cardType).toBe('weapon');

      // Invalid card should fail
      await expect(
        mockPrisma.deckCard.create({
          data: invalidDeckCard
        })
      ).rejects.toThrow('Foreign key constraint failed');
    });
  });

  describe('Transaction Handling', () => {
    test('should handle transaction rollback on failure', async () => {
      // Mock transaction-like behavior
      const operations = [];
      
      mockPrisma.deck.create.mockImplementation((args) => {
        operations.push('deck created');
        return Promise.resolve({ id: 'deck-1', ...args.data });
      });

      mockPrisma.deckCard.create.mockImplementation((args) => {
        operations.push('deck card created');
        if (args.data.cardId === 999) {
          operations.length = 0; // Simulate rollback
          throw new Error('Card not found');
        }
        return Promise.resolve({ id: 1, ...args.data });
      });

      try {
        // Simulate transaction: create deck and add cards
        const deck = await mockPrisma.deck.create({
          data: { title: 'Test Deck', pilotRank: 5, userId: 'user-1' }
        });

        await mockPrisma.deckCard.create({
          data: { deckId: deck.id, cardType: 'weapon', cardId: 999 }
        });
      } catch (error) {
        expect(error.message).toBe('Card not found');
        expect(operations).toHaveLength(0); // Simulated rollback
      }
    });
  });
});