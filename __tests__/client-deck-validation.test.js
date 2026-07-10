const {
  validateDeckClient,
  countSubSystemsByType,
  validatePsycoRequirements,
  validateSubSystemRequirements,
  validateAmmoRequirements,
  validateBitsAndFunnelRequirements,
} = require('../lib/clientDeckValidation');

function ss(cardName, type, quantity = 1) {
  return {
    cardType: 'sub_system',
    cardId: 1,
    cardNumber: 'B001',
    quantity,
    card: { id: 1, cardName, cardNumber: 'B001', type },
  };
}

function weapon(cardName, buildPoint = 50, quantity = 1) {
  return {
    cardType: 'weapon',
    cardId: 1,
    cardNumber: 'A001',
    quantity,
    card: { id: 1, cardName, cardNumber: 'A001', buildPoint },
  };
}

function atk(cardName, attackType, opts = {}) {
  return {
    cardType: 'attack',
    cardId: opts.id || 1,
    cardNumber: opts.cardNumber || 'A001',
    quantity: opts.quantity || 1,
    card: {
      id: opts.id || 1,
      cardName,
      cardNumber: opts.cardNumber || 'A001',
      attackType,
      baseWeapon: opts.baseWeapon || null,
      rank: opts.rank || null,
      cost: opts.cost || 0,
    },
  };
}

describe('countSubSystemsByType', () => {
  it('counts Gun Turret separately from other support units', () => {
    const deckCards = [
      ss('Mount Support', 'Support Unit', 1),
      ss('Gun Turret', 'Support Unit', 1),
    ];
    const counts = countSubSystemsByType(deckCards);
    expect(counts.supportUnit).toBe(2);
    expect(counts.gunTurret).toBe(1);
  });

  it('gunTurret is 0 when no Gun Turret is present', () => {
    const deckCards = [ss('Mount Support', 'Support Unit', 2)];
    const counts = countSubSystemsByType(deckCards);
    expect(counts.supportUnit).toBe(2);
    expect(counts.gunTurret).toBe(0);
  });
});

describe('Subsystem copy cap', () => {
  it('base cap is 1 — two copies of same regular sub-system is an error', () => {
    const deckCards = [ss('Booster Pack', null, 2)];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Cannot have more than 1') && e.includes('Booster Pack'))).toBe(true);
  });

  it('1 non-Gun-Turret support unit raises cap to 2 — two copies is valid', () => {
    const deckCards = [
      ss('Mount Support', 'Support Unit', 1),
      ss('Booster Pack', null, 2),
    ];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Booster Pack') && e.includes('Cannot have more than'))).toBe(false);
  });

  it('Gun Turret does NOT raise the cap — two copies of same sub-system still errors', () => {
    const deckCards = [
      ss('Gun Turret', 'Support Unit', 1),
      ss('Booster Pack', null, 2),
    ];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Cannot have more than') && e.includes('Booster Pack'))).toBe(true);
  });

  it('2 qualifying support units raise cap to 3 — three copies is valid', () => {
    const deckCards = [
      ss('Mount Support', 'Support Unit', 1),
      ss('Support Fighter', 'Support Unit', 1),
      ss('Booster Pack', null, 3),
    ];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Booster Pack') && e.includes('Cannot have more than'))).toBe(false);
  });

  it('Gun Turret + 1 qualifying support unit — cap is 2', () => {
    const deckCards = [
      ss('Gun Turret', 'Support Unit', 1),
      ss('Mount Support', 'Support Unit', 1),
      ss('Booster Pack', null, 2),
    ];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Booster Pack') && e.includes('Cannot have more than'))).toBe(false);
  });
});

describe('Subframe limit enforcement', () => {
  it('1 sub-frame with 1 qualifying support unit is valid', () => {
    const deckCards = [
      ss('Mount Support', 'Support Unit', 1),
      ss('Strengthened Sub-Frame', 'Sub-Frame', 1),
    ];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Sub-Frame') && e.includes('Too many'))).toBe(false);
  });

  it('2 sub-frames with 1 qualifying support unit is an error', () => {
    const deckCards = [
      ss('Mount Support', 'Support Unit', 1),
      ss('Strengthened Sub-Frame', 'Sub-Frame', 2),
    ];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Too many Sub-Frame') && e.includes('1 qualifying'))).toBe(true);
  });

  it('2 sub-frames with 2 qualifying support units is valid', () => {
    const deckCards = [
      ss('Mount Support', 'Support Unit', 1),
      ss('Support Fighter', 'Support Unit', 1),
      ss('Strengthened Sub-Frame', 'Sub-Frame', 2),
    ];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Too many Sub-Frame'))).toBe(false);
  });

  it('Gun Turret does not count as qualifying support unit for subframe purposes', () => {
    const deckCards = [
      ss('Gun Turret', 'Support Unit', 1),
      ss('Strengthened Sub-Frame', 'Sub-Frame', 1),
    ];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Sub-Frame Sub-Systems can only be taken by Support Units'))).toBe(true);
  });

  it('subframe without any support unit keeps original error message', () => {
    const deckCards = [ss('Strengthened Sub-Frame', 'Sub-Frame', 1)];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Sub-Frame Sub-Systems can only be taken by Support Units'))).toBe(true);
  });
});

