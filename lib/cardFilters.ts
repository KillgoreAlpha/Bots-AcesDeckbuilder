export interface CardFilters {
  // Shared (shown at top for "all" mode; at bottom of each type section; hidden for skill)
  minCost: number | '';
  maxCost: number | '';
  // Weapon
  weaponAttribute: string | null;
  weaponType: string | null; // Ranged|Melee|Bit|Funnel|Shield|Ammo
  weaponMinRange: number | '';
  weaponMaxRange: number | '';
  weaponMinDurabilityDamage: number | '';
  weaponMaxDurabilityDamage: number | '';
  weaponMinDamage: number | '';
  weaponMaxDamage: number | '';
  weaponHasLimitedAmmo: boolean;
  weaponHasDurability: boolean;
  // SubSystem
  subSystemType: string | null; // includes 'Psycho' as a keyword pseudo-type
  subSystemArmorStack: number | null;
  subSystemUptime: string | null;
  subSystemMinDurability: number | '';
  subSystemMaxDurability: number | '';
  subSystemPhase: boolean;
  // Attack
  attackType: string | null; // Standard Attack | Special Attack | Special Attack Skill | Ace Special Attack
  attackRank: string | null; // S Rank | A Rank | B Rank | C Rank | D Rank
  attackAttribute: string | null; // Beam | Heat | Solid | Universal | Beam/Heat | etc.
  attackWeaponType: string | null; // Ranged | Melee | Universal
  attackMinDurabilityDamage: number | '';
  attackMaxDurabilityDamage: number | '';
  attackMinDamage: number | '';
  attackMaxDamage: number | '';
  attackPhase: string | null;
  // Skill
  skillRank: string | null;
  skillPhase: string | null;
  skillManeuver: boolean;
}

export const DEFAULT_CARD_FILTERS: CardFilters = {
  minCost: '',
  maxCost: '',
  weaponAttribute: null,
  weaponType: null,
  weaponMinRange: '',
  weaponMaxRange: '',
  weaponMinDurabilityDamage: '',
  weaponMaxDurabilityDamage: '',
  weaponMinDamage: '',
  weaponMaxDamage: '',
  weaponHasLimitedAmmo: false,
  weaponHasDurability: false,
  subSystemType: null,
  subSystemArmorStack: null,
  subSystemUptime: null,
  subSystemMinDurability: '',
  subSystemMaxDurability: '',
  subSystemPhase: false,
  attackType: null,
  attackRank: null,
  attackAttribute: null,
  attackWeaponType: null,
  attackMinDurabilityDamage: '',
  attackMaxDurabilityDamage: '',
  attackMinDamage: '',
  attackMaxDamage: '',
  attackPhase: null,
  skillRank: null,
  skillPhase: null,
  skillManeuver: false,
};

