jest.mock('../lib/cardUtils', () => ({
  getCardFromDeckCard: jest.fn(),
}));
jest.mock('../lib/cardImages', () => ({
  getCardImagePath: jest.fn((cn, fmt) => `/card-images/misc/${cn}.${fmt}`),
}));

const { getCardFromDeckCard } = require('../lib/cardUtils');
const { getCardImagePath } = require('../lib/cardImages');
const exportModule = require('../lib/exportUtils');
const { buildDeckExportData, buildExtraImageList } = exportModule;

function makeWeaponDeckCard(overrides = {}) {
  return {
    cardType: 'weapon',
    quantity: 2,
    cardNumber: 'W001',
    weapon: { cardNumber: 'W001', cardName: 'Big Gun', buildPoint: 30 },
    attack: null, subSystem: null, skill: null, terrain: null,
    ...overrides,
  };
}

function makeDeck(deckCards = []) {
  return {
    id: 'deck-1',
    title: 'My Deck',
    description: 'A test deck',
    pilotRank: 3,
    totalBuildPoints: 30,
    isLegal: true,
    isPublic: true,
    createdAt: new Date('2025-01-01T00:00:00.000Z'),
    updatedAt: new Date('2025-01-01T00:00:00.000Z'),
    userId: 'u1',
    user: { name: 'Alice', email: 'alice@example.com' },
    deckCards,
  };
}

beforeEach(() => {
  jest.resetAllMocks();
  getCardImagePath.mockImplementation((cn, fmt) => `/card-images/misc/${cn}.${fmt}`);
});

