/**
 * Client-side deck validation utilities
 * Mirrors server-side validation in lib/deckValidation.ts
 * Works with local component state instead of database queries
 */

import { ICardWithType } from '../interfaces/app.interface';
import { getSkillRanksForLevel, getPilotLevelCost, SkillRank, SkillRankAllocation } from './deckRules';

/**
 * Client-side deck card type (simpler than database IDeckCard)
 * Used in deck builder component state
 */
export interface IClientDeckCard extends ICardWithType {
  quantity: number;
  bpOverride?: number;
  systemCopyCount?: number; // how many copies of this card are in a weapon system (rest cost full BP)
}

/**
 * Canonical deck-builder card shape, shared across all deck-builder components
 * so a new field only needs to be added here once.
 */
export type DeckCard = IClientDeckCard & {
  cardId: number;
  cardNumber: string;
  systemId?: string;
  grantedQty?: number; // total auto-granted quantity; only set for ammo cards
};

export interface ClientValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  effectiveMaxBP: number;
  skillRanks: {
    used: SkillRankAllocation;
    available: SkillRankAllocation;
    remaining: SkillRankAllocation;
    isValid: boolean;
  };
}

/**
 * Get build point cost for a single card
 */
export function getCardBuildPoints(cardData: ICardWithType): number {
  const { cardType, card } = cardData;
  
  switch (cardType) {
    case 'weapon':
      return (card as any).buildPoint || 0;
    
    case 'sub_system':
      return (card as any).cost || 0;
    
    case 'attack':
      // Some attacks may have build point costs
      return (card as any).cost || 0;
    
    case 'skill':
      // Some skills may have build point costs
      return (card as any).cost || 0;
    
    case 'terrain':
      return 0;
    
    default:
      return 0;
  }
}

/**
 * Effective BP cost of a deck card: a system/ammo override if present,
 * otherwise the card's own base cost via getCardBuildPoints.
 */
export function getDeckCardCost(deckCard: DeckCard): number {
  return deckCard.bpOverride ?? getCardBuildPoints(deckCard);
}

/**
 * Calculate total build points from deck cards
 */
export function calculateTotalBuildPoints(
  deckCards: IClientDeckCard[],
  pilotLevel: number
): number {
  const pilotLevelCost = getPilotLevelCost(pilotLevel);
  
  const equipmentCost = deckCards.reduce((total, deckCard) => {
    if (deckCard.bpOverride !== undefined && deckCard.systemCopyCount !== undefined && deckCard.systemCopyCount < deckCard.quantity) {
      const baseCost = getCardBuildPoints(deckCard);
      return total + (deckCard.bpOverride * deckCard.systemCopyCount) + (baseCost * (deckCard.quantity - deckCard.systemCopyCount));
    }
    const cardBP = deckCard.bpOverride ?? getCardBuildPoints(deckCard);
    return total + (cardBP * deckCard.quantity);
  }, 0);
  
  return pilotLevelCost + equipmentCost;
}

/**
 * Count cards in Pilot Deck (Skills and Attacks only)
 */
export function countPilotDeckCards(deckCards: IClientDeckCard[]): number {
  return deckCards
    .filter(dc => dc.cardType === 'skill' || dc.cardType === 'attack')
    .reduce((sum, dc) => sum + dc.quantity, 0);
}

/**
 * Count cards in Weapons Deck (Weapons and Sub-Systems)
 */
export function countWeaponsDeckCards(deckCards: IClientDeckCard[]): number {
  return deckCards
    .filter(dc => dc.cardType === 'weapon' || dc.cardType === 'sub_system')
    .reduce((sum, dc) => sum + dc.quantity, 0);
}

/**
 * Count card copies by name
 */
export function countCardCopies(deckCards: IClientDeckCard[]): Map<string, {
  total: number;
  cardType: string;
  cardNumber: string;
}> {
  const copyCount = new Map<string, { total: number; cardType: string; cardNumber: string }>();
  
  for (const deckCard of deckCards) {
    const cardName = deckCard.card.cardName;
    const existing = copyCount.get(cardName) || {
      total: 0,
      cardType: deckCard.cardType,
      cardNumber: deckCard.card.cardNumber,
    };
    
    existing.total += deckCard.quantity;
    copyCount.set(cardName, existing);
  }
  
  return copyCount;
}

