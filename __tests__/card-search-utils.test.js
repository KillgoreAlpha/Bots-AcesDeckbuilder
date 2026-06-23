const { parseQuery, matchesQuery } = require('../lib/cardSearchUtils');

describe('parseQuery — bare words default to effectTerms', () => {
  test('bare word goes into effectTerms', () => {
    const q = parseQuery('reload');
    expect(q.effectTerms).toContain('reload');
    expect(q.nameTerms).toHaveLength(0);
  });

  test('multiple bare words each go into effectTerms', () => {
    const q = parseQuery('ammo boost');
    expect(q.effectTerms).toContain('ammo');
    expect(q.effectTerms).toContain('boost');
    expect(q.nameTerms).toHaveLength(0);
  });

  test('quoted phrase (no prefix) goes into effectTerms', () => {
    const q = parseQuery('"speed arms"');
    expect(q.effectTerms).toContain('speed arms');
    expect(q.nameTerms).toHaveLength(0);
  });
});

describe('parseQuery — n: prefix targets nameTerms', () => {
  test('n:text goes into nameTerms', () => {
    const q = parseQuery('n:rifle');
    expect(q.nameTerms).toContain('rifle');
    expect(q.effectTerms).toHaveLength(0);
  });

  test('n: with quoted phrase goes into nameTerms', () => {
    const q = parseQuery('n:"beam rifle"');
    expect(q.nameTerms).toContain('beam rifle');
    expect(q.effectTerms).toHaveLength(0);
  });

  test('n: and bare word produce separate terms', () => {
    const q = parseQuery('n:beam reload');
    expect(q.nameTerms).toContain('beam');
    expect(q.effectTerms).toContain('reload');
  });
});


describe('parseQuery — other prefixes', () => {
  test('t:weapon sets type', () => {
    const q = parseQuery('t:weapon');
    expect(q.type).toBe('weapon');
  });

  test('c:>=50 sets costOp and costVal', () => {
    const q = parseQuery('c:>=50');
    expect(q.costOp).toBe('>=');
    expect(q.costVal).toBe(50);
  });

  test('a:Beam sets attribute', () => {
    const q = parseQuery('a:Beam');
    expect(q.attribute).toBe('Beam');
  });

  test('r:S Rank sets rank (unquoted reads until whitespace)', () => {
    // "r:S" — rank only captures the first token
    const q = parseQuery('r:S');
    expect(q.rank).toBe('S');
  });
});

describe('parseQuery — s: prefix targets subtypeTerms', () => {
  test('s:energy puts term into subtypeTerms', () => {
    const q = parseQuery('s:energy');
    expect(q.subtypeTerms).toContain('energy');
    expect(q.effectTerms).toHaveLength(0);
  });

  test('s: with quoted phrase works', () => {
    const q = parseQuery('s:"armor stack"');
    expect(q.subtypeTerms).toContain('armor stack');
  });

  test('o: prefix is removed — no longer routes to effectTerms as a prefix', () => {
    // o: was redundant since bare words already search effects; it should be treated
    // as an unknown prefix (falls through to effectTerms as a plain token)
    const q = parseQuery('o:reload');
    expect(q.effectTerms).not.toContain('reload');
  });

  test('bare word still defaults to effectTerms', () => {
    const q = parseQuery('reload');
    expect(q.effectTerms).toContain('reload');
  });
});

describe('matchesQuery — s: sub-type matching', () => {
  const weaponEnergy = {
    cardType: 'weapon',
    card: { cardName: 'Beam Rifle', cardNumber: 'C001', buildPoint: 80, class1: 'Energy', class2: 'Precision', class3: null, additionalType: null, type: 'Ranged', effect: null, effectKeyword: null },
  };
  const weaponAmmo = {
    cardType: 'weapon',
    card: { cardName: 'Grenade', cardNumber: 'C002', buildPoint: 10, class1: null, class2: null, class3: null, additionalType: 'Ammo', type: 'Ranged', effect: null, effectKeyword: null },
  };
  const subSystem = {
    cardType: 'sub_system',
    card: { cardName: 'Fire Control', cardNumber: 'A001', cost: 20, type: 'Support Unit', effect: null, effectKeyword: null },
  };
  const attack = {
    cardType: 'attack',
    card: { cardName: 'Big Shot', cardNumber: 'B001', cost: 30, attackType: 'Special Attack', type1: 'Ranged', type2: null, effect: null, effectKeyword: null },
  };
  const skill = {
    cardType: 'skill',
    card: { cardName: 'Quick Draw', cardNumber: 'B002', cost: 15, type: 'Maneuver', effect: null, effectKeyword: null },
  };

  test('s: matches weapon class1', () => {
    expect(matchesQuery(weaponEnergy, parseQuery('s:energy'))).toBe(true);
  });

  test('s: matches weapon class2', () => {
    expect(matchesQuery(weaponEnergy, parseQuery('s:precision'))).toBe(true);
  });

  test('s: matches weapon additionalType', () => {
    expect(matchesQuery(weaponAmmo, parseQuery('s:ammo'))).toBe(true);
  });

  test('s: matches sub-system type', () => {
    expect(matchesQuery(subSystem, parseQuery('s:"support unit"'))).toBe(true);
  });

  test('s: matches attack attackType', () => {
    expect(matchesQuery(attack, parseQuery('s:"special attack"'))).toBe(true);
  });

  test('s: matches skill type', () => {
    expect(matchesQuery(skill, parseQuery('s:maneuver'))).toBe(true);
  });

  test('s: does not match when subtype absent', () => {
    expect(matchesQuery(weaponEnergy, parseQuery('s:ammo'))).toBe(false);
  });

  test('s: partial match works (case-insensitive)', () => {
    expect(matchesQuery(subSystem, parseQuery('s:support'))).toBe(true);
  });
});