describe('buildDeckExportData', () => {
  test('returns object with top-level format and version fields', () => {
    getCardFromDeckCard.mockReturnValue(null);
    const result = buildDeckExportData(makeDeck(), {});
    expect(result.format).toBe('bots-and-aces-deck');
    expect(result.version).toBe('1.0');
  });

  test('maps deck metadata correctly', () => {
    getCardFromDeckCard.mockReturnValue(null);
    const deck = makeDeck();
    const result = buildDeckExportData(deck, {});
    expect(result.deck.name).toBe('My Deck');
    expect(result.deck.description).toBe('A test deck');
    expect(result.deck.pilotRank).toBe(3);
    expect(result.deck.creator).toBe('Alice');
    expect(result.deck.isPublic).toBe(true);
  });

  test('places weapon card in weapons array', () => {
    const dc = makeWeaponDeckCard();
    getCardFromDeckCard.mockReturnValue({ cardType: 'weapon', card: dc.weapon });
    const result = buildDeckExportData(makeDeck([dc]), {});
    expect(result.deck.cards.weapons).toHaveLength(1);
    expect(result.deck.cards.weapons[0].cardNumber).toBe('W001');
    expect(result.deck.cards.weapons[0].buildPoints).toBe(30);
  });

  test('places skill card in pilot array', () => {
    const dc = {
      cardType: 'skill',
      quantity: 1,
      cardNumber: 'B001',
      skill: { cardNumber: 'B001', cardName: 'Ace Move', cost: 10, rank: 'Ace' },
      weapon: null, attack: null, subSystem: null, terrain: null,
    };
    getCardFromDeckCard.mockReturnValue({ cardType: 'skill', card: dc.skill });
    const result = buildDeckExportData(makeDeck([dc]), {});
    expect(result.deck.cards.pilot).toHaveLength(1);
    expect(result.deck.cards.pilot[0].rank).toBe('Ace');
  });

  test('places terrain card in terrain array', () => {
    const dc = {
      cardType: 'terrain',
      quantity: 1,
      cardNumber: 'T1',
      terrain: { cardNumber: 'T1', cardName: 'Desert' },
      weapon: null, attack: null, subSystem: null, skill: null,
    };
    getCardFromDeckCard.mockReturnValue({ cardType: 'terrain', card: dc.terrain });
    const result = buildDeckExportData(makeDeck([dc]), {});
    expect(result.deck.cards.terrain).toHaveLength(1);
    expect(result.deck.cards.terrain[0].cardNumber).toBe('T1');
  });

  test('extras array is empty when includeExtras is false', () => {
    getCardFromDeckCard.mockReturnValue(null);
    const result = buildDeckExportData(makeDeck(), { includeExtras: false });
    expect(result.deck.cards.extras).toHaveLength(0);
  });

  test('extras array is populated when includeExtras is true and extraRecords provided', () => {
    getCardFromDeckCard.mockReturnValue(null);
    const extraRecords = { X1: { cardName: 'Reference Card', effect: 'See rules' } };
    const result = buildDeckExportData(makeDeck(), { includeExtras: true, extraRecords });
    // X1 is in BASE_EXTRAS, so it should appear
    expect(result.deck.cards.extras.some(e => e.cardNumber === 'X1')).toBe(true);
    const x1 = result.deck.cards.extras.find(e => e.cardNumber === 'X1');
    expect(x1.name).toBe('Reference Card');
    expect(x1.effect).toBe('See rules');
  });

  test('auto-generated two-sided extra (X3) gets backImageUrl when includeExtras is true', () => {
    getCardFromDeckCard.mockReturnValue(null);
    const result = buildDeckExportData(makeDeck(), { includeExtras: true, extraRecords: {} });
    // X3 and X3Back are both in BASE_EXTRAS; X3 should have backImageUrl
    const x3 = result.deck.cards.extras.find(e => e.cardNumber === 'X3');
    expect(x3).toBeDefined();
    expect(x3.backImageUrl).toBeDefined();
    expect(x3.backImageUrl).toMatch(/X3Back/);
  });

  test('returns a plain object (not a string)', () => {
    getCardFromDeckCard.mockReturnValue(null);
    const result = buildDeckExportData(makeDeck(), {});
    expect(typeof result).toBe('object');
    expect(typeof result).not.toBe('string');
  });

  test('extra card with deck === "Weapon" goes into cards.weapons', () => {
    getCardFromDeckCard.mockReturnValue(null);
    // X15 is triggered by weapon C052 in the deck
    const dc052 = {
      cardType: 'weapon',
      quantity: 1,
      cardNumber: 'C052',
      weapon: { cardNumber: 'C052', cardName: 'Some Weapon', buildPoint: 60 },
      attack: null, subSystem: null, skill: null, terrain: null,
    };
    getCardFromDeckCard.mockImplementation(dc => {
      if (dc.cardNumber === 'C052') return { cardType: 'weapon', card: dc.weapon };
      return null;
    });
    const extraRecords = {
      X15: { cardName: 'Weapon Token', deck: 'Weapon', effect: null },
    };
    const deck = { ...makeDeck([dc052]), pilotRank: 1 };
    const result = buildDeckExportData(deck, { includeExtras: true, extraRecords });
    const weaponNumbers = result.deck.cards.weapons.map(w => w.cardNumber);
    expect(weaponNumbers).toContain('X15');
    const extrasNumbers = result.deck.cards.extras.map(e => e.cardNumber);
    expect(extrasNumbers).not.toContain('X15');
  });

  test('extra card without deck === "Weapon" goes into cards.extras', () => {
    getCardFromDeckCard.mockReturnValue(null);
    const extraRecords = {
      X1: { cardName: 'Reference Card', deck: 'Reference', effect: 'See rules' },
    };
    const deck = { ...makeDeck(), pilotRank: 1 };
    const result = buildDeckExportData(deck, { includeExtras: true, extraRecords });
    const extrasNumbers = result.deck.cards.extras.map(e => e.cardNumber);
    expect(extrasNumbers).toContain('X1');
    const weaponNumbers = result.deck.cards.weapons.map(w => w.cardNumber);
    expect(weaponNumbers).not.toContain('X1');
  });

  test('manually-added extra deckCard appears in cards.extras', () => {
    const dc = {
      cardType: 'extra',
      quantity: 1,
      cardNumber: 'X3',
      extra: { cardNumber: 'X3', cardName: 'Scenario Card', deck: null, doubleSided: false, effect: null },
      weapon: null, attack: null, subSystem: null, skill: null, terrain: null,
    };
    getCardFromDeckCard.mockReturnValue({ cardType: 'extra', card: dc.extra });
    const result = buildDeckExportData(makeDeck([dc]), { includeExtras: true });
    expect(result.deck.cards.extras.some(e => e.cardNumber === 'X3')).toBe(true);
  });

  test('manually-added extra deckCard with deck=Weapon appears in cards.weapons', () => {
    const dc = {
      cardType: 'extra',
      quantity: 1,
      cardNumber: 'X15',
      extra: { cardNumber: 'X15', cardName: 'Weapon Token', deck: 'Weapon', doubleSided: false, effect: null },
      weapon: null, attack: null, subSystem: null, skill: null, terrain: null,
    };
    getCardFromDeckCard.mockReturnValue({ cardType: 'extra', card: dc.extra });
    const result = buildDeckExportData(makeDeck([dc]), { includeExtras: true });
    expect(result.deck.cards.weapons.some(w => w.cardNumber === 'X15')).toBe(true);
    expect(result.deck.cards.extras.some(e => e.cardNumber === 'X15')).toBe(false);
  });

  test('manually-added extra with doubleSided=true includes backImageUrl', () => {
    const dc = {
      cardType: 'extra',
      quantity: 1,
      cardNumber: 'X3',
      extra: { cardNumber: 'X3', cardName: 'Scenario Card', deck: null, doubleSided: true, effect: null },
      weapon: null, attack: null, subSystem: null, skill: null, terrain: null,
    };
    getCardFromDeckCard.mockReturnValue({ cardType: 'extra', card: dc.extra });
    const result = buildDeckExportData(makeDeck([dc]), { includeExtras: true });
    const x3 = result.deck.cards.extras.find(e => e.cardNumber === 'X3');
    expect(x3).toBeDefined();
    expect(x3.backImageUrl).toBeDefined();
    expect(x3.backImageUrl).toMatch(/X3Back/);
  });

  test('manually-added extra with doubleSided=false has no backImageUrl', () => {
    const dc = {
      cardType: 'extra',
      quantity: 1,
      cardNumber: 'X6',
      extra: { cardNumber: 'X6', cardName: 'Single Sided', deck: null, doubleSided: false, effect: null },
      weapon: null, attack: null, subSystem: null, skill: null, terrain: null,
    };
    getCardFromDeckCard.mockReturnValue({ cardType: 'extra', card: dc.extra });
    const result = buildDeckExportData(makeDeck([dc]), { includeExtras: true });
    const x6 = result.deck.cards.extras.find(e => e.cardNumber === 'X6');
    expect(x6).toBeDefined();
    expect(x6.backImageUrl).toBeUndefined();
  });
});

