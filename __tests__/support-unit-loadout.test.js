// @ts-nocheck

const { getEligibleCards, syncSupportUnitSlots } = require('../lib/supportUnitConstraints');

// ──────────────────────────────────────────────────────────────
// Fixtures
// ──────────────────────────────────────────────────────────────

// Weapons
const beamRifle       = { id: 1, cardNumber: 'A001', cardName: 'Beam Rifle',  type: 'Ranged', additionalType: null };
const beamSword       = { id: 2, cardNumber: 'A002', cardName: 'Beam Sword',  type: 'Melee',  additionalType: null };
const beamFunnel      = { id: 3, cardNumber: 'A003', cardName: 'Beam Funnel', type: 'Ranged', additionalType: 'Funnel' };
const coilBit         = { id: 4, cardNumber: 'A004', cardName: 'Coil Bit',    type: 'Ranged', additionalType: 'Bit' };

// Sub-systems
const movementThrusters   = { id: 10, cardNumber: 'A010', cardName: 'Movement Thrusters',     type: 'System'    };
const reinforcedFrame     = { id: 11, cardNumber: 'A011', cardName: 'Reinforced Frame',        type: 'Frame'     };
const strengthenedSubFrame = { id: 12, cardNumber: 'C144', cardName: 'Strengthened Sub-Frame', type: 'Sub-Frame' };
const psycoInterface      = { id: 13, cardNumber: 'A013', cardName: 'Psyco Interface',         type: 'System'    };

// DeckCards (the main deck)
const allDeckCards = [
  { cardType: 'weapon',     cardId: 1,  cardNumber: 'A001', card: beamRifle       },
  { cardType: 'weapon',     cardId: 2,  cardNumber: 'A002', card: beamSword       },
  { cardType: 'weapon',     cardId: 3,  cardNumber: 'A003', card: beamFunnel      },
  { cardType: 'weapon',     cardId: 4,  cardNumber: 'A004', card: coilBit         },
  { cardType: 'sub_system', cardId: 10, cardNumber: 'A010', card: movementThrusters   },
  { cardType: 'sub_system', cardId: 11, cardNumber: 'A011', card: reinforcedFrame     },
  { cardType: 'sub_system', cardId: 12, cardNumber: 'C144', card: strengthenedSubFrame },
  { cardType: 'sub_system', cardId: 13, cardNumber: 'A013', card: psycoInterface      },
];

const emptySlot = { cardNumber: 'A145', slotIndex: 0, loadout: [] };

// ──────────────────────────────────────────────────────────────
// getEligibleCards — general rules
// ──────────────────────────────────────────────────────────────

describe('getEligibleCards — general rules (Support Fighter)', () => {
  it('excludes Frame sub-systems', () => {
    const { subSystems } = getEligibleCards(emptySlot, 'Support Fighter', allDeckCards);
    expect(subSystems.map(s => s.cardName)).not.toContain('Reinforced Frame');
  });

  it('includes non-Frame sub-systems', () => {
    const { subSystems } = getEligibleCards(emptySlot, 'Support Fighter', allDeckCards);
    expect(subSystems.map(s => s.cardName)).toContain('Movement Thrusters');
  });

  it('excludes Sub-Frame when slot already has one Sub-Frame assigned', () => {
    const slotWithSubFrame = {
      ...emptySlot,
      loadout: [{ cardType: 'sub_system', cardId: 12, quantity: 1, card: strengthenedSubFrame }],
    };
    const { subSystems } = getEligibleCards(slotWithSubFrame, 'Support Fighter', allDeckCards);
    expect(subSystems.map(s => s.cardName)).not.toContain('Strengthened Sub-Frame');
  });

  it('includes Sub-Frame when slot has no Sub-Frame yet', () => {
    const { subSystems } = getEligibleCards(emptySlot, 'Support Fighter', allDeckCards);
    expect(subSystems.map(s => s.cardName)).toContain('Strengthened Sub-Frame');
  });

  it('excludes sub-systems already assigned to this slot', () => {
    const slotWithThrusters = {
      ...emptySlot,
      loadout: [{ cardType: 'sub_system', cardId: 10, quantity: 1, card: movementThrusters }],
    };
    const { subSystems } = getEligibleCards(slotWithThrusters, 'Support Fighter', allDeckCards);
    expect(subSystems.map(s => s.cardName)).not.toContain('Movement Thrusters');
  });

  it('includes weapons without restriction', () => {
    const { weapons } = getEligibleCards(emptySlot, 'Support Fighter', allDeckCards);
    expect(weapons.map(w => w.cardName)).toContain('Beam Rifle');
    expect(weapons.map(w => w.cardName)).toContain('Beam Sword');
  });
});

// ──────────────────────────────────────────────────────────────
// getEligibleCards — Mount Support
// ──────────────────────────────────────────────────────────────

describe('getEligibleCards — Mount Support', () => {
  const mountSlot = { cardNumber: 'B137', slotIndex: 0, loadout: [] };

  it('excludes Melee weapons', () => {
    const { weapons } = getEligibleCards(mountSlot, 'Mount Support', allDeckCards);
    expect(weapons.map(w => w.cardName)).not.toContain('Beam Sword');
  });

  it('includes Ranged weapons', () => {
    const { weapons } = getEligibleCards(mountSlot, 'Mount Support', allDeckCards);
    expect(weapons.map(w => w.cardName)).toContain('Beam Rifle');
  });

  it('still applies general Frame exclusion', () => {
    const { subSystems } = getEligibleCards(mountSlot, 'Mount Support', allDeckCards);
    expect(subSystems.map(s => s.cardName)).not.toContain('Reinforced Frame');
  });
});

