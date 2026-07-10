jest.mock('../lib/prisma', () => ({
  weapon: { findMany: jest.fn(), count: jest.fn() },
  attack: { findMany: jest.fn(), count: jest.fn() },
  subSystem: { findMany: jest.fn(), count: jest.fn() },
  skill: { findMany: jest.fn(), count: jest.fn() },
  terrain: { findMany: jest.fn(), count: jest.fn() },
  extra:  { findMany: jest.fn(), count: jest.fn() },
}));

const prisma = require('../lib/prisma');
const { getCardsByType, getCardCountByType, invalidateCardCache } = require('../lib/cards');

// getCardsByType/getCardCountByType read through a shared in-memory cache
// (see lib/cards.ts), so reset it between tests to avoid one test's mock
// data leaking into the next via the cache instead of a fresh findMany call.
beforeEach(() => {
  jest.clearAllMocks();
  invalidateCardCache();
});

describe('getCardsByType', () => {
  test('returns extra records when cardType is extra', async () => {
    const fakeExtras = [{ id: 1, cardNumber: 'X1', cardName: 'Durability Tracker' }];
    prisma.extra.findMany.mockResolvedValue(fakeExtras);
    const result = await getCardsByType('extra', {});
    expect(prisma.extra.findMany).toHaveBeenCalledWith();
    expect(result).toEqual(fakeExtras);
  });

  test('returns empty array for unknown type', async () => {
    const result = await getCardsByType('unknown', {});
    expect(result).toEqual([]);
  });
});

describe('getCardCountByType', () => {
  test('counts extras when cardType is extra', async () => {
    const fakeExtras = [{ id: 1 }, { id: 2 }];
    prisma.extra.findMany.mockResolvedValue(fakeExtras);
    const result = await getCardCountByType('extra');
    expect(result).toBe(fakeExtras.length);
  });

  test('returns 0 for unknown type', async () => {
    const result = await getCardCountByType('unknown');
    expect(result).toBe(0);
  });
});