describe('buildDeckExportData extras gating', () => {
  function makeExtraDeckCard(overrides = {}) {
    return {
      cardType: 'extra',
      quantity: 1,
      cardNumber: 'X1',
      weapon: null, attack: null, subSystem: null, skill: null, terrain: null,
      extra: { id: 38, cardNumber: 'X1', cardName: 'Durability Tracker', doubleSided: false, deck: 'Tracker' },
      ...overrides,
    };
  }

  test('excludes extra deckCards when includeExtras is false', () => {
    getCardFromDeckCard.mockImplementation(dc =>
      dc.cardType === 'extra' ? { card: dc.extra } : null
    );
    const deck = makeDeck([makeExtraDeckCard()]);
    const result = buildDeckExportData(deck, { includeExtras: false });
    expect(result.deck.cards.extras).toHaveLength(0);
  });

  test('includes extra deckCards when includeExtras is true', () => {
    getCardFromDeckCard.mockImplementation(dc =>
      dc.cardType === 'extra' ? { card: dc.extra } : null
    );
    const deck = makeDeck([makeExtraDeckCard()]);
    // Pass empty extraRecords to prevent buildExtraImageList extras from showing up
    const result = buildDeckExportData(deck, { includeExtras: true, extraRecords: {} });
    // Should have 1 manually-added extra, plus any file-based ones
    const manualX1 = result.deck.cards.extras.find(e => e.cardNumber === 'X1' && e.quantity === 1);
    expect(manualX1).toBeDefined();
    expect(manualX1.name).toBe('Durability Tracker');
  });

  test('excludes extra deckCards when includeExtras is omitted', () => {
    getCardFromDeckCard.mockImplementation(dc =>
      dc.cardType === 'extra' ? { card: dc.extra } : null
    );
    const deck = makeDeck([makeExtraDeckCard()]);
    const result = buildDeckExportData(deck, {});
    expect(result.deck.cards.extras).toHaveLength(0);
  });

  test('preserves quantity from manually-added extra deckCard', () => {
    getCardFromDeckCard.mockImplementation(dc =>
      dc.cardType === 'extra' ? { card: dc.extra } : null
    );
    const deck = makeDeck([makeExtraDeckCard({ quantity: 3 })]);
    const result = buildDeckExportData(deck, { includeExtras: true, extraRecords: {} });
    const x1 = result.deck.cards.extras.find(e => e.cardNumber === 'X1');
    expect(x1).toBeDefined();
    expect(x1.quantity).toBe(3);
  });
});

