jest.mock('jspdf', () => ({ jsPDF: jest.fn() }));
jest.mock('jszip', () => jest.fn());
// Mock cardUtils so getCardFromDeckCard always returns null,
// forcing buildExtraImageList to fall back to dc.cardNumber
jest.mock('../lib/cardUtils', () => ({
  getCardFromDeckCard: jest.fn().mockReturnValue(null),
}));
// Mock cardImages to avoid any import issues; the paths it returns are simple strings
jest.mock('../lib/cardImages', () => ({
  getCardImagePath: jest.fn((cardNumber, fmt) => `/card-images/misc/${cardNumber}.${fmt || 'webp'}`),
}));

const { buildExtraImageList } = require('../lib/exportUtils');

function makeDeck(pilotRank, cardNumbers = []) {
  return {
    id: 'deck-1',
    title: 'Test Deck',
    description: '',
    pilotRank,
    totalBuildPoints: 0,
    isLegal: true,
    isPublic: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    userId: 'u1',
    deckCards: cardNumbers.map((cn) => ({
      cardNumber: cn,
      cardType: 'weapon',
      quantity: 1,
    })),
  };
}

describe('buildExtraImageList', () => {
  test('empty deck always includes X2 twice', () => {
    const extras = buildExtraImageList(makeDeck(5));
    const x2Entries = extras.filter((p) => p.includes('X2.png'));
    expect(x2Entries.length).toBe(2);
  });

  test('empty deck includes X14-{pilotRank}.png for the pilot rank', () => {
    const extras = buildExtraImageList(makeDeck(5));
    expect(extras.some((p) => p.includes('X14-5.png'))).toBe(true);
  });

  test('empty deck does NOT include X15, X16, X9, X21, or X8', () => {
    const extras = buildExtraImageList(makeDeck(5));
    expect(extras.some((p) => p.includes('X15.png'))).toBe(false);
    expect(extras.some((p) => p.includes('X16.png'))).toBe(false);
    expect(extras.some((p) => p.includes('X9.png'))).toBe(false);
    expect(extras.some((p) => p.includes('X21.png'))).toBe(false);
    expect(extras.some((p) => p.includes('X8.png'))).toBe(false);
  });

  test('deck with C052 includes X15', () => {
    const extras = buildExtraImageList(makeDeck(5, ['C052']));
    expect(extras.some((p) => p.includes('X15.png'))).toBe(true);
  });

  test('deck with C053 includes X16', () => {
    const extras = buildExtraImageList(makeDeck(5, ['C053']));
    expect(extras.some((p) => p.includes('X16.png'))).toBe(true);
  });

  test('deck with B055 includes X9', () => {
    const extras = buildExtraImageList(makeDeck(5, ['B055']));
    expect(extras.some((p) => p.includes('X9.png'))).toBe(true);
  });

  test('deck with C055 includes X21', () => {
    const extras = buildExtraImageList(makeDeck(5, ['C055']));
    expect(extras.some((p) => p.includes('X21.png'))).toBe(true);
  });

  test('deck with B182 includes X8', () => {
    const extras = buildExtraImageList(makeDeck(5, ['B182']));
    expect(extras.some((p) => p.includes('X8.png'))).toBe(true);
  });

  test('deck with C153 includes X8', () => {
    const extras = buildExtraImageList(makeDeck(5, ['C153']));
    expect(extras.some((p) => p.includes('X8.png'))).toBe(true);
  });

  test('deck with both B182 and C153 includes X8 only once', () => {
    const extras = buildExtraImageList(makeDeck(5, ['B182', 'C153']));
    const x8Entries = extras.filter((p) => p.includes('X8.png'));
    expect(x8Entries.length).toBe(1);
  });

  test('deck with none of the trigger cards does NOT include X15/X16/X9/X21/X8', () => {
    const extras = buildExtraImageList(makeDeck(5, ['A001', 'B010']));
    expect(extras.some((p) => p.includes('X15.png'))).toBe(false);
    expect(extras.some((p) => p.includes('X16.png'))).toBe(false);
    expect(extras.some((p) => p.includes('X9.png'))).toBe(false);
    expect(extras.some((p) => p.includes('X21.png'))).toBe(false);
    expect(extras.some((p) => p.includes('X8.png'))).toBe(false);
  });

  test('deck with C052 and C053 includes both X15 and X16', () => {
    const extras = buildExtraImageList(makeDeck(5, ['C052', 'C053']));
    expect(extras.some((p) => p.includes('X15.png'))).toBe(true);
    expect(extras.some((p) => p.includes('X16.png'))).toBe(true);
  });

  test('X12 and X17 are never in the output regardless of deck contents', () => {
    const extras = buildExtraImageList(makeDeck(5, ['C052', 'C053', 'B055', 'C055', 'B182', 'C153']));
    expect(extras.some((p) => p.includes('X12'))).toBe(false);
    expect(extras.some((p) => p.includes('X17'))).toBe(false);
  });

  test('always includes base extras regardless of deck contents', () => {
    const extras = buildExtraImageList(makeDeck(5));
    // X1 front uses X1.png (not X1Front.png)
    expect(extras.some((p) => p.includes('X1.png') && !p.includes('Back'))).toBe(true);
    expect(extras.some((p) => p.includes('X1Back.png'))).toBe(true);
    expect(extras.some((p) => p.includes('X3.png'))).toBe(true);
    expect(extras.some((p) => p.includes('X11.png'))).toBe(true);
    expect(extras.some((p) => p.includes('X13.png'))).toBe(true);
    expect(extras.some((p) => p.includes('X18.png'))).toBe(true);
    expect(extras.some((p) => p.includes('X20.png'))).toBe(true);
  });

  test('tokens and board image are never included', () => {
    const extras = buildExtraImageList(makeDeck(5, ['C052', 'C053', 'B055', 'C055', 'B182', 'C153']));
    expect(extras.some((p) => p.includes('Token.png'))).toBe(false);
    expect(extras.some((p) => p.includes('TTSBoard.png'))).toBe(false);
    expect(extras.some((p) => p.includes('LaserTargetMarker'))).toBe(false);
  });

  test('X7 front is included once (no X7Front duplicate)', () => {
    const extras = buildExtraImageList(makeDeck(5));
    const x7Front = extras.filter((p) => p.endsWith('X7.png'));
    expect(x7Front.length).toBe(1);
    expect(extras.some((p) => p.includes('X7Front'))).toBe(false);
  });

  test('pilotRank 3 results in X14-3.png in extras', () => {
    const extras = buildExtraImageList(makeDeck(3));
    expect(extras.some((p) => p.includes('X14-3.png'))).toBe(true);
  });
});
