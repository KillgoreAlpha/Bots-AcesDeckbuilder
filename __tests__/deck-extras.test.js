// lib/deckExtras is pure — no mocks needed
const { computeRequiredExtras } = require('../lib/deckExtras');

// Build a fake extras catalogue matching real card numbers
function makeExtra(cardNumber, cardName) {
  return { id: Math.random(), cardNumber, cardName };
}

const ALL_EXTRAS = [
  makeExtra('X1',  'Durability Tracker'),
  makeExtra('X2',  'Duplicate'),
  makeExtra('X3',  'Flanking'),
  makeExtra('X4',  'Overrun'),
  makeExtra('X5',  'Runaway'),
  makeExtra('X6',  'Reserve Power'),
  makeExtra('X7',  'Uptime/Cooldown Tracker'),
  makeExtra('X8',  'Supply Drop'),
  makeExtra('X9',  'Warhead'),
  makeExtra('X10', 'Strafing'),
  makeExtra('X11', 'Bot Rush/Withdraw'),
  makeExtra('X13', 'Stats'),
  makeExtra('X14-1', 'Pilot Level 1'),
  makeExtra('X14-3', 'Pilot Level 3'),
  makeExtra('X15', 'Tungsten Bolt'),
  makeExtra('X16', 'Viper Rod'),
  makeExtra('X18', 'Icon Key'),
  makeExtra('X19', 'Attribute Priority'),
  makeExtra('X20', 'Turn Sequence'),
  makeExtra('X21', 'Laser Target'),
];

describe('computeRequiredExtras', () => {
  test('always includes base extras at quantity 1', () => {
    const result = computeRequiredExtras(new Set(), 1, ALL_EXTRAS);
    const numbers = result.map(r => r.extra.cardNumber);
    for (const cn of ['X1', 'X3', 'X4', 'X5', 'X6', 'X7', 'X10', 'X11', 'X13', 'X18', 'X19', 'X20']) {
      expect(numbers).toContain(cn);
    }
    result.filter(r => ['X1','X3','X4','X5','X6','X7','X10','X11','X13','X18','X19','X20'].includes(r.extra.cardNumber))
      .forEach(r => expect(r.quantity).toBe(1));
  });

  test('always includes X2 at quantity 2', () => {
    const result = computeRequiredExtras(new Set(), 1, ALL_EXTRAS);
    const x2 = result.find(r => r.extra.cardNumber === 'X2');
    expect(x2).toBeDefined();
    expect(x2.quantity).toBe(2);
  });

  test('includes pilot level card matching pilotRank', () => {
    const result = computeRequiredExtras(new Set(), 3, ALL_EXTRAS);
    const pilotCard = result.find(r => r.extra.cardNumber === 'X14-3');
    expect(pilotCard).toBeDefined();
    expect(pilotCard.quantity).toBe(1);
    // should NOT include other pilot level cards
    expect(result.find(r => r.extra.cardNumber === 'X14-1')).toBeUndefined();
  });

  test('includes X15 only when C052 is in deck', () => {
    const without = computeRequiredExtras(new Set(), 1, ALL_EXTRAS);
    expect(without.find(r => r.extra.cardNumber === 'X15')).toBeUndefined();
    const with052 = computeRequiredExtras(new Set(['C052']), 1, ALL_EXTRAS);
    expect(with052.find(r => r.extra.cardNumber === 'X15')).toBeDefined();
  });

  test('includes X16 only when C053 is in deck', () => {
    const without = computeRequiredExtras(new Set(), 1, ALL_EXTRAS);
    expect(without.find(r => r.extra.cardNumber === 'X16')).toBeUndefined();
    const withCard = computeRequiredExtras(new Set(['C053']), 1, ALL_EXTRAS);
    expect(withCard.find(r => r.extra.cardNumber === 'X16')).toBeDefined();
  });

  test('includes X9 only when B055 is in deck', () => {
    const withCard = computeRequiredExtras(new Set(['B055']), 1, ALL_EXTRAS);
    expect(withCard.find(r => r.extra.cardNumber === 'X9')).toBeDefined();
  });

  test('includes X21 only when C055 is in deck', () => {
    const withCard = computeRequiredExtras(new Set(['C055']), 1, ALL_EXTRAS);
    expect(withCard.find(r => r.extra.cardNumber === 'X21')).toBeDefined();
  });

  test('includes X8 when B182 is in deck', () => {
    const withB182 = computeRequiredExtras(new Set(['B182']), 1, ALL_EXTRAS);
    expect(withB182.find(r => r.extra.cardNumber === 'X8')).toBeDefined();
  });

  test('includes X8 when C153 is in deck', () => {
    const withC153 = computeRequiredExtras(new Set(['C153']), 1, ALL_EXTRAS);
    expect(withC153.find(r => r.extra.cardNumber === 'X8')).toBeDefined();
  });

  test('silently skips extras not found in allExtras', () => {
    // Pass an empty catalogue — should return empty array, no throw
    expect(() => computeRequiredExtras(new Set(), 1, [])).not.toThrow();
    const result = computeRequiredExtras(new Set(), 1, []);
    expect(result).toEqual([]);
  });

  test('does NOT include X8 when neither B182 nor C153 is in deck', () => {
    const result = computeRequiredExtras(new Set(['A001', 'B001']), 1, ALL_EXTRAS);
    expect(result.find(r => r.extra.cardNumber === 'X8')).toBeUndefined();
  });

  test('includes X8 exactly once when both B182 and C153 are in deck', () => {
    const result = computeRequiredExtras(new Set(['B182', 'C153']), 1, ALL_EXTRAS);
    const x8Entries = result.filter(r => r.extra.cardNumber === 'X8');
    expect(x8Entries).toHaveLength(1);
  });

  test('includes X14-1 when pilotRank is 1', () => {
    const result = computeRequiredExtras(new Set(), 1, ALL_EXTRAS);
    expect(result.find(r => r.extra.cardNumber === 'X14-1')).toBeDefined();
    expect(result.find(r => r.extra.cardNumber === 'X14-3')).toBeUndefined();
  });

  test('silently skips pilot level card when its rank has no matching extra', () => {
    // pilotRank=99 → X14-99 doesn't exist in catalogue; should not throw
    expect(() => computeRequiredExtras(new Set(), 99, ALL_EXTRAS)).not.toThrow();
    const result = computeRequiredExtras(new Set(), 99, ALL_EXTRAS);
    expect(result.find(r => r.extra.cardNumber === 'X14-99')).toBeUndefined();
  });
});