describe('exportDeckAsText — Sub-Units block', () => {
  // exportDeckAsText is not currently exported from the module being tested.
  // Re-require it directly.
  const { exportDeckAsText: exportText } = require('../lib/exportUtils');

  function makeTextDeck(overrides = {}) {
    return {
      id: 'deck-1',
      title: 'Test Deck',
      description: '',
      pilotRank: 3,
      totalBuildPoints: 0,
      isLegal: true,
      isPublic: false,
      createdAt: new Date('2025-01-01T00:00:00.000Z'),
      updatedAt: new Date('2025-01-01T00:00:00.000Z'),
      userId: 'u1',
      user: { name: 'Alice' },
      deckCards: [],
      supportUnitSlots: [],
      ...overrides,
    };
  }

  test('includes SUPPORT UNITS section when slots are present', () => {
    const deck = makeTextDeck({
      deckCards: [
        { cardType: 'sub_system', cardNumber: 'C120', quantity: 1,
          weapon: null, attack: null, subSystem: { id: 10, cardNumber: 'C120', cardName: 'Gun Turret', cost: 50 }, skill: null, terrain: null, extra: null },
        { cardType: 'weapon', cardNumber: 'A001', quantity: 1,
          weapon: { id: 20, cardNumber: 'A001', cardName: 'Beam Rifle', buildPoint: 80 }, attack: null, subSystem: null, skill: null, terrain: null, extra: null },
      ],
      supportUnitSlots: [
        { cardNumber: 'C120', slotIndex: 0, loadout: [{ cardType: 'weapon', cardId: 20, quantity: 1 }] },
      ],
    });
    getCardFromDeckCard.mockImplementation(dc => {
      if (dc.cardType === 'sub_system') return { card: dc.subSystem };
      if (dc.cardType === 'weapon') return { card: dc.weapon };
      return null;
    });
    const text = exportText(deck);
    expect(text).toContain('=== SUPPORT UNITS ===');
    expect(text).toContain('Gun Turret');
    expect(text).toContain('Beam Rifle');
  });

  test('omits SUPPORT UNITS section when no slots', () => {
    const deck = makeTextDeck({ supportUnitSlots: [] });
    getCardFromDeckCard.mockReturnValue(null);
    const text = exportText(deck);
    expect(text).not.toContain('SUPPORT UNITS');
  });

  test('omits SUPPORT UNITS section when supportUnitSlots is undefined', () => {
    const deck = makeTextDeck({ supportUnitSlots: undefined });
    getCardFromDeckCard.mockReturnValue(null);
    const text = exportText(deck);
    expect(text).not.toContain('SUPPORT UNITS');
  });

  test('shows "No loadout assigned" for empty slot loadout', () => {
    const deck = makeTextDeck({
      deckCards: [
        { cardType: 'sub_system', cardNumber: 'C120', quantity: 1,
          weapon: null, attack: null, subSystem: { id: 10, cardNumber: 'C120', cardName: 'Gun Turret', cost: 50 }, skill: null, terrain: null, extra: null },
      ],
      supportUnitSlots: [{ cardNumber: 'C120', slotIndex: 0, loadout: [] }],
    });
    getCardFromDeckCard.mockImplementation(dc =>
      dc.cardType === 'sub_system' ? { card: dc.subSystem } : null
    );
    const text = exportText(deck);
    expect(text).toContain('No loadout assigned');
  });

  test('appends #N suffix for multiple slots with same cardNumber', () => {
    const deck = makeTextDeck({
      deckCards: [
        { cardType: 'sub_system', cardNumber: 'C120', quantity: 2,
          weapon: null, attack: null, subSystem: { id: 10, cardNumber: 'C120', cardName: 'Gun Turret', cost: 50 }, skill: null, terrain: null, extra: null },
      ],
      supportUnitSlots: [
        { cardNumber: 'C120', slotIndex: 0, loadout: [] },
        { cardNumber: 'C120', slotIndex: 1, loadout: [] },
      ],
    });
    getCardFromDeckCard.mockImplementation(dc =>
      dc.cardType === 'sub_system' ? { card: dc.subSystem } : null
    );
    const text = exportText(deck);
    expect(text).toContain('Gun Turret #1');
    expect(text).toContain('Gun Turret #2');
  });
});
