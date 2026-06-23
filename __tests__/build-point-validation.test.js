const { getCardBuildPoints } = require('../lib/deckValidation');

describe('Phase 1: Build Point Validation with Cost Fields', () => {
  describe('getCardBuildPoints function', () => {
    it('should return correct build points for weapons', () => {
      const weapon = { buildPoint: 100 };
      expect(getCardBuildPoints(weapon, 'weapon')).toBe(100);
    });

    it('should return correct build points for sub-systems', () => {
      const subSystem = { cost: 50 };
      expect(getCardBuildPoints(subSystem, 'sub_system')).toBe(50);
    });

    it('should return 0 for terrain cards', () => {
      const terrain = {};
      expect(getCardBuildPoints(terrain, 'terrain')).toBe(0);
    });

    // NEW: Test cost fields for Attacks and Skills
    it('should return cost for attacks when cost field is present', () => {
      const attackWithCost = { cost: 25 };
      expect(getCardBuildPoints(attackWithCost, 'attack')).toBe(25);
    });

    it('should return 0 for attacks without cost field', () => {
      const attackWithoutCost = {};
      expect(getCardBuildPoints(attackWithoutCost, 'attack')).toBe(0);
    });

    it('should return cost for skills when cost field is present', () => {
      const skillWithCost = { cost: 15 };
      expect(getCardBuildPoints(skillWithCost, 'skill')).toBe(15);
    });

    it('should return 0 for skills without cost field', () => {
      const skillWithoutCost = {};
      expect(getCardBuildPoints(skillWithoutCost, 'skill')).toBe(0);
    });

    it('should handle null cost values gracefully', () => {
      const attackWithNullCost = { cost: null };
      expect(getCardBuildPoints(attackWithNullCost, 'attack')).toBe(0);

      const skillWithNullCost = { cost: null };
      expect(getCardBuildPoints(skillWithNullCost, 'skill')).toBe(0);
    });
  });

  describe('Mini Frame effective BP cap', () => {
    it('Mini Frame raises effective BP cap from 750 to 850', () => {
      const { validateDeckClient } = require('../lib/clientDeckValidation');
      const miniFrameDeck = [{
        cardType: 'sub_system',
        cardId: 1,
        cardNumber: 'B001',
        quantity: 1,
        card: { id: 1, cardName: 'Mini Frame', cardNumber: 'B001', type: 'Frame' },
      }];
      const result = validateDeckClient(miniFrameDeck, 1, null, 750);
      expect(result.effectiveMaxBP).toBe(850);
    });
  });

  describe('Mixed deck build point calculation scenario', () => {
    it('should calculate total build points correctly with new cost system', () => {
      // Simulate a deck with mixed card types
      const deckCards = [
        { card: { buildPoint: 100 }, cardType: 'weapon', quantity: 2 }, // 200 BP
        { card: { cost: 50 }, cardType: 'sub_system', quantity: 1 },    // 50 BP
        { card: { cost: 25 }, cardType: 'attack', quantity: 2 },        // 50 BP (NEW)
        { card: { cost: 15 }, cardType: 'skill', quantity: 3 },         // 45 BP (NEW)
        { card: {}, cardType: 'terrain', quantity: 1 },                 // 0 BP
        { card: {}, cardType: 'attack', quantity: 10 },                 // 0 BP (standard attacks)
      ];

      let totalBuildPoints = 0;
      for (const deckCard of deckCards) {
        const cardBuildPoints = getCardBuildPoints(deckCard.card, deckCard.cardType);
        totalBuildPoints += cardBuildPoints * deckCard.quantity;
      }

      // Expected: 200 + 50 + 50 + 45 + 0 + 0 = 345 BP
      expect(totalBuildPoints).toBe(345);
    });
  });
});