describe('Mini Frame BP cap bonus', () => {
  it('no Mini Frame — effectiveMaxBP is 750', () => {
    const result = validateDeckClient([], 1, null, 750);
    expect(result.effectiveMaxBP).toBe(750);
  });

  it('1 Mini Frame — effectiveMaxBP is 850', () => {
    const deckCards = [ss('Mini Frame', 'Frame', 1)];
    const result = validateDeckClient(deckCards, 1, null, 750);
    expect(result.effectiveMaxBP).toBe(850);
  });

  it('deck within 850 BP with Mini Frame is not over budget', () => {
    const deckCards = [
      ss('Mini Frame', 'Frame', 1),
      weapon('Heavy Cannon', 800, 1),
    ];
    const result = validateDeckClient(deckCards, 1, null, 750);
    expect(result.errors.some(e => e.includes('exceeds build point limit'))).toBe(false);
  });

  it('deck over 850 BP with Mini Frame errors with 850 in message', () => {
    const deckCards = [
      ss('Mini Frame', 'Frame', 1),
      weapon('Super Cannon', 900, 1),
    ];
    const result = validateDeckClient(deckCards, 1, null, 750);
    expect(result.errors.some(e => e.includes('exceeds build point limit') && e.includes('850'))).toBe(true);
  });
});

describe('Special attack 3-copy limit', () => {
  it('rank-based special attack at 3 copies is valid', () => {
    const deckCards = [atk('Close Attack', 'Special Attack Skill', { quantity: 3, rank: 'C Rank' })];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Close Attack') && e.includes('maximum'))).toBe(false);
  });

  it('rank-based special attack at 4 copies is an error', () => {
    const deckCards = [atk('Close Attack', 'Special Attack Skill', { quantity: 4, rank: 'C Rank' })];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Close Attack') && e.includes('3 maximum'))).toBe(true);
  });

  it('ace special attack at 3 copies is valid', () => {
    const deckCards = [atk('Blazing Kick', 'Ace Special Attack', { quantity: 3, rank: 'A Rank' })];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Blazing Kick') && e.includes('maximum'))).toBe(false);
  });

  it('ace special attack at 4 copies is an error', () => {
    const deckCards = [atk('Blazing Kick', 'Ace Special Attack', { quantity: 4, rank: 'A Rank' })];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Blazing Kick') && e.includes('3 maximum'))).toBe(true);
  });

  it('weapon-granted special attack at 4 copies with 4 weapons is valid (only capped by weapon count)', () => {
    const deckCards = [
      weapon('Beam Rifle', 50, 4),
      atk('Charge Shot', 'Special Attack', { quantity: 4, baseWeapon: 'Beam Rifle', cardNumber: 'A002', id: 2 }),
    ];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Charge Shot') && e.includes('3 copies per deck'))).toBe(false);
  });

  it('weapon-granted special attack at 3 copies with 3 weapons is valid', () => {
    const deckCards = [
      weapon('Beam Rifle', 50, 3),
      atk('Charge Shot', 'Special Attack', { quantity: 3, baseWeapon: 'Beam Rifle', cardNumber: 'A002', id: 2 }),
    ];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Charge Shot') && e.includes('3 copies per deck'))).toBe(false);
  });

  it('standard attacks are not subject to the 3-copy limit', () => {
    const deckCards = [atk('Tackle', 'Standard Attack', { quantity: 10 })];
    const result = validateDeckClient(deckCards, 1, null);
    expect(result.errors.some(e => e.includes('Tackle') && e.includes('maximum'))).toBe(false);
  });
});