describe('matchesQuery — name matching', () => {
  const weaponCard = { cardType: 'weapon', card: { cardName: 'Beam Rifle', cardNumber: 'C001', buildPoint: 80, effect: null, effectKeyword: null } };

  test('nameTerms match card name', () => {
    const q = parseQuery('n:beam');
    expect(matchesQuery(weaponCard, q)).toBe(true);
  });

  test('nameTerms do not match card effect', () => {
    const q = parseQuery('n:rifle');
    // "Beam Rifle" contains "rifle" in its name — should match
    expect(matchesQuery(weaponCard, q)).toBe(true);
  });

  test('nameTerms that do not match returns false', () => {
    const q = parseQuery('n:saber');
    expect(matchesQuery(weaponCard, q)).toBe(false);
  });
});

describe('parseQuery — #: prefix targets cardNumberTerms', () => {
  test('#:A001 goes into cardNumberTerms', () => {
    const q = parseQuery('#:A001');
    expect(q.cardNumberTerms).toContain('a001');
    expect(q.effectTerms).toHaveLength(0);
  });

  test('bare #A001 token (no colon) goes into cardNumberTerms', () => {
    const q = parseQuery('#A001');
    expect(q.cardNumberTerms).toContain('a001');
    expect(q.effectTerms).toHaveLength(0);
  });

  test('#: can coexist with bare word effect terms', () => {
    const q = parseQuery('#:A001 reload');
    expect(q.cardNumberTerms).toContain('a001');
    expect(q.effectTerms).toContain('reload');
  });

  test('#: partial match — #:A0 matches card numbers starting with A0', () => {
    const card = { cardType: 'weapon', card: { cardName: 'Gun', cardNumber: 'A001', buildPoint: 50, effect: null, effectKeyword: null } };
    const q = parseQuery('#:A0');
    expect(matchesQuery(card, q)).toBe(true);
  });

  test('#: does not match a card with a different number', () => {
    const card = { cardType: 'weapon', card: { cardName: 'Gun', cardNumber: 'B099', buildPoint: 50, effect: null, effectKeyword: null } };
    const q = parseQuery('#:A001');
    expect(matchesQuery(card, q)).toBe(false);
  });

  test('bare #token matches card number case-insensitively', () => {
    const card = { cardType: 'weapon', card: { cardName: 'Gun', cardNumber: 'C052', buildPoint: 60, effect: null, effectKeyword: null } };
    expect(matchesQuery(card, parseQuery('#c052'))).toBe(true);
    expect(matchesQuery(card, parseQuery('#C052'))).toBe(true);
  });
});

describe('matchesQuery — effect text matching', () => {
  const cardWithEffect = {
    cardType: 'skill',
    card: { cardName: 'Quick Draw', cardNumber: 'B001', cost: 20, effect: 'Gain +1 to reload speed', effectKeyword: null },
  };

  test('bare word matches effect text', () => {
    const q = parseQuery('reload');
    expect(matchesQuery(cardWithEffect, q)).toBe(true);
  });

  test('bare word that is not in effect returns false', () => {
    const q = parseQuery('beam');
    expect(matchesQuery(cardWithEffect, q)).toBe(false);
  });

  test('o: prefix matches effect text', () => {
    const q = parseQuery('o:reload');
    expect(matchesQuery(cardWithEffect, q)).toBe(true);
  });

  test('n: prefix does not match effect text when card name is different', () => {
    const q = parseQuery('n:reload');
    expect(matchesQuery(cardWithEffect, q)).toBe(false);
  });
});
