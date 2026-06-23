jest.mock('../lib/prisma', () => ({
  weapon: { findMany: jest.fn(), count: jest.fn() },
  extra:  { findMany: jest.fn(), count: jest.fn() },
}));

const prisma = require('../lib/prisma');
const { getCardsByType, getCardCountByType } = require('../lib/cards');

beforeEach(() => jest.clearAllMocks());

describe('getCardsByType', () => {
  test('returns extra records when cardType is extra', async () => {
    const fakeExtras = [{ id: 1, cardNumber: 'X1', cardName: 'Durability Tracker' }];
    prisma.extra.findMany.mockResolvedValue(fakeExtras);
    const result = await getCardsByType('extra', {});
    expect(prisma.extra.findMany).toHaveBeenCalledWith({
      take: undefined,
      skip: undefined,
      orderBy: undefined,
    });
    expect(result).toEqual(fakeExtras);
  });

  test('returns empty array for unknown type', async () => {
    const result = await getCardsByType('unknown', {});
    expect(result).toEqual([]);
  });
});

describe('getCardCountByType', () => {
  test('counts extras when cardType is extra', async () => {
    prisma.extra.count.mockResolvedValue(42);
    const result = await getCardCountByType('extra');
    expect(result).toBe(42);
  });

  test('returns 0 for unknown type', async () => {
    const result = await getCardCountByType('unknown');
    expect(result).toBe(0);
  });
});