describe('validatePsycoRequirements — Drone Manager fix', () => {
  function weaponCard(cardName, modifier, additionalType, id = 99) {
    return {
      cardType: 'weapon',
      cardId: id,
      cardNumber: `W${id}`,
      quantity: 1,
      card: { id, cardName, cardNumber: `W${id}`, modifier, additionalType },
    };
  }
  function subSystemCard(cardName, modifier, id = 98) {
    return {
      cardType: 'sub_system',
      cardId: id,
      cardNumber: `S${id}`,
      quantity: 1,
      card: { id, cardName, cardNumber: `S${id}`, modifier },
    };
  }

  it('does NOT error when bits weapon + Drone Manager (no Psyco Interface)', () => {
    const deck = [
      weaponCard('Beam Funnel', 'Psyco', 'Funnel', 1),
      subSystemCard('Drone Manager', null, 2),
    ];
    const result = validatePsycoRequirements(deck);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('does NOT error when bit weapon + Drone Manager (no Psyco Interface)', () => {
    const deck = [
      weaponCard('Coil Bit', 'Psyco', 'Bit', 1),
      subSystemCard('Drone Manager', null, 2),
    ];
    const result = validatePsycoRequirements(deck);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('still errors when non-bits/funnel psyco weapon + Drone Manager (needs Psyco Interface)', () => {
    const deck = [
      weaponCard('Psyco Blade', 'Psyco', null, 1),
      subSystemCard('Drone Manager', null, 2),
    ];
    const result = validatePsycoRequirements(deck);
    expect(result.isValid).toBe(false);
    expect(result.errors[0]).toMatch(/Psyco equipment requires Psyco Interface/);
  });

  it('does NOT error for psyco sub-systems without Psyco Interface (handled elsewhere)', () => {
    const deck = [
      subSystemCard('Psyco System', 'Psyco', 1),
    ];
    const result = validatePsycoRequirements(deck);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
});

describe('validateBitsAndFunnelRequirements', () => {
  function weaponCard(cardName, additionalType, id = 99) {
    return {
      cardType: 'weapon',
      cardId: id,
      cardNumber: `W${id}`,
      quantity: 1,
      card: { id, cardName, cardNumber: `W${id}`, additionalType },
    };
  }

  // Real Bit/Funnel weapons store additionalType as the singular 'Bit', not
  // 'Bits' or the plural anywhere else — this must be detected without
  // relying on the card being literally named "Bits".
  it('errors for a real Bit-type weapon (additionalType) without Psyco Interface or Drone Manager', () => {
    const deck = [weaponCard('Recon Drone', 'Bit', 1)];
    const result = validateBitsAndFunnelRequirements(deck);
    expect(result.isValid).toBe(false);
    expect(result.errors[0]).toMatch(/Bits and Funnel equipment requires/);
  });

  it('errors for a real Funnel-type weapon (additionalType) without Psyco Interface or Drone Manager', () => {
    const deck = [weaponCard('Wide Funnel', 'Funnel', 1)];
    const result = validateBitsAndFunnelRequirements(deck);
    expect(result.isValid).toBe(false);
    expect(result.errors[0]).toMatch(/Bits and Funnel equipment requires/);
  });

  it('does not error for a Bit-type weapon when Psyco Interface is present', () => {
    const deck = [
      weaponCard('Recon Drone', 'Bit', 1),
      {
        cardType: 'sub_system',
        cardId: 2,
        cardNumber: 'S2',
        quantity: 1,
        card: { id: 2, cardName: 'Psyco Interface', cardNumber: 'S2' },
      },
    ];
    const result = validateBitsAndFunnelRequirements(deck);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
});

describe('validateSubSystemRequirements', () => {
  function subSystemWithReq(cardName, requirement, id = 10) {
    return {
      cardType: 'sub_system',
      cardId: id,
      cardNumber: `B${id}`,
      quantity: 1,
      card: { id, cardName, cardNumber: `B${id}`, requirement },
    };
  }
  function weaponEntry(cardName, id = 20) {
    return {
      cardType: 'weapon',
      cardId: id,
      cardNumber: `A${id}`,
      quantity: 1,
      card: { id, cardName, cardNumber: `A${id}` },
    };
  }

  it('errors when Rocket Booter is in deck without Movement Thrusters', () => {
    const deck = [subSystemWithReq('Rocket Booter', 'Movement Thrusters')];
    const result = validateSubSystemRequirements(deck);
    expect(result.isValid).toBe(false);
    expect(result.errors[0]).toContain('"Rocket Booter" requires "Movement Thrusters"');
  });

  it('passes when Rocket Booter is in deck WITH Movement Thrusters', () => {
    const deck = [
      subSystemWithReq('Rocket Booter', 'Movement Thrusters', 10),
      weaponEntry('Movement Thrusters', 20),
    ];
    const result = validateSubSystemRequirements(deck);
    expect(result.isValid).toBe(true);
  });

  it('errors when Afterburner is in deck without Movement Thrusters', () => {
    const deck = [subSystemWithReq('Afterburner', 'Movement Thrusters')];
    const result = validateSubSystemRequirements(deck);
    expect(result.isValid).toBe(false);
    expect(result.errors[0]).toContain('"Afterburner" requires "Movement Thrusters"');
  });

  it('errors when psyco sub-system without Psyco Interface (via requirement field)', () => {
    const deck = [subSystemWithReq('Psyco System', 'Psyco Interface')];
    const result = validateSubSystemRequirements(deck);
    expect(result.isValid).toBe(false);
    expect(result.errors[0]).toContain('"Psyco System" requires "Psyco Interface"');
  });

  it('skips Armor Stack requirements — no double error with validateArmorStacks', () => {
    const deck = [subSystemWithReq('Armor Stack 2', 'Armor Stack 1')];
    const result = validateSubSystemRequirements(deck);
    expect(result.isValid).toBe(true);
  });

  it('skips Movement N stat requirements', () => {
    const deck = [subSystemWithReq('Agile Frame', 'Movement 2')];
    const result = validateSubSystemRequirements(deck);
    expect(result.isValid).toBe(true);
  });

  it('passes when requirement is met by another sub-system', () => {
    const deck = [
      subSystemWithReq('Psyco Resonance', 'Psyco Interface', 10),
      {
        cardType: 'sub_system',
        cardId: 11,
        cardNumber: 'B11',
        quantity: 1,
        card: { id: 11, cardName: 'Psyco Interface', cardNumber: 'B11', requirement: null },
      },
    ];
    const result = validateSubSystemRequirements(deck);
    expect(result.isValid).toBe(true);
  });
});

// ─── validateAmmoRequirements ───────────────────────────────────────────────

function ammoWeapon(cardName, opts = {}) {
  return {
    cardType: 'weapon',
    cardId: opts.id || 1,
    cardNumber: opts.cardNumber || 'A001',
    quantity: 1,
    card: { id: opts.id || 1, cardName, cardNumber: opts.cardNumber || 'A001', ...opts },
  };
}

function ammoSubSystem(cardName, opts = {}) {
  return {
    cardType: 'sub_system',
    cardId: opts.id || 10,
    cardNumber: opts.cardNumber || 'A175',
    quantity: 1,
    card: { id: opts.id || 10, cardName, cardNumber: opts.cardNumber || 'A175', ...opts },
  };
}

describe('validateAmmoRequirements', () => {
  it('passes when no ammo cards are in the deck', () => {
    const deck = [ammoWeapon('Beam Rifle')];
    expect(validateAmmoRequirements(deck).isValid).toBe(true);
  });

  it('errors when ammo card has no base weapon in the deck', () => {
    const deck = [
      ammoWeapon('Smoke Round', { id: 2, cardNumber: 'A055', additionalType: 'Ammo', baseWeapon: 'Grenade Launcher' }),
    ];
    const result = validateAmmoRequirements(deck);
    expect(result.isValid).toBe(false);
    expect(result.errors[0]).toMatch(/Smoke Round requires Grenade Launcher/);
  });

  it('passes when ammo card has its base weapon in the deck', () => {
    const deck = [
      ammoWeapon('Grenade Launcher', { id: 1, cardNumber: 'A053' }),
      ammoWeapon('Smoke Round', { id: 2, cardNumber: 'A055', additionalType: 'Ammo', baseWeapon: 'Grenade Launcher' }),
    ];
    expect(validateAmmoRequirements(deck).isValid).toBe(true);
  });

  it('passes when ammo is granted by a sub-system (no base weapon required)', () => {
    // Smoke Launcher sub-system grants Smoke Round — no Grenade Launcher needed
    const deck = [
      ammoWeapon('Smoke Round', { id: 2, cardNumber: 'A055', additionalType: 'Ammo', baseWeapon: 'Grenade Launcher' }),
      ammoSubSystem('Smoke Launcher', { id: 10, cardNumber: 'A175', grantAmmo: 'Smoke Round', grantAmmoQty: 1 }),
    ];
    expect(validateAmmoRequirements(deck).isValid).toBe(true);
  });

  it('passes Flash Round when Flash Launcher sub-system is in the deck', () => {
    const deck = [
      ammoWeapon('Flash Round', { id: 3, cardNumber: 'A054', additionalType: 'Ammo', baseWeapon: 'Grenade Launcher' }),
      ammoSubSystem('Flash Launcher', { id: 11, cardNumber: 'B135', grantAmmo: 'Flash Round', grantAmmoQty: 1 }),
    ];
    expect(validateAmmoRequirements(deck).isValid).toBe(true);
  });

  it('errors when ammo is in the deck without its base weapon AND without a granting sub-system', () => {
    const deck = [
      ammoWeapon('Flash Round', { id: 3, cardNumber: 'A054', additionalType: 'Ammo', baseWeapon: 'Grenade Launcher' }),
      ammoSubSystem('Smoke Launcher', { id: 10, cardNumber: 'A175', grantAmmo: 'Smoke Round', grantAmmoQty: 1 }),
    ];
    // Smoke Launcher grants Smoke Round, NOT Flash Round
    const result = validateAmmoRequirements(deck);
    expect(result.isValid).toBe(false);
    expect(result.errors[0]).toMatch(/Flash Round requires Grenade Launcher/);
  });
});
