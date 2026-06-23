// Mock the prisma module first
jest.mock('../lib/prisma', () => ({
  deck: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  deckCard: {
    findMany: jest.fn(),
    aggregate: jest.fn(),
  },
  weapon: {
    findUnique: jest.fn(),
  },
  attack: {
    findUnique: jest.fn(),
  },
  subSystem: {
    findUnique: jest.fn(),
  },
  skill: {
    findUnique: jest.fn(),
  },
  terrain: {
    findUnique: jest.fn(),
  },
}));

// Get the mocked prisma for test usage
const mockPrisma = require('../lib/prisma');

// Mock cards helper
jest.mock('../lib/cards', () => ({
  getCardFromDeckCard: jest.fn((deckCard) => {
    if (deckCard.weapon) return { cardType: 'weapon', card: deckCard.weapon };
    if (deckCard.attack) return { cardType: 'attack', card: deckCard.attack };
    if (deckCard.subSystem) return { cardType: 'sub_system', card: deckCard.subSystem };
    if (deckCard.skill) return { cardType: 'skill', card: deckCard.skill };
    if (deckCard.terrain) return { cardType: 'terrain', card: deckCard.terrain };
    return null;
  })
}));

const {
  validateDeck,
  validateSkillRanks,
  canAddCardToDeck,
  getCardBuildPoints,
  generateWeaponsDeckAutoCards,
  getGrantedSpecialAttacks,
  calculateDeckBuildPoints,
  countPilotDeckCards,
  countCardCopies,
  updateDeckStatistics,
  validateSubSystemRequirements
} = require('../lib/deckValidation');