export function applyCardFilters(
  cards: any[],
  cardType: string,
  filters: CardFilters
): any[] {
  return cards.filter((cw) => {
    const c = cw.card;
    const ct = cw.cardType;

    // Cost
    const cost = ct === 'weapon' ? (c.buildPoint ?? 0) : (c.cost ?? 0);
    if (filters.minCost !== '' && cost < filters.minCost) return false;
    if (filters.maxCost !== '' && cost > filters.maxCost) return false;

    if (ct === 'weapon') {
      const attr = c.attribute ?? '';
      const wtype = c.type ?? '';
      const addlType = c.additionalType ?? '';

      if (filters.weaponAttribute) {
        if (filters.weaponAttribute === 'None') {
          if (attr !== '' && attr !== 'None') return false;
        } else {
          if (attr !== filters.weaponAttribute) return false;
        }
      }

      if (filters.weaponType) {
        switch (filters.weaponType) {
          case 'Ranged':
            if (wtype !== 'Ranged' || ['Bit', 'Funnel', 'Ammo'].includes(addlType)) return false;
            break;
          case 'Melee':
            if (wtype !== 'Melee' || addlType === 'Funnel') return false;
            break;
          case 'Bit':
            if (addlType !== 'Bit') return false;
            break;
          case 'Funnel':
            if (addlType !== 'Funnel') return false;
            break;
          case 'Shield':
            if (wtype !== 'Shield') return false;
            break;
          case 'Ammo':
            if (addlType !== 'Ammo') return false;
            break;
        }
      }

      const rangeVal = c.maxRange ?? null;
      if (filters.weaponMinRange !== '' && (rangeVal === null || rangeVal < filters.weaponMinRange)) return false;
      if (filters.weaponMaxRange !== '' && (rangeVal === null || rangeVal > filters.weaponMaxRange)) return false;

      const dmg = c.damage ?? null;
      if (filters.weaponMinDamage !== '' && (dmg === null || dmg < filters.weaponMinDamage)) return false;
      if (filters.weaponMaxDamage !== '' && (dmg === null || dmg > filters.weaponMaxDamage)) return false;

      const wdd = c.durabilityDamage ?? null;
      if (filters.weaponMinDurabilityDamage !== '' && (wdd === null || wdd < filters.weaponMinDurabilityDamage)) return false;
      if (filters.weaponMaxDurabilityDamage !== '' && (wdd === null || wdd > filters.weaponMaxDurabilityDamage)) return false;

      const ek = (c.effectKeyword ?? '').toLowerCase();
      if (filters.weaponHasLimitedAmmo && !ek.includes('limited ammunition')) return false;
      if (filters.weaponHasDurability && !(c.durability != null && c.durability > 0)) return false;
    }

    if (ct === 'sub_system') {
      const stype = c.type ?? '';
      const eff = (c.effect ?? '').toLowerCase();
      const req = (c.requirement ?? '').toLowerCase();

      if (filters.subSystemType) {
        if (filters.subSystemType === 'Armor Stack') {
          if (!/^Armor Stack \d+$/i.test(stype)) return false;
          if (filters.subSystemArmorStack !== null) {
            const n = parseInt(stype.match(/(\d+)$/)?.[1] ?? '0');
            if (n !== filters.subSystemArmorStack) return false;
          }
        } else if (filters.subSystemType === 'Psycho') {
          if (!eff.includes('psycho') && !req.includes('psycho')) return false;
        } else {
          if (stype !== filters.subSystemType) return false;
        }
      }
      if (filters.subSystemUptime && (c.uptime?.toString() ?? '') !== filters.subSystemUptime) return false;
      if (filters.subSystemMinDurability !== '' && (c.durability == null || c.durability < filters.subSystemMinDurability)) return false;
      if (filters.subSystemMaxDurability !== '' && (c.durability == null || c.durability > filters.subSystemMaxDurability)) return false;
      if (filters.subSystemPhase && !eff.includes('phase')) return false;
    }

    if (ct === 'attack') {
      if (filters.attackType && c.attackType !== filters.attackType) return false;
      if (filters.attackRank && c.rank !== filters.attackRank) return false;
      if (filters.attackWeaponType && c.type1 !== filters.attackWeaponType) return false;
      if (filters.attackAttribute && c.attribute !== filters.attackAttribute) return false;

      const add = c.durabilityDamage ?? null;
      if (filters.attackMinDurabilityDamage !== '' && (add === null || add < filters.attackMinDurabilityDamage)) return false;
      if (filters.attackMaxDurabilityDamage !== '' && (add === null || add > filters.attackMaxDurabilityDamage)) return false;

      const dmg = c.primaryDamage ?? null;
      if (filters.attackMinDamage !== '' && (dmg === null || dmg < filters.attackMinDamage)) return false;
      if (filters.attackMaxDamage !== '' && (dmg === null || dmg > filters.attackMaxDamage)) return false;

      if (filters.attackPhase && (c.timing ?? '') !== filters.attackPhase) return false;
    }

    if (ct === 'skill') {
      if (filters.skillRank && c.rank !== filters.skillRank) return false;
      if (filters.skillPhase && (c.timing ?? '') !== filters.skillPhase) return false;
      if (filters.skillManeuver && c.type !== 'Skill Maneuver') return false;
    }

    return true;
  });
}