// ──────────────────────────────────────────────────────────────
// getEligibleCards — Gun Turret
// ──────────────────────────────────────────────────────────────

describe('getEligibleCards — Gun Turret', () => {
  const turretSlot = { cardNumber: 'B159', slotIndex: 0, loadout: [] };

  it('excludes all sub-systems', () => {
    const { subSystems } = getEligibleCards(turretSlot, 'Gun Turret', allDeckCards);
    expect(subSystems).toHaveLength(0);
  });

  it('excludes Funnel weapons', () => {
    const { weapons } = getEligibleCards(turretSlot, 'Gun Turret', allDeckCards);
    expect(weapons.map(w => w.cardName)).not.toContain('Beam Funnel');
  });

  it('excludes Bit weapons', () => {
    const { weapons } = getEligibleCards(turretSlot, 'Gun Turret', allDeckCards);
    expect(weapons.map(w => w.cardName)).not.toContain('Coil Bit');
  });

  it('excludes Melee weapons', () => {
    const { weapons } = getEligibleCards(turretSlot, 'Gun Turret', allDeckCards);
    expect(weapons.map(w => w.cardName)).not.toContain('Beam Sword');
  });

  it('includes non-Bit non-Funnel Ranged weapons', () => {
    const { weapons } = getEligibleCards(turretSlot, 'Gun Turret', allDeckCards);
    expect(weapons.map(w => w.cardName)).toContain('Beam Rifle');
  });
});

// ──────────────────────────────────────────────────────────────
// syncSupportUnitSlots
// ──────────────────────────────────────────────────────────────

describe('syncSupportUnitSlots', () => {
  const suDeckCard = (qty) => ({
    cardType: 'sub_system',
    cardNumber: 'A145',
    quantity: qty,
    card: { cardName: 'Support Fighter', type: 'Support Unit' },
  });

  it('creates one slot for a support unit with quantity 1', () => {
    const result = syncSupportUnitSlots([suDeckCard(1)], []);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ cardNumber: 'A145', slotIndex: 0, loadout: [] });
  });

  it('creates two slots for quantity 2', () => {
    const result = syncSupportUnitSlots([suDeckCard(2)], []);
    expect(result).toHaveLength(2);
    expect(result[0].slotIndex).toBe(0);
    expect(result[1].slotIndex).toBe(1);
  });

  it('preserves existing slot loadout when quantity unchanged', () => {
    const loadout = [{ cardType: 'weapon', cardId: 1, quantity: 1, card: beamRifle }];
    const existing = [{ cardNumber: 'A145', slotIndex: 0, loadout }];
    const result = syncSupportUnitSlots([suDeckCard(1)], existing);
    expect(result[0].loadout).toHaveLength(1);
  });

  it('drops trailing slots when quantity decreases from 2 to 1', () => {
    const existing = [
      { cardNumber: 'A145', slotIndex: 0, loadout: [] },
      { cardNumber: 'A145', slotIndex: 1, loadout: [{ cardType: 'weapon', cardId: 1, quantity: 1, card: beamRifle }] },
    ];
    const result = syncSupportUnitSlots([suDeckCard(1)], existing);
    expect(result).toHaveLength(1);
    expect(result[0].slotIndex).toBe(0);
  });

  it('removes all slots when support unit is removed from deck', () => {
    const existing = [{ cardNumber: 'A145', slotIndex: 0, loadout: [] }];
    const result = syncSupportUnitSlots([], existing);
    expect(result).toHaveLength(0);
  });
});

// ──────────────────────────────────────────────────────────────
// BP calculation helper (mirrors deck-builder.tsx logic)
// ──────────────────────────────────────────────────────────────

function calcLoadoutBP(slots) {
  return slots.reduce((total, slot) =>
    total + slot.loadout.reduce((s, lc) => {
      const cost = lc.card.buildPoint ?? lc.card.cost ?? 0;
      return s + cost * lc.quantity;
    }, 0), 0
  );
}

describe('loadout BP calculation', () => {
  it('sums weapon buildPoint costs across all slots', () => {
    const slots = [
      {
        cardNumber: 'A145', slotIndex: 0,
        loadout: [{ cardType: 'weapon', cardId: 1, quantity: 1, card: { buildPoint: 50 } }],
      },
      {
        cardNumber: 'A145', slotIndex: 1,
        loadout: [{ cardType: 'weapon', cardId: 1, quantity: 2, card: { buildPoint: 50 } }],
      },
    ];
    expect(calcLoadoutBP(slots)).toBe(150); // 50 + (50*2)
  });

  it('uses cost for sub-system cards (no buildPoint field)', () => {
    const slots = [{
      cardNumber: 'A145', slotIndex: 0,
      loadout: [{ cardType: 'sub_system', cardId: 10, quantity: 1, card: { cost: 12 } }],
    }];
    expect(calcLoadoutBP(slots)).toBe(12);
  });

  it('returns 0 for empty loadout', () => {
    expect(calcLoadoutBP([{ cardNumber: 'A145', slotIndex: 0, loadout: [] }])).toBe(0);
  });
});