describe('Comprehensive Deck Validation Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Build Point System', () => {
    test('should calculate build points correctly for all card types', () => {
      expect(getCardBuildPoints({ buildPoint: 100 }, 'weapon')).toBe(100);
      expect(getCardBuildPoints({ cost: 50 }, 'sub_system')).toBe(50);
      expect(getCardBuildPoints({ cost: 25 }, 'attack')).toBe(25);
      expect(getCardBuildPoints({ cost: 15 }, 'skill')).toBe(15);
      expect(getCardBuildPoints({}, 'terrain')).toBe(0);
    });

    test('should handle null/undefined cost values', () => {
      expect(getCardBuildPoints({ cost: null }, 'attack')).toBe(0);
      expect(getCardBuildPoints({}, 'skill')).toBe(0);
    });
  });

  describe('Skill Rank Validation', () => {
    test('should validate skill ranks correctly for pilot level 5', async () => {
      const mockDeckCards = [
        {
          cardType: 'skill',
          quantity: 2,
          skill: { rank: 'S' }
        },
        {
          cardType: 'skill',
          quantity: 3,
          skill: { rank: 'A' }
        },
        {
          cardType: 'attack',
          quantity: 2,
          attack: { rank: 'B', attackType: 'Special' }
        }
      ];

      mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);

      const result = await validateSkillRanks('test-deck-id', 5);

      expect(result.isValid).toBe(true);
      expect(result.used).toEqual({ S: 2, A: 3, B: 2, C: 0, D: 0 });
      expect(result.available).toEqual({ S: 4, A: 6, B: 8, C: 10, D: 0 });
    });

    test('should detect skill rank overflow', async () => {
      const mockDeckCards = [
        {
          cardType: 'skill',
          quantity: 6, // Exceeds available S ranks (4)
          skill: { rank: 'S' }
        }
      ];

      mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);

      const result = await validateSkillRanks('test-deck-id', 5);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(expect.stringContaining('Skill Rank S exceeded'));
    });

    test('should handle skill rank substitution (higher for lower)', async () => {
      const mockDeckCards = [
        {
          cardType: 'skill',
          quantity: 2,
          skill: { rank: 'B' }
        },
        {
          cardType: 'skill',
          quantity: 2,
          skill: { rank: 'C' }
        }
      ];

      mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);

      const result = await validateSkillRanks('test-deck-id', 1); // Level 1: S:0, A:2, B:4, C:6, D:8

      expect(result.isValid).toBe(true); // Should use B ranks for both B and C requirements
    });
  });

  describe('Auto-Generated Content', () => {
    test('should generate correct weapons deck auto cards', () => {
      const autoCards = generateWeaponsDeckAutoCards();

      expect(autoCards).toHaveLength(7); // 2 Duplicates + 5 Status cards
      expect(autoCards.find(card => card.cardName === 'Duplicate')).toBeTruthy();
      expect(autoCards.find(card => card.cardName === 'Flanking')).toBeTruthy();
      expect(autoCards.find(card => card.cardName === 'Overrun')).toBeTruthy();
      expect(autoCards.find(card => card.cardName === 'Reserve Power')).toBeTruthy();
    });

    test('should generate special attacks for weapons', async () => {
      const mockWeaponCards = [
        {
          quantity: 2,
          weapon: { cardName: 'Beam Rifle' }
        },
        {
          quantity: 1,
          weapon: { cardName: 'Beam Saber' }
        }
      ];

      mockPrisma.deckCard.findMany.mockResolvedValue(mockWeaponCards);

      const grantedAttacks = await getGrantedSpecialAttacks('test-deck-id');

      expect(grantedAttacks).toEqual([
        {
          weaponName: 'Beam Rifle',
          specialAttackName: 'Beam Rifle Special Attack',
          quantity: 2
        },
        {
          weaponName: 'Beam Saber', 
          specialAttackName: 'Beam Saber Special Attack',
          quantity: 1
        }
      ]);
    });
  });

  describe('Complex Validation Rules', () => {
    describe('Armor Stack Prerequisites', () => {
      test('should validate armor stack requirements', async () => {
        const mockDeck = { id: 'test', pilotRank: 5, format: 'standard' };
        const mockDeckCards = [
          {
            cardType: 'sub_system',
            quantity: 1,
            subSystem: { type: 'Armor Stack 3' }
          }
        ];

        mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
        mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 0 } });

        const result = await validateDeck('test-deck-id');

        expect(result.isValid).toBe(false);
        expect(result.errors).toContain(expect.stringContaining('Armor Stack 3 requires Armor Stack 2'));
      });

      test('should allow valid armor stack progression', async () => {
        const mockDeck = { id: 'test', pilotRank: 5, format: 'standard' };
        const mockDeckCards = [
          {
            cardType: 'sub_system',
            quantity: 1,
            subSystem: { type: 'Armor Stack 1' }
          },
          {
            cardType: 'sub_system', 
            quantity: 1,
            subSystem: { type: 'Armor Stack 2' }
          }
        ];

        mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
        mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 60 } });

        const result = await validateDeck('test-deck-id');

        expect(result.errors.filter(e => e.includes('Armor Stack'))).toHaveLength(0);
      });
    });

    describe('Psyco Equipment Requirements', () => {
      test('should require Psyco Interface for Psyco equipment', async () => {
        const mockDeck = { id: 'test', pilotRank: 5, format: 'standard' };
        const mockDeckCards = [
          {
            cardType: 'weapon',
            quantity: 1,
            weapon: { cardName: 'Psyco Beam Rifle', modifier: 'Psyco' }
          }
        ];

        mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
        mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 60 } });

        const result = await validateDeck('test-deck-id');

        expect(result.isValid).toBe(false);
        expect(result.errors).toContain(expect.stringContaining('Psyco equipment requires Psyco Interface'));
      });

      test('should allow Psyco equipment with Psyco Interface', async () => {
        const mockDeck = { id: 'test', pilotRank: 5, format: 'standard' };
        const mockDeckCards = [
          {
            cardType: 'sub_system',
            quantity: 1,
            subSystem: { cardName: 'Psyco Interface' }
          },
          {
            cardType: 'weapon',
            quantity: 1,
            weapon: { cardName: 'Psyco Beam Rifle', modifier: 'Psyco' }
          }
        ];

        mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
        mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 60 } });

        const result = await validateDeck('test-deck-id');

        expect(result.errors.filter(e => e.includes('Psyco'))).toHaveLength(0);
      });
    });

    describe('Bits and Funnel Requirements', () => {
      test('should require Psyco Interface or Drone Manager for Bits weapons', async () => {
        const mockDeck = { id: 'test', pilotRank: 5, format: 'standard' };
        const mockWeaponCards = [
          {
            cardType: 'weapon',
            quantity: 1,
            weapon: { cardName: 'Bits', type: 'Bits', additionalType: '' }
          }
        ];
        const mockSubSystemCards = [];

        mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
        mockPrisma.deckCard.findMany
          .mockResolvedValueOnce([]) // First call for all cards
          .mockResolvedValueOnce(mockWeaponCards) // Weapons
          .mockResolvedValueOnce(mockSubSystemCards); // Sub-systems
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 60 } });

        const result = await validateDeck('test-deck-id');

        expect(result.isValid).toBe(false);
        expect(result.errors).toContain(expect.stringContaining('Bits and Funnel equipment requires'));
      });
    });

    describe('Ammo Weapon Requirements', () => {
      test('should require base weapon for ammo weapons', async () => {
        const mockDeck = { id: 'test', pilotRank: 5, format: 'standard' };
        const mockWeaponCards = [
          {
            cardType: 'weapon',
            quantity: 1,
            weapon: { 
              cardName: 'Explosive Rocket',
              additionalType: 'Ammo',
              baseWeapon: 'Super Bazooka'
            }
          }
        ];

        mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
        mockPrisma.deckCard.findMany.mockResolvedValue(mockWeaponCards);
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 60 } });

        const result = await validateDeck('test-deck-id');

        expect(result.isValid).toBe(false);
        expect(result.errors).toContain(expect.stringContaining('Explosive Rocket requires Super Bazooka'));
      });

      test('should allow ammo weapons with base weapon present', async () => {
        const mockDeck = { id: 'test', pilotRank: 5, format: 'standard' };
        const mockWeaponCards = [
          {
            cardType: 'weapon',
            quantity: 1,
            weapon: { cardName: 'Super Bazooka' }
          },
          {
            cardType: 'weapon',
            quantity: 1,
            weapon: { 
              cardName: 'Explosive Rocket',
              additionalType: 'Ammo',
              baseWeapon: 'Super Bazooka'
            }
          }
        ];

        mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
        mockPrisma.deckCard.findMany.mockResolvedValue(mockWeaponCards);
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 60 } });

        const result = await validateDeck('test-deck-id');

        expect(result.errors.filter(e => e.includes('requires'))).toHaveLength(0);
      });
    });

    describe('Frame and Sub-Frame Rules', () => {
      test('should prevent Frame and Sub-Frame combination', async () => {
        const mockDeck = { id: 'test', pilotRank: 5, format: 'standard' };
        const mockDeckCards = [
          {
            cardType: 'sub_system',
            quantity: 1,
            subSystem: { type: 'Frame', cardName: 'Main Frame' }
          },
          {
            cardType: 'sub_system',
            quantity: 1, 
            subSystem: { type: 'Sub-Frame', cardName: 'Support Sub-Frame' }
          }
        ];

        mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
        mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 60 } });

        const result = await validateDeck('test-deck-id');

        expect(result.isValid).toBe(false);
        expect(result.errors).toContain(expect.stringContaining('Bots with Frame Sub-Systems cannot take Sub-Frame'));
      });

      test('should require Support Units for Sub-Frame', async () => {
        const mockDeck = { id: 'test', pilotRank: 5, format: 'standard' };
        const mockDeckCards = [
          {
            cardType: 'sub_system',
            quantity: 1,
            subSystem: { type: 'Sub-Frame', cardName: 'Support Sub-Frame' }
          }
        ];

        mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
        mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 60 } });

        const result = await validateDeck('test-deck-id');

        expect(result.isValid).toBe(false);
        expect(result.errors).toContain(expect.stringContaining('Sub-Frame Sub-Systems can only be taken by Support Units'));
      });
    });
  });

  describe('Copy Limits and Constraints', () => {
    test('should enforce 3-copy limit for skills', async () => {
      const mockDeck = { id: 'test', pilotRank: 5, format: 'standard' };
      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
      
      // Mock card copies with 4 copies of same skill
      const mockDeckCards = Array(4).fill({
        cardType: 'skill',
        quantity: 1,
        skill: { cardName: 'Evasion' }
      });
      
      mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);
      mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 60 } });
      mockPrisma.skill.findUnique.mockResolvedValue({ cardName: 'Evasion' });

      const result = await validateDeck('test-deck-id');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(expect.stringContaining('Too many copies of Evasion: 4/3 maximum'));
    });

    test('should enforce terrain limit (exactly 1)', async () => {
      const mockDeck = { id: 'test', pilotRank: 5, format: 'standard' };
      const mockDeckCards = [];

      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
      mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);
      mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 60 } });

      const result = await validateDeck('test-deck-id');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Deck must include exactly 1 terrain card');
    });

    test('should enforce sub-system copy limits', async () => {
      const mockDeck = { id: 'test', pilotRank: 5, format: 'standard' };
      const mockDeckCards = [
        {
          cardType: 'sub_system',
          quantity: 2,
          subSystem: { type: 'Regular', cardName: 'Boosters' }
        }
      ];

      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
      mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);
      mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 60 } });

      const result = await validateDeck('test-deck-id');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(expect.stringContaining('Cannot have more than 1 copy of Sub-System: Boosters'));
    });

    test('should allow multiple Support Units and Hazards', async () => {
      const mockDeck = { id: 'test', pilotRank: 5, format: 'standard' };
      const mockDeckCards = [
        {
          cardType: 'sub_system',
          quantity: 2,
          subSystem: { type: 'Support Unit', cardName: 'Drone' }
        },
        {
          cardType: 'sub_system',
          quantity: 3,
          subSystem: { type: 'Hazard', cardName: 'Mine Field' }
        }
      ];

      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
      mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);
      mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 60 } });

      const result = await validateDeck('test-deck-id');

      // Should not have copy limit errors for Support Units or Hazards
      expect(result.errors.filter(e => e.includes('more than 1 copy of Sub-System'))).toHaveLength(0);
    });
  });

  describe('Pilot Deck Size Validation', () => {
    test('should require exactly 60 cards in pilot deck', async () => {
      const mockDeck = { id: 'test', pilotRank: 5, format: 'standard' };

      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
      mockPrisma.deckCard.findMany.mockResolvedValue([]);
      mockPrisma.deckCard.aggregate
        .mockResolvedValueOnce({ _sum: { quantity: 0 } }) // main deck
        .mockResolvedValueOnce({ _sum: { quantity: 0 } }) // sideboard
        .mockResolvedValueOnce({ _sum: { quantity: 45 } }); // pilot deck

      const result = await validateDeck('test-deck-id');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Pilot Deck must have exactly 60 cards: 45/60');
    });
  });

  describe('Build Point Limits', () => {
    test('should enforce 750 build point limit', async () => {
      const mockDeck = { id: 'test', pilotRank: 10, format: 'standard' }; // Level 10 = 270 BP

      // Mock deck cards that would exceed limit
      const mockDeckCards = [
        {
          cardType: 'weapon',
          quantity: 5,
          weapon: { buildPoint: 100, cardName: 'Expensive Weapon' }
        }
      ];

      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
      mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);
      mockPrisma.deckCard.aggregate
        .mockResolvedValueOnce({ _sum: { quantity: 0 } }) // main deck
        .mockResolvedValueOnce({ _sum: { quantity: 0 } }) // sideboard  
        .mockResolvedValueOnce({ _sum: { quantity: 60 } }); // pilot deck

      const result = await validateDeck('test-deck-id');

      // 500 (weapons) + 270 (pilot level) = 770 > 750
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(expect.stringContaining('Deck exceeds build point limit: 770/750'));
    });

    test('should allow decks under build point limit', async () => {
      const mockDeck = { id: 'test', pilotRank: 5, format: 'standard' }; // Level 5 = 120 BP

      const mockDeckCards = [
        {
          cardType: 'weapon',
          quantity: 3,
          weapon: { buildPoint: 100, cardName: 'Weapon' }
        }
      ];

      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
      mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);
      mockPrisma.deckCard.aggregate
        .mockResolvedValueOnce({ _sum: { quantity: 0 } }) // main deck
        .mockResolvedValueOnce({ _sum: { quantity: 0 } }) // sideboard
        .mockResolvedValueOnce({ _sum: { quantity: 60 } }); // pilot deck

      const result = await validateDeck('test-deck-id');

      // 300 (weapons) + 120 (pilot level) = 420 < 750 ✓
      expect(result.errors.filter(e => e.includes('build point limit'))).toHaveLength(0);
    });
  });

  describe('canAddCardToDeck Function', () => {
    beforeEach(() => {
      mockPrisma.deck.findUnique.mockResolvedValue({
        id: 'test-deck',
        pilotRank: 5,
        format: 'standard'
      });
    });

    test('should prevent adding cards that exceed build point limit', async () => {
      mockPrisma.weapon.findUnique.mockResolvedValue({
        cardName: 'Expensive Weapon',
        buildPoint: 500
      });

      // Mock current build points near limit
      mockPrisma.deckCard.findMany.mockResolvedValue([
        {
          cardType: 'weapon',
          quantity: 1,
          weapon: { buildPoint: 300, cardName: 'Existing Weapon' }
        }
      ]);

      const result = await canAddCardToDeck('test-deck', 'W001', 'weapon', 1, false);

      expect(result.canAdd).toBe(false);
      expect(result.reason).toContain('Would exceed build point limit');
    });

    test('should prevent adding terrain when one already exists', async () => {
      mockPrisma.terrain.findUnique.mockResolvedValue({
        cardName: 'New Terrain'
      });

      // Mock existing terrain
      mockPrisma.deckCard.findMany.mockResolvedValue([]);
      const mockCopyCounts = { 'Existing Terrain': { total: 1 } };
      jest.spyOn(require('../lib/deckValidation'), 'countCardCopies').mockResolvedValue(mockCopyCounts);

      const result = await canAddCardToDeck('test-deck', 'T001', 'terrain', 1, false);

      expect(result.canAdd).toBe(false);
      expect(result.reason).toContain('Only 1 terrain card allowed');
    });

    test('should prevent sideboard cards', async () => {
      const result = await canAddCardToDeck('test-deck', 'W001', 'weapon', 1, true);

      expect(result.canAdd).toBe(false);
      expect(result.reason).toBe('Sideboards are not allowed');
    });
  });

  describe('Statistics and Counting Functions', () => {
    test('calculateDeckBuildPoints should sum correctly', async () => {
      const mockDeckCards = [
        {
          cardType: 'weapon',
          quantity: 2,
          weapon: { buildPoint: 100 }
        },
        {
          cardType: 'sub_system', 
          quantity: 1,
          subSystem: { cost: 50 }
        }
      ];

      mockPrisma.deckCard.findMany.mockResolvedValue(mockDeckCards);

      const result = await calculateDeckBuildPoints('test-deck');

      expect(result).toBe(250); // (100 * 2) + (50 * 1)
    });

    test('countPilotDeckCards should count only skills and attacks', async () => {
      mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 45 } });

      const result = await countPilotDeckCards('test-deck');

      expect(result).toBe(45);
      expect(mockPrisma.deckCard.aggregate).toHaveBeenCalledWith({
        where: {
          deckId: 'test-deck',
          isSideboard: false,
          cardType: {
            in: ['skill', 'attack']
          }
        },
        _sum: {
          quantity: true
        }
      });
    });

    test('updateDeckStatistics should update deck record', async () => {
      const mockDeck = { id: 'test-deck', pilotRank: 5 };
      
      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
      mockPrisma.deckCard.findMany.mockResolvedValue([]);
      mockPrisma.deckCard.aggregate
        .mockResolvedValueOnce({ _sum: { quantity: 0 } }) // main deck
        .mockResolvedValueOnce({ _sum: { quantity: 0 } }) // sideboard
        .mockResolvedValueOnce({ _sum: { quantity: 60 } }); // pilot deck

      await updateDeckStatistics('test-deck');

      expect(mockPrisma.deck.update).toHaveBeenCalledWith({
        where: { id: 'test-deck' },
        data: {
          totalBuildPoints: 120, // Level 5 pilot cost
          totalCards: 60,
          isLegal: expect.any(Boolean)
        }
      });
    });
  });

  describe('New Validation Rules (Subsystem cap, Subframe limit, Mini Frame BP, Special Attack limit)', () => {
    function makeDeckCard(cardType, cardData, quantity = 1) {
      const dc = { cardType, quantity, weapon: null, attack: null, subSystem: null, skill: null, terrain: null };
      if (cardType === 'sub_system') dc.subSystem = cardData;
      else if (cardType === 'weapon') dc.weapon = cardData;
      else if (cardType === 'attack') dc.attack = cardData;
      else if (cardType === 'skill') dc.skill = cardData;
      else if (cardType === 'terrain') dc.terrain = cardData;
      return dc;
    }

    describe('Subsystem copy cap with support units', () => {
      test('Gun Turret support unit does not raise subsystem copy cap', async () => {
        const deckCards = [
          makeDeckCard('sub_system', { cardName: 'Gun Turret', type: 'Support Unit' }, 1),
          makeDeckCard('sub_system', { cardName: 'Booster Pack', type: null }, 2),
        ];
        mockPrisma.deck.findUnique.mockResolvedValue({ id: 'test', pilotRank: 1, format: null });
        mockPrisma.deckCard.findMany.mockResolvedValue(deckCards);
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 0 } });

        const result = await validateDeck('test-deck-id', 1);
        expect(result.errors.some(e => e.includes('Cannot have more than 1') && e.includes('Booster Pack'))).toBe(true);
      });

      test('non-Gun-Turret support unit raises subsystem copy cap to 2', async () => {
        const deckCards = [
          makeDeckCard('sub_system', { cardName: 'Mount Support', type: 'Support Unit' }, 1),
          makeDeckCard('sub_system', { cardName: 'Booster Pack', type: null }, 2),
        ];
        mockPrisma.deck.findUnique.mockResolvedValue({ id: 'test', pilotRank: 1, format: null });
        mockPrisma.deckCard.findMany.mockResolvedValue(deckCards);
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 0 } });

        const result = await validateDeck('test-deck-id', 1);
        expect(result.errors.some(e => e.includes('Booster Pack') && e.includes('Cannot have more than'))).toBe(false);
      });
    });

    describe('Subframe limit', () => {
      test('2 sub-frames with 1 qualifying support unit is an error', async () => {
        const deckCards = [
          makeDeckCard('sub_system', { cardName: 'Mount Support', type: 'Support Unit' }, 1),
          makeDeckCard('sub_system', { cardName: 'Strengthened Sub-Frame', type: 'Sub-Frame' }, 2),
        ];
        mockPrisma.deck.findUnique.mockResolvedValue({ id: 'test', pilotRank: 1, format: null });
        mockPrisma.deckCard.findMany.mockResolvedValue(deckCards);
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 0 } });

        const result = await validateDeck('test-deck-id', 1);
        expect(result.errors.some(e => e.includes('Too many Sub-Frame'))).toBe(true);
      });

      test('Gun Turret-only support unit does not satisfy subframe requirement', async () => {
        const deckCards = [
          makeDeckCard('sub_system', { cardName: 'Gun Turret', type: 'Support Unit' }, 1),
          makeDeckCard('sub_system', { cardName: 'Strengthened Sub-Frame', type: 'Sub-Frame' }, 1),
        ];
        mockPrisma.deck.findUnique.mockResolvedValue({ id: 'test', pilotRank: 1, format: null });
        mockPrisma.deckCard.findMany.mockResolvedValue(deckCards);
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 0 } });

        const result = await validateDeck('test-deck-id', 1);
        expect(result.errors.some(e => e.includes('Sub-Frame Sub-Systems can only be taken by Support Units'))).toBe(true);
      });
    });

    describe('Mini Frame BP cap', () => {
      test('Mini Frame raises effective max BP to 850 in result', async () => {
        const deckCards = [
          makeDeckCard('sub_system', { cardName: 'Mini Frame', type: 'Frame', cost: 0 }, 1),
        ];
        mockPrisma.deck.findUnique.mockResolvedValue({ id: 'test', pilotRank: 1, format: null });
        mockPrisma.deckCard.findMany.mockResolvedValue(deckCards);
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 0 } });

        const result = await validateDeck('test-deck-id', 1);
        expect(result.buildPoints.maximum).toBe(850);
      });

      test('deck at 800 BP with Mini Frame passes the BP check', async () => {
        const deckCards = [
          makeDeckCard('sub_system', { cardName: 'Mini Frame', type: 'Frame', cost: 0 }, 1),
          makeDeckCard('weapon', { cardName: 'Heavy Cannon', buildPoint: 800 }, 1),
        ];
        mockPrisma.deck.findUnique.mockResolvedValue({ id: 'test', pilotRank: 1, format: null });
        mockPrisma.deckCard.findMany.mockResolvedValue(deckCards);
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 0 } });

        const result = await validateDeck('test-deck-id', 1);
        expect(result.errors.some(e => e.includes('exceeds build point limit'))).toBe(false);
      });
    });

    describe('Special attack 3-copy limit', () => {
      test('ace special attack at 4 copies is an error', async () => {
        const deckCards = [
          makeDeckCard('attack', { cardName: 'Blazing Kick', attackType: 'Ace Special Attack', rank: 'A Rank', baseWeapon: null, cardNumber: 'B001' }, 4),
        ];
        mockPrisma.deck.findUnique.mockResolvedValue({ id: 'test', pilotRank: 1, format: null });
        mockPrisma.deckCard.findMany.mockResolvedValue(deckCards);
        mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 0 } });

        const result = await validateDeck('test-deck-id', 1);
        expect(result.errors.some(e => e.includes('Blazing Kick') && (e.includes('maximum') || e.includes('3 copies')))).toBe(true);
      });
    });
  });

  describe('validateSubSystemRequirements', () => {
    function makeDeckCard(cardType, subSystem = null, weapon = null) {
      return { cardType, subSystem, weapon };
    }

    it('errors when Rocket Booter is in deck without Movement Thrusters', async () => {
      mockPrisma.deckCard.findMany.mockResolvedValue([
        makeDeckCard('sub_system', { cardName: 'Rocket Booter', requirement: 'Movement Thrusters' }),
      ]);
      const result = await validateSubSystemRequirements('deck-1');
      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain('"Rocket Booter" requires "Movement Thrusters"');
    });

    it('passes when Rocket Booter has Movement Thrusters in deck', async () => {
      mockPrisma.deckCard.findMany.mockResolvedValue([
        makeDeckCard('sub_system', { cardName: 'Rocket Booter', requirement: 'Movement Thrusters' }),
        makeDeckCard('weapon', null, { cardName: 'Movement Thrusters' }),
      ]);
      const result = await validateSubSystemRequirements('deck-1');
      expect(result.isValid).toBe(true);
    });

    it('skips Armor Stack requirements (handled by validateArmorStacks)', async () => {
      mockPrisma.deckCard.findMany.mockResolvedValue([
        makeDeckCard('sub_system', { cardName: 'Armor Stack 2', requirement: 'Armor Stack 1' }),
      ]);
      const result = await validateSubSystemRequirements('deck-1');
      expect(result.isValid).toBe(true);
    });

    it('skips Movement N stat requirements', async () => {
      mockPrisma.deckCard.findMany.mockResolvedValue([
        makeDeckCard('sub_system', { cardName: 'Agile Frame', requirement: 'Movement 2' }),
      ]);
      const result = await validateSubSystemRequirements('deck-1');
      expect(result.isValid).toBe(true);
    });

    it('passes when requirement is satisfied by another sub-system', async () => {
      mockPrisma.deckCard.findMany.mockResolvedValue([
        makeDeckCard('sub_system', { cardName: 'Psyco Resonance', requirement: 'Psyco Interface' }),
        makeDeckCard('sub_system', { cardName: 'Psyco Interface', requirement: null }),
      ]);
      const result = await validateSubSystemRequirements('deck-1');
      expect(result.isValid).toBe(true);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    test('should handle non-existent deck gracefully', async () => {
      mockPrisma.deck.findUnique.mockResolvedValue(null);

      const result = await validateDeck('non-existent-deck');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Deck not found');
    });

    test('should handle empty deck validation', async () => {
      const mockDeck = { id: 'test', pilotRank: 1, format: 'standard' };

      mockPrisma.deck.findUnique.mockResolvedValue(mockDeck);
      mockPrisma.deckCard.findMany.mockResolvedValue([]);
      mockPrisma.deckCard.aggregate.mockResolvedValue({ _sum: { quantity: 0 } });

      const result = await validateDeck('test-deck');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Pilot Deck must have exactly 60 cards: 0/60');
      expect(result.errors).toContain('Deck must include exactly 1 terrain card');
    });

    test('should handle missing card data gracefully', async () => {
      mockPrisma.weapon.findUnique.mockResolvedValue(null);

      const result = await canAddCardToDeck('test-deck', 'INVALID', 'weapon', 1);

      expect(result.canAdd).toBe(false);
      expect(result.reason).toBe('Card not found');
    });
  });
});