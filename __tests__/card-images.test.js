const {
  getCardTypeDirectory,
  getCardImagePath,
  getCardImagePathsWithFallbacks,
} = require('../lib/cardImages');

describe('getCardTypeDirectory', () => {
  test('X1 → extras', () => {
    expect(getCardTypeDirectory('X1')).toBe('extras');
  });

  test('X14-3 (X with dash-variant) → extras', () => {
    expect(getCardTypeDirectory('X14-3')).toBe('extras');
  });

  test('T1 → terrain', () => {
    expect(getCardTypeDirectory('T1')).toBe('terrain');
  });

  test('A001 → weapons (A001-055 range)', () => {
    expect(getCardTypeDirectory('A001')).toBe('weapons');
  });

  test('A100 → attacks (A056-139 range)', () => {
    expect(getCardTypeDirectory('A100')).toBe('attacks');
  });

  test('A200 → skills (A176-251 range)', () => {
    expect(getCardTypeDirectory('A200')).toBe('skills');
  });

  test('B030 → weapons (B001-055 range)', () => {
    expect(getCardTypeDirectory('B030')).toBe('weapons');
  });

  // C239 and C251 exist as both attacks and skills — cardType resolves the ambiguity
  test('C239 without cardType → attacks (range-based fallback)', () => {
    expect(getCardTypeDirectory('C239')).toBe('attacks');
  });

  test('C239 with cardType=attack → attacks', () => {
    expect(getCardTypeDirectory('C239', 'attack')).toBe('attacks');
  });

  test('C239 with cardType=skill → skills', () => {
    expect(getCardTypeDirectory('C239', 'skill')).toBe('skills');
  });

  test('C251 without cardType → attacks (range-based fallback)', () => {
    expect(getCardTypeDirectory('C251')).toBe('attacks');
  });

  test('C251 with cardType=attack → attacks', () => {
    expect(getCardTypeDirectory('C251', 'attack')).toBe('attacks');
  });

  test('C251 with cardType=skill → skills', () => {
    expect(getCardTypeDirectory('C251', 'skill')).toBe('skills');
  });
});

describe('getCardImagePath', () => {
  test('X-series cards resolve to a path containing "extras"', () => {
    const path = getCardImagePath('X2');
    expect(path).toContain('extras');
  });

  test('A001 resolves to a path containing "weapons"', () => {
    const path = getCardImagePath('A001');
    expect(path).toContain('weapons');
  });
});

describe('getCardImagePathsWithFallbacks', () => {
  test('X-series fallback paths all contain "extras"', () => {
    const paths = getCardImagePathsWithFallbacks('X5');
    const cardPaths = paths.filter(p => p !== '/placeholder.png');
    expect(cardPaths.length).toBeGreaterThan(0);
    cardPaths.forEach(p => expect(p).toContain('extras'));
  });

  test('A001 fallback paths all contain "weapons"', () => {
    const paths = getCardImagePathsWithFallbacks('A001');
    const cardPaths = paths.filter(p => p !== '/placeholder.png');
    expect(cardPaths.length).toBeGreaterThan(0);
    cardPaths.forEach(p => expect(p).toContain('weapons'));
  });
});
