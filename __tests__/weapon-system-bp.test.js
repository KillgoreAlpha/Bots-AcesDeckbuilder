const { compoundSubWeaponCost, variableSubWeaponDiscount, effectiveSystemBP } = require('../lib/weaponSystemBP');

describe('compoundSubWeaponCost', () => {
  it('halves and rounds up to nearest 5', () => {
    expect(compoundSubWeaponCost(80)).toBe(40);
    expect(compoundSubWeaponCost(70)).toBe(35);
    expect(compoundSubWeaponCost(60)).toBe(30);
    expect(compoundSubWeaponCost(50)).toBe(25);
    expect(compoundSubWeaponCost(45)).toBe(25);
    expect(compoundSubWeaponCost(35)).toBe(20);
  });
});

describe('variableSubWeaponDiscount', () => {
  it('returns 0 discount for weapon under 40 BP', () => {
    const weapons = [{ id: 1, baseCost: 35 }, { id: 2, baseCost: 30 }];
    expect(variableSubWeaponDiscount(1, weapons)).toBe(0);
  });

  it('returns 0 discount if no other weapon is >= 25 BP', () => {
    const weapons = [{ id: 1, baseCost: 60 }, { id: 2, baseCost: 20 }];
    expect(variableSubWeaponDiscount(1, weapons)).toBe(0);
  });

  it('returns correct discount capped at 20 for 80 BP weapon', () => {
    const weapons = [{ id: 1, baseCost: 80 }, { id: 2, baseCost: 30 }];
    expect(variableSubWeaponDiscount(1, weapons)).toBe(20);
  });

  it('returns 10 BP discount for 40 BP weapon with eligible partner', () => {
    const weapons = [{ id: 1, baseCost: 40 }, { id: 2, baseCost: 25 }];
    expect(variableSubWeaponDiscount(1, weapons)).toBe(10);
  });

  it('returns 0 discount at exactly 39 BP', () => {
    const weapons = [{ id: 1, baseCost: 39 }, { id: 2, baseCost: 25 }];
    expect(variableSubWeaponDiscount(1, weapons)).toBe(0);
  });
});

describe('effectiveSystemBP', () => {
  it('compound: primary at full cost, sub-weapons at half (rounded up to 5)', () => {
    const system = { type: 'compound', primaryWeaponId: 1, subWeaponIds: [2, 3] };
    const weapons = [
      { id: 1, baseCost: 80 },
      { id: 2, baseCost: 60 },
      { id: 3, baseCost: 45 },
    ];
    // primary: 80, sub1: 30, sub2: 25
    expect(effectiveSystemBP(system, weapons)).toBe(135);
  });

  it('variable: all weapons discounted by eligibility', () => {
    const system = { type: 'variable', primaryWeaponId: 1, subWeaponIds: [2] };
    const weapons = [
      { id: 1, baseCost: 80 }, // discount = 20 -> 60
      { id: 2, baseCost: 40 }, // discount = 10 -> 30
    ];
    expect(effectiveSystemBP(system, weapons)).toBe(90);
  });
});
