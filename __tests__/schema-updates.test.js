const { PrismaClient } = require('@prisma/client');
const { getCardBuildPoints, calculateDeckBuildPoints } = require('../lib/deckValidation');

const prisma = new PrismaClient();

describe('Phase 1: Schema Updates - Build Point System', () => {
  let testDeckId;
  let testWeapon;
  let testAttack;
  let testSkill;
  let testSubSystem;

  beforeAll(async () => {
    // Create test deck
    const testDeck = await prisma.deck.create({
      data: {
        id: 'test-schema-deck',
        title: 'Test Schema Deck',
        pilotRank: 1,
        buildPoints: 750,
        userId: 'test-user-id',
      },
    });
    testDeckId = testDeck.id;

    // Create test cards with cost data
    testWeapon = await prisma.weapon.create({
      data: {
        cardNumber: 'TEST-W001',
        cardName: 'Test Weapon',
        buildPoint: 100,
      },
    });

    testSubSystem = await prisma.subSystem.create({
      data: {
        cardNumber: 'TEST-S001', 
        cardName: 'Test Sub-System',
        cost: 50,
      },
    });

    testAttack = await prisma.attack.create({
      data: {
        cardNumber: 'TEST-A001',
        cardName: 'Test Attack',
        // cost: 25, // This field doesn't exist yet
      },
    });

    testSkill = await prisma.skill.create({
      data: {
        cardNumber: 'TEST-K001',
        cardName: 'Test Skill',
        // cost: 15, // This field doesn't exist yet  
      },
    });
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.deckCard.deleteMany({ where: { deckId: testDeckId } });
    await prisma.deck.delete({ where: { id: testDeckId } });
    await prisma.weapon.delete({ where: { id: testWeapon.id } });
    await prisma.attack.delete({ where: { id: testAttack.id } });
    await prisma.skill.delete({ where: { id: testSkill.id } });
    await prisma.subSystem.delete({ where: { id: testSubSystem.id } });
    await prisma.$disconnect();
  });

  describe('Current build point calculation (before schema update)', () => {
    it('should return correct build points for weapons', () => {
      const buildPoints = getCardBuildPoints(testWeapon, 'weapon');
      expect(buildPoints).toBe(100);
    });

    it('should return correct build points for sub-systems', () => {
      const buildPoints = getCardBuildPoints(testSubSystem, 'sub_system');
      expect(buildPoints).toBe(50);
    });

    it('should return 0 build points for attacks (no cost field yet)', () => {
      const buildPoints = getCardBuildPoints(testAttack, 'attack');
      expect(buildPoints).toBe(0);
    });

    it('should return 0 build points for skills (no cost field yet)', () => {
      const buildPoints = getCardBuildPoints(testSkill, 'skill');
      expect(buildPoints).toBe(0);
    });

    it('should return 0 build points for terrain', () => {
      const buildPoints = getCardBuildPoints({}, 'terrain');
      expect(buildPoints).toBe(0);
    });
  });

  describe('Deck build point calculation', () => {
    it('should calculate deck build points correctly with current schema', async () => {
      // Add cards to deck
      await prisma.deckCard.create({
        data: {
          deckId: testDeckId,
          cardType: 'weapon',
          cardId: testWeapon.id,
          cardNumber: testWeapon.cardNumber,
          quantity: 2,
          isSideboard: false,
        },
      });

      await prisma.deckCard.create({
        data: {
          deckId: testDeckId,
          cardType: 'sub_system', 
          cardId: testSubSystem.id,
          cardNumber: testSubSystem.cardNumber,
          quantity: 1,
          isSideboard: false,
        },
      });

      await prisma.deckCard.create({
        data: {
          deckId: testDeckId,
          cardType: 'attack',
          cardId: testAttack.id,
          cardNumber: testAttack.cardNumber,
          quantity: 3,
          isSideboard: false,
        },
      });

      const totalBuildPoints = await calculateDeckBuildPoints(testDeckId);
      
      // Expected: (100 * 2) + (50 * 1) + (0 * 3) = 250
      expect(totalBuildPoints).toBe(250);
    });
  });
});