/**
 * Validate skill ranks usage
 */
export function validateSkillRanks(
  deckCards: IClientDeckCard[],
  pilotLevel: number
): {
  isValid: boolean;
  errors: string[];
  used: SkillRankAllocation;
  available: SkillRankAllocation;
  remaining: SkillRankAllocation;
} {
  const errors: string[] = [];
  const available = getSkillRanksForLevel(pilotLevel);
  const used: SkillRankAllocation = { S: 0, A: 0, B: 0, C: 0, D: 0 };
  
  // Count skill rank usage
  for (const deckCard of deckCards) {
    if (deckCard.cardType !== 'skill' && deckCard.cardType !== 'attack') continue;
    
    let rank: string | null = null;
    
    // DB stores ranks as "S Rank", "A Rank", etc. — extract just the letter
    const normalizeRank = (raw: string | null | undefined): string | null => {
      if (!raw) return null;
      const letter = raw.trim().charAt(0).toUpperCase();
      return ['S', 'A', 'B', 'C', 'D'].includes(letter) ? letter : null;
    };

    if (deckCard.cardType === 'skill') {
      rank = normalizeRank((deckCard.card as any).rank);
    } else if (deckCard.cardType === 'attack') {
      const attack = deckCard.card as any;
      // Weapon-granted Special Attacks are unlocked by weapon purchase — no Skill Rank cost
      if (attack.baseWeapon) continue;
      // Special Attack Skills and Ace Special Attacks cost Skill Ranks
      const attackType = attack.attackType?.toLowerCase() || '';
      if (attackType.includes('special') || attackType.includes('ace')) {
        rank = normalizeRank(attack.rank);
      }
    }
    
    if (rank && (rank === 'S' || rank === 'A' || rank === 'B' || rank === 'C' || rank === 'D')) {
      used[rank as SkillRank] += deckCard.quantity;
    }
  }
  
  // Validate with downgrade substitution
  const ranks: SkillRank[] = ['S', 'A', 'B', 'C', 'D'];
  let remainingRanks = { ...available };
  
  for (const rank of ranks) {
    let needed = used[rank];
    
    // Try to use exact rank first
    const exactAvailable = remainingRanks[rank];
    const exactUsed = Math.min(needed, exactAvailable);
    remainingRanks[rank] -= exactUsed;
    needed -= exactUsed;
    
    // If still need more, substitute from higher ranks — lowest valid first to preserve S/A
    if (needed > 0) {
      const higherRanks = ranks.slice(0, ranks.indexOf(rank)).reverse();
      for (const higherRank of higherRanks) {
        if (needed <= 0) break;
        const higherAvailable = remainingRanks[higherRank];
        const higherUsed = Math.min(needed, higherAvailable);
        remainingRanks[higherRank] -= higherUsed;
        needed -= higherUsed;
      }
    }
    
    // If still need more, we've exceeded available ranks
    if (needed > 0) {
      errors.push(
        `Skill Rank ${rank} exceeded: needs ${used[rank]}, have ${available[rank]} available`
      );
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    used,
    available,
    remaining: remainingRanks,
  };
}

/**
 * Count sub-systems by type
 */
export function countSubSystemsByType(deckCards: IClientDeckCard[]): {
  overdrive: number;
  frame: number;
  subFrame: number;
  supportUnit: number;
  gunTurret: number;
  hazard: number;
  regular: Map<string, number>;
  variableWeapons: string[];
  compoundWeapons: string[];
} {
  const counts = {
    overdrive: 0,
    frame: 0,
    subFrame: 0,
    supportUnit: 0,
    gunTurret: 0,
    hazard: 0,
    regular: new Map<string, number>(),
    variableWeapons: [] as string[],
    compoundWeapons: [] as string[],
  };
  
  // Count sub-systems
  const subSystems = deckCards.filter(dc => dc.cardType === 'sub_system');
  for (const deckCard of subSystems) {
    const type = (deckCard.card as any).type?.toLowerCase() || '';
    const name = deckCard.card.cardName;
    
    if (type.includes('overdrive')) {
      counts.overdrive += deckCard.quantity;
    } else if (type.includes('frame') && !type.includes('sub')) {
      counts.frame += deckCard.quantity;
    } else if (type.includes('sub-frame') || type.includes('subframe')) {
      counts.subFrame += deckCard.quantity;
    } else if (type.includes('support unit')) {
      counts.supportUnit += deckCard.quantity;
      if (name === 'Gun Turret') {
        counts.gunTurret += deckCard.quantity;
      }
    } else if (type.includes('hazard')) {
      counts.hazard += deckCard.quantity;
    } else {
      const current = counts.regular.get(name) || 0;
      counts.regular.set(name, current + deckCard.quantity);
    }
  }
  
  // Check for Variable and Compound Weapons
  const weapons = deckCards.filter(dc => dc.cardType === 'weapon');
  for (const weaponCard of weapons) {
    const type = (weaponCard.card as any).type?.toLowerCase() || '';
    const additionalType = (weaponCard.card as any).additionalType?.toLowerCase() || '';
    const name = weaponCard.card.cardName;
    
    if (type.includes('variable') || additionalType.includes('variable')) {
      counts.variableWeapons.push(name);
    }
    if (type.includes('compound') || additionalType.includes('compound')) {
      counts.compoundWeapons.push(name);
    }
  }
  
  return counts;
}

/**
 * Validate armor stack requirements
 */
export function validateArmorStacks(deckCards: IClientDeckCard[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const armorStacks = new Set<number>();
  
  const subSystems = deckCards.filter(dc => dc.cardType === 'sub_system');
  for (const deckCard of subSystems) {
    const type = (deckCard.card as any).type || '';
    const armorStackMatch = type.match(/Armor Stack (\d+)/i);
    if (armorStackMatch) {
      const stackLevel = parseInt(armorStackMatch[1]);
      armorStacks.add(stackLevel);
    }
  }
  
  // Validate that each armor stack has its prerequisites
  for (const stackLevel of Array.from(armorStacks).sort((a, b) => a - b)) {
    if (stackLevel > 1) {
      const requiredStack = stackLevel - 1;
      if (!armorStacks.has(requiredStack)) {
        errors.push(
          `Armor Stack ${stackLevel} requires Armor Stack ${requiredStack}`
        );
      }
    }
  }
  
  return { isValid: errors.length === 0, errors };
}

/**
 * Validate Psyco equipment requirements
 */
export function validatePsycoRequirements(deckCards: IClientDeckCard[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  const hasPsycoInterface = deckCards.some(dc =>
    dc.cardType === 'sub_system' && dc.card.cardName === 'Psyco Interface'
  );

  const psycoCards: string[] = [];

  for (const deckCard of deckCards) {
    // Sub-systems are covered by validateSubSystemRequirements
    if (deckCard.cardType === 'sub_system') continue;

    // Bits/funnel weapons are covered by validateBitsAndFunnelRequirements
    if (deckCard.cardType === 'weapon') {
      const additionalType = (deckCard.card as any).additionalType?.toLowerCase() || '';
      if (additionalType.includes('bit') || additionalType.includes('funnel')) continue;
    }

    const modifier = (deckCard.card as any).modifier?.toLowerCase() || '';
    const cardName = deckCard.card.cardName;

    if (modifier === 'psyco' && cardName !== 'Psyco Interface' && !hasPsycoInterface) {
      psycoCards.push(cardName);
    }
  }

  if (psycoCards.length > 0) {
    errors.push(
      `Psyco equipment requires Psyco Interface Sub-System: ${psycoCards.join(', ')}`
    );
  }

  return { isValid: errors.length === 0, errors };
}

/**
 * Validate Bits and Funnel weapon requirements
 */
export function validateBitsAndFunnelRequirements(deckCards: IClientDeckCard[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  // Check if Psyco Interface or Drone Manager is in the deck
  const hasPsycoInterface = deckCards.some(dc => {
    return dc.cardType === 'sub_system' && dc.card.cardName === 'Psyco Interface';
  });
  
  const hasDroneManager = deckCards.some(dc => {
    return dc.cardType === 'sub_system' && dc.card.cardName === 'Drone Manager';
  });
  
  const hasRequiredSubSystem = hasPsycoInterface || hasDroneManager;
  
  // Find all Bits and Funnel weapons
  const bitsAndFunnelCards: string[] = [];
  
  const weapons = deckCards.filter(dc => dc.cardType === 'weapon');
  for (const weaponCard of weapons) {
    const weaponType = (weaponCard.card as any).type?.toLowerCase() || '';
    const additionalType = (weaponCard.card as any).additionalType?.toLowerCase() || '';
    const cardName = weaponCard.card.cardName;
    
    // Note: additionalType stores the singular 'Bit', not 'Bits' — matching on
    // the plural here would never match a real Bit-type weapon.
    const isBitsOrFunnel =
      weaponType.includes('bits') ||
      weaponType.includes('funnel') ||
      additionalType.includes('bit') ||
      additionalType.includes('funnel') ||
      cardName.toLowerCase().includes('bits') ||
      cardName.toLowerCase().includes('funnel');

    if (isBitsOrFunnel && !hasRequiredSubSystem) {
      bitsAndFunnelCards.push(cardName);
    }
  }
  
  if (bitsAndFunnelCards.length > 0) {
    errors.push(
      `Bits and Funnel equipment requires Psyco Interface or Drone Manager Sub-System: ${bitsAndFunnelCards.join(', ')}`
    );
  }
  
  return { isValid: errors.length === 0, errors };
}

/**
 * Validate Sub-System requirements (e.g. Rocket Booter requires Movement Thrusters)
 */
export function validateSubSystemRequirements(deckCards: IClientDeckCard[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  const allCardNames = new Set(deckCards.map(dc => dc.card.cardName));

  for (const deckCard of deckCards) {
    if (deckCard.cardType !== 'sub_system') continue;
    const requirement = (deckCard.card as any).requirement as string | null | undefined;
    if (!requirement) continue;

    // Armor stack prerequisites are handled by validateArmorStacks
    if (/^Armor Stack \d+$/i.test(requirement)) continue;
    // Stat requirements (Movement N) are not card names
    if (/^Movement \d+$/i.test(requirement)) continue;

    if (!allCardNames.has(requirement)) {
      errors.push(`"${deckCard.card.cardName}" requires "${requirement}"`);
    }
  }

  return { isValid: errors.length === 0, errors };
}

/**
 * Validate Ammo weapon requirements
 */
export function validateAmmoRequirements(deckCards: IClientDeckCard[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Build a map of base weapons in the deck
  const baseWeaponsInDeck = new Set<string>();
  const ammoCards: Array<{ name: string; baseWeapon: string }> = [];

  const weapons = deckCards.filter(dc => dc.cardType === 'weapon');
  for (const weaponCard of weapons) {
    const additionalType = (weaponCard.card as any).additionalType?.toLowerCase() || '';
    const weaponName = weaponCard.card.cardName;
    const baseWeapon = (weaponCard.card as any).baseWeapon;

    if (additionalType.includes('ammo') && baseWeapon) {
      ammoCards.push({ name: weaponName, baseWeapon });
    } else {
      baseWeaponsInDeck.add(weaponName);
    }
  }

  // Sub-systems that grantAmmo satisfy the ammo requirement without needing the base weapon
  const ammoGrantedBySubSystems = new Set<string>();
  for (const dc of deckCards.filter(dc => dc.cardType === 'sub_system')) {
    const granted = (dc.card as any).grantAmmo as string | undefined;
    if (granted) ammoGrantedBySubSystems.add(granted);
  }

  // Check if each Ammo card has its base weapon OR a granting sub-system in the deck
  for (const ammo of ammoCards) {
    if (!baseWeaponsInDeck.has(ammo.baseWeapon) && !ammoGrantedBySubSystems.has(ammo.name)) {
      errors.push(`${ammo.name} requires ${ammo.baseWeapon} to be in the deck`);
    }
  }
  
  return { isValid: errors.length === 0, errors };
}

/**
 * Validate Frame and Sub-Frame rules
 */
export function validateFrameSubFrameRules(deckCards: IClientDeckCard[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  let hasFrame = false;
  let subFrameCount = 0;
  let supportUnitCount = 0;
  let gunTurretCount = 0;

  const subSystems = deckCards.filter(dc => dc.cardType === 'sub_system');
  for (const deckCard of subSystems) {
    const type = (deckCard.card as any).type?.toLowerCase() || '';

    if (type.includes('frame') && !type.includes('sub')) {
      hasFrame = true;
    } else if (type.includes('sub-frame') || type.includes('subframe')) {
      subFrameCount += deckCard.quantity;
    } else if (type.includes('support unit')) {
      supportUnitCount += deckCard.quantity;
      if (deckCard.card.cardName === 'Gun Turret') {
        gunTurretCount += deckCard.quantity;
      }
    }
  }

  const qualifyingSupportUnits = supportUnitCount - gunTurretCount;

  if (hasFrame && subFrameCount > 0) {
    errors.push("Bots with Frame Sub-Systems cannot take Sub-Frame Sub-Systems");
  }

  if (subFrameCount > 0 && qualifyingSupportUnits === 0) {
    errors.push("Sub-Frame Sub-Systems can only be taken by Support Units");
  }

  if (subFrameCount > qualifyingSupportUnits && qualifyingSupportUnits > 0) {
    errors.push(
      `Too many Sub-Frame Sub-Systems: have ${subFrameCount}, but only ${qualifyingSupportUnits} qualifying Support Unit(s)`
    );
  }

  return { isValid: errors.length === 0, errors };
}

/**
 * Comprehensive client-side deck validation
 */
export function validateDeckClient(
  deckCards: IClientDeckCard[],
  pilotLevel: number,
  selectedTerrainId: number | null,
  maxBuildPoints: number = 750
): ClientValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const miniFrameCount = deckCards
    .filter(dc => dc.cardType === 'sub_system' && (dc.card as any).cardName === 'Mini Frame')
    .reduce((sum, dc) => sum + dc.quantity, 0);
  const effectiveMaxBP = maxBuildPoints + (miniFrameCount * 100);

  // Calculate build points
  const totalBuildPoints = calculateTotalBuildPoints(deckCards, pilotLevel);
  
  // Count cards
  const pilotDeckCount = countPilotDeckCards(deckCards);
  const weaponsDeckCount = countWeaponsDeckCards(deckCards);
  
  // Count card copies
  const cardCopies = countCardCopies(deckCards);
  
  // Validate build points
  if (totalBuildPoints > effectiveMaxBP) {
    errors.push(
      `Deck exceeds build point limit: ${totalBuildPoints}/${effectiveMaxBP} BP`
    );
  }
  
  // Validate Pilot Deck size - EXACTLY 60 cards required
  if (pilotDeckCount !== 60) {
    errors.push(`Pilot Deck must have exactly 60 cards (currently ${pilotDeckCount}/60)`);
  }
  
  // Validate terrain requirement
  if (!selectedTerrainId) {
    errors.push('Deck must include exactly 1 terrain card');
  }
  
  // Validate card copy limits
  for (const [cardName, copies] of Array.from(cardCopies.entries())) {
    const { cardType, total } = copies;
    
    // Skills and Ace Special Attacks: 3-copy limit
    if (cardType === 'skill') {
      if (total > 3) {
        errors.push(`Too many copies of ${cardName}: ${total}/3 maximum`);
      }
    }
    
    // Standard Attacks: unlimited copies allowed
  }

  // Validate Special Attack copy limits (weapon-granted attacks: capped by weapon count)
  for (const deckCard of deckCards) {
    if (deckCard.cardType !== 'attack') continue;
    const attack = deckCard.card as any;
    if (!attack.baseWeapon) continue;

    const weaponCount = deckCards
      .filter(dc => dc.cardType === 'weapon' && (dc.card as any).cardName === attack.baseWeapon)
      .reduce((sum, dc) => sum + dc.quantity, 0);

    if (deckCard.quantity > weaponCount) {
      if (weaponCount === 0) {
        errors.push(`${attack.cardName} requires ${attack.baseWeapon} in your Weapons Deck`);
      } else {
        errors.push(`Too many ${attack.cardName}: ${deckCard.quantity} copies but only ${weaponCount} ${attack.baseWeapon} in deck`);
      }
    }
  }

  // Special attacks, special attack skills, and ace special attacks: 3-copy limit
  for (const deckCard of deckCards) {
    if (deckCard.cardType !== 'attack') continue;
    const attack = deckCard.card as any;
    const attackType = (attack.attackType || '').toLowerCase();

    if (!(attackType.includes('special') || attackType.includes('ace'))) continue;

    // Rank-based (Special Attack Skill / Ace Special Attack, no baseWeapon): strict 3-copy limit
    // Weapon-granted attacks are already capped by weapon count; no separate copy ceiling applies
    if (!attack.baseWeapon && deckCard.quantity > 3) {
      errors.push(`Too many copies of ${attack.cardName}: ${deckCard.quantity}/3 maximum`);
    }
  }

  // Validate Sub-System limits
  const subSystemCounts = countSubSystemsByType(deckCards);
  
  if (subSystemCounts.overdrive > 1) {
    errors.push(`Cannot have more than 1 Overdrive Sub-System (found ${subSystemCounts.overdrive})`);
  }
  
  if (subSystemCounts.frame > 1) {
    errors.push(`Cannot have more than 1 Frame Sub-System (found ${subSystemCounts.frame})`);
  }
  
  // Regular sub-systems: base cap is 1, raised by qualifying support units (not Gun Turret)
  const qualifyingSupportUnits = subSystemCounts.supportUnit - subSystemCounts.gunTurret;
  const subsystemCopyCap = 1 + qualifyingSupportUnits;
  for (const [name, count] of Array.from(subSystemCounts.regular.entries())) {
    if (count > subsystemCopyCap) {
      const copyWord = subsystemCopyCap === 1 ? 'copy' : 'copies';
      errors.push(`Cannot have more than ${subsystemCopyCap} ${copyWord} of Sub-System: ${name} (found ${count})`);
    }
  }
  
  // Validate Armor Stacks
  const armorStackValidation = validateArmorStacks(deckCards);
  if (!armorStackValidation.isValid) {
    errors.push(...armorStackValidation.errors);
  }
  
  // Validate Psyco equipment
  const psycoValidation = validatePsycoRequirements(deckCards);
  if (!psycoValidation.isValid) {
    errors.push(...psycoValidation.errors);
  }

  // Validate Sub-System requirements (Movement Thrusters, Psyco Interface, etc.)
  const subSystemReqValidation = validateSubSystemRequirements(deckCards);
  if (!subSystemReqValidation.isValid) {
    errors.push(...subSystemReqValidation.errors);
  }

  // Validate Bits and Funnel weapons
  const bitsAndFunnelValidation = validateBitsAndFunnelRequirements(deckCards);
  if (!bitsAndFunnelValidation.isValid) {
    errors.push(...bitsAndFunnelValidation.errors);
  }
  
  // Validate Ammo weapons
  const ammoValidation = validateAmmoRequirements(deckCards);
  if (!ammoValidation.isValid) {
    errors.push(...ammoValidation.errors);
  }
  
  // Validate Frame/Sub-Frame rules
  const frameSubFrameValidation = validateFrameSubFrameRules(deckCards);
  if (!frameSubFrameValidation.isValid) {
    errors.push(...frameSubFrameValidation.errors);
  }
  
  // Validate Skill Ranks
  const skillRankValidation = validateSkillRanks(deckCards, pilotLevel);
  if (!skillRankValidation.isValid) {
    errors.push(...skillRankValidation.errors);
  }
  
  // Warnings
  const buildPointsRemaining = effectiveMaxBP - totalBuildPoints;
  if (buildPointsRemaining > 100 && pilotDeckCount > 0) {
    warnings.push(`${buildPointsRemaining} build points remaining`);
  }
  
  if (pilotDeckCount < 60 && pilotDeckCount > 0) {
    warnings.push(`Pilot Deck incomplete: ${60 - pilotDeckCount} cards needed`);
  }
  
  if (subSystemCounts.variableWeapons.length > 0) {
    warnings.push(
      `Variable Weapons detected: ${subSystemCounts.variableWeapons.join(', ')}. Ensure Sub-Weapons have proper BP discounts.`
    );
  }
  
  if (subSystemCounts.compoundWeapons.length > 0) {
    warnings.push(
      `Compound Weapons detected: ${subSystemCounts.compoundWeapons.join(', ')}. Sub-Weapons should be at half cost.`
    );
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    effectiveMaxBP,
    skillRanks: {
      used: skillRankValidation.used,
      available: skillRankValidation.available,
      remaining: skillRankValidation.remaining,
      isValid: skillRankValidation.isValid,
    },
  };
}
