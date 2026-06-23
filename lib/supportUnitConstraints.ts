import { IWeapon, ISubSystem, SupportUnitSlotState, WeaponSystem } from '../interfaces/app.interface';

interface DeckCardLike {
  cardType: string;
  cardId: number;
  cardNumber: string;
  quantity?: number;
  card: any;
}

const SUPPORT_UNIT_CONSTRAINTS: Record<string, {
  noSubSystems?: boolean;
  rangedWeaponsOnly?: boolean;
  noBitsFunnels?: boolean;
  noMeleeWeapons?: boolean;
}> = {
  'Mount Support': { noMeleeWeapons: true },
  'Gun Turret':    { noSubSystems: true, rangedWeaponsOnly: true, noBitsFunnels: true },
};

const SUPPORT_UNIT_TYPES = new Set(['support unit', 'support unit core']);

export function getEligibleCards(
  slot: SupportUnitSlotState,
  supportUnitName: string,
  deckCards: DeckCardLike[],
  allSlots: SupportUnitSlotState[] = [],
): { weapons: IWeapon[]; subSystems: ISubSystem[] } {
  const constraints = SUPPORT_UNIT_CONSTRAINTS[supportUnitName] ?? {};

  // Count weapon assignments across ALL slots (weapons can stack in one slot up to deck qty)
  const weaponAssignedTotal = new Map<number, number>();
  for (const other of allSlots) {
    for (const lc of other.loadout) {
      if (lc.cardType === 'weapon') {
        weaponAssignedTotal.set(lc.cardId, (weaponAssignedTotal.get(lc.cardId) ?? 0) + 1);
      }
    }
  }

  // Count sub-system assignments to OTHER slots (sub-systems are unique per slot)
  const ssClaimedElsewhere = new Map<number, number>();
  for (const other of allSlots) {
    if (other.cardNumber === slot.cardNumber && other.slotIndex === slot.slotIndex) continue;
    for (const lc of other.loadout) {
      if (lc.cardType === 'sub_system') {
        ssClaimedElsewhere.set(lc.cardId, (ssClaimedElsewhere.get(lc.cardId) ?? 0) + 1);
      }
    }
  }

  const assignedSubSystemIds = new Set(
    slot.loadout
      .filter(lc => lc.cardType === 'sub_system')
      .map(lc => lc.cardId)
  );
  const hasSubFrame = slot.loadout.some(
    lc => lc.cardType === 'sub_system' && (lc.card as ISubSystem).type === 'Sub-Frame'
  );

  const weapons: IWeapon[] = deckCards
    .filter(dc => dc.cardType === 'weapon')
    .map(dc => dc as DeckCardLike)
    .filter(dc => {
      const w = dc.card as IWeapon;
      const id = (w as any).id;
      const qty = dc.quantity ?? 1;
      if ((weaponAssignedTotal.get(id) ?? 0) >= qty) return false; // all copies assigned
      if (constraints.noMeleeWeapons && w.type === 'Melee') return false;
      if (constraints.rangedWeaponsOnly && w.type !== 'Ranged') return false;
      if (constraints.noBitsFunnels &&
          (w.additionalType === 'Bit' || w.additionalType === 'Funnel')) return false;
      return true;
    })
    .map(dc => dc.card as IWeapon);

  const subSystems: ISubSystem[] = constraints.noSubSystems
    ? []
    : deckCards
        .filter(dc => dc.cardType === 'sub_system')
        .map(dc => dc as DeckCardLike)
        .filter(dc => {
          const ss = dc.card as ISubSystem;
          const id = (ss as any).id;
          if (assignedSubSystemIds.has(id)) return false; // already in this slot
          const qty = dc.quantity ?? 1;
          if ((ssClaimedElsewhere.get(id) ?? 0) >= qty) return false; // all copies claimed by other slots
          if (ss.type === 'Frame') return false;
          if (ss.type === 'Sub-Frame' && hasSubFrame) return false;
          if (SUPPORT_UNIT_TYPES.has((ss.type || '').toLowerCase())) return false;
          return true;
        })
        .map(dc => dc.card as ISubSystem);

  return { weapons, subSystems };
}

export function isSystemEligibleForSlot(
  system: WeaponSystem,
  supportUnitName: string,
  deckCards: DeckCardLike[],
): boolean {
  const constraints = SUPPORT_UNIT_CONSTRAINTS[supportUnitName] ?? {};
  const allIds = [system.primaryWeaponId, ...system.subWeaponIds];
  return allIds.every(id => {
    const dc = deckCards.find(dc => dc.cardType === 'weapon' && dc.cardId === id);
    if (!dc) return false;
    const w = dc.card as IWeapon;
    if (constraints.noMeleeWeapons && w.type === 'Melee') return false;
    if (constraints.rangedWeaponsOnly && w.type !== 'Ranged') return false;
    if (constraints.noBitsFunnels && (w.additionalType === 'Bit' || w.additionalType === 'Funnel')) return false;
    return true;
  });
}

export function syncSupportUnitSlots(
  deckCards: DeckCardLike[],
  currentSlots: SupportUnitSlotState[],
): SupportUnitSlotState[] {
  const supportUnitDeckCards = deckCards.filter(
    dc =>
      dc.cardType === 'sub_system' &&
      SUPPORT_UNIT_TYPES.has(((dc.card as any).type || '').toLowerCase())
  );

  const newSlots: SupportUnitSlotState[] = [];
  for (const dc of supportUnitDeckCards) {
    for (let i = 0; i < (dc.quantity ?? 1); i++) {
      const existing = currentSlots.find(
        s => s.cardNumber === dc.cardNumber && s.slotIndex === i
      );
      newSlots.push(existing ?? { cardNumber: dc.cardNumber, slotIndex: i, loadout: [] });
    }
  }
  return newSlots;
}
