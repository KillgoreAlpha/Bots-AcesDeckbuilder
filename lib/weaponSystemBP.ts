// lib/weaponSystemBP.ts

export interface WeaponForBP {
  id: number;
  baseCost: number;
}

export interface SystemForBP {
  type: 'compound' | 'variable';
  primaryWeaponId: number;
  subWeaponIds: number[];
}

export function compoundSubWeaponCost(baseCost: number): number {
  return Math.ceil(baseCost / 2 / 5) * 5;
}

export function variableSubWeaponDiscount(weaponId: number, allWeapons: WeaponForBP[]): number {
  const weapon = allWeapons.find(w => w.id === weaponId);
  if (!weapon || weapon.baseCost < 40) return 0;
  const others = allWeapons.filter(w => w.id !== weaponId);
  const hasEligiblePartner = others.some(w => w.baseCost >= 25);
  if (!hasEligiblePartner) return 0;
  return Math.min(Math.floor(weapon.baseCost / 20) * 5, 20);
}

export function getSystemCardNumber(systemType: 'compound' | 'variable', durabilities: number[]): string {
  const maxDur = durabilities.length > 0 ? Math.max(...durabilities) : 0;
  const prefix = systemType === 'compound' ? 'X12' : 'X17';
  return `${prefix}-${Math.min(maxDur, 5)}`;
}

export function effectiveSystemBP(system: SystemForBP, weapons: WeaponForBP[]): number {
  if (system.type === 'compound') {
    const allIds = [system.primaryWeaponId, ...system.subWeaponIds];
    return allIds.reduce((total, weaponId) => {
      const weapon = weapons.find(w => w.id === weaponId);
      if (!weapon) return total;
      const cost = weaponId === system.primaryWeaponId
        ? weapon.baseCost
        : compoundSubWeaponCost(weapon.baseCost);
      return total + cost;
    }, 0);
  }
  // variable: all weapons get discount treatment (primaryWeaponId is first weapon, no special role)
  const allIds = [system.primaryWeaponId, ...system.subWeaponIds];
  const presentWeapons = allIds
    .map(id => weapons.find(w => w.id === id))
    .filter((w): w is WeaponForBP => w !== undefined);
  return presentWeapons.reduce((total, weapon) => {
    const discount = variableSubWeaponDiscount(weapon.id, presentWeapons);
    return total + (weapon.baseCost - discount);
  }, 0);
}
