import prisma from "./prisma";
import { getCardFromDeckCard } from "./cards";
import {
  DeckBuildingRules,
  DeckValidationResult,
  CardCopyCount,
  getMaxBuildPoints,
  getDeckRulesForFormat,
  getSkillRanksForLevel,
  getPilotLevelCost,
  SkillRank,
  SkillRankAllocation,
  PILOT_DECK_SIZE,
} from "./deckRules";

/**
 * Calculate the build point cost of a single card
 *
 * Build Points are spent on:
 * - Weapons: buildPoint field
 * - Sub-Systems: cost field
 * - Pilot Levels: 30 BP per level (handled separately)
 *
 * Build Points are NOT spent on:
 * - Skills: use Skill Ranks
 * - Attacks: Standard attacks are free; Special Attacks use Skill Ranks
 * - Terrain: 0 BP (free)
 */
export function getCardBuildPoints(card: any, cardType: string): number {
  switch (cardType) {
    case 'weapon':
      return card.buildPoint || 0;

    case 'sub_system':
      return card.cost || 0;

    case 'attack':
      // Some attacks may have build point costs, others are free or use Skill Ranks
      return card.cost || 0;

    case 'skill':
      // Some skills may have build point costs, others use only Skill Ranks
      return card.cost || 0;

    case 'terrain':
      // Terrain cards have NO build point cost
      return 0;

    default:
      return 0;
  }
}

/**
 * Calculate total build points for a deck (weapons + sub-systems only)
 * Does NOT include Pilot Level cost (that's tracked separately in deck.pilotRank)
 */
export async function calculateDeckBuildPoints(deckId: string): Promise<number> {
  const deckCards = await prisma.deckCard.findMany({
    where: {
      deckId: deckId,
      isSideboard: false,
    },
    include: {
      weapon: true,
      attack: true,
      subSystem: true,
      skill: true,
      terrain: true,
    },
  });

  let totalBuildPoints = 0;

  for (const deckCard of deckCards) {
    const cardData = getCardFromDeckCard(deckCard);
    if (cardData) {
      const cardBuildPoints = getCardBuildPoints(cardData.card, cardData.cardType);
      totalBuildPoints += cardBuildPoints * deckCard.quantity;
    }
  }

  return totalBuildPoints;
}

/**
 * Count cards in the Pilot Deck (Skills, Attacks only)
 * Excludes Weapons, Sub-Systems, and Terrain
 */
export async function countPilotDeckCards(deckId: string): Promise<number> {
  const result = await prisma.deckCard.aggregate({
    where: {
      deckId: deckId,
      isSideboard: false,
      cardType: {
        in: ['skill', 'attack'],
      },
    },
    _sum: {
      quantity: true,
    },
  });

  return result._sum.quantity || 0;
}

/**
 * Count cards in deck (main deck and sideboard separately)
 */
export async function countDeckCards(deckId: string) {
  const mainDeckCount = await prisma.deckCard.aggregate({
    where: {
      deckId: deckId,
      isSideboard: false,
    },
    _sum: {
      quantity: true,
    },
  });

  const sideboardCount = await prisma.deckCard.aggregate({
    where: {
      deckId: deckId,
      isSideboard: true,
    },
    _sum: {
      quantity: true,
    },
  });

  const main = mainDeckCount._sum.quantity || 0;
  const sideboard = sideboardCount._sum.quantity || 0;

  return {
    main,
    sideboard,
    total: main + sideboard,
  };
}

/**
 * Count copies of each card in the deck by card name
 * Groups by card name rather than card number for copy limits
 */
export async function countCardCopies(deckId: string): Promise<CardCopyCount> {
  const deckCards = await prisma.deckCard.findMany({
    where: {
      deckId: deckId,
    },
    include: {
      weapon: true,
      attack: true,
      subSystem: true,
      skill: true,
      terrain: true,
    },
  });

  const copyCount: CardCopyCount = {};

  for (const deckCard of deckCards) {
    const cardData = getCardFromDeckCard(deckCard);
    if (!cardData) continue;

    // Use card name for grouping (same name = same card for copy limits)
    const cardName = cardData.card.cardName;

    if (!copyCount[cardName]) {
      copyCount[cardName] = {
        mainDeck: 0,
        sideboard: 0,
        total: 0,
        cardType: deckCard.cardType,
        cardNumber: deckCard.cardNumber,
      };
    }

    if (deckCard.isSideboard) {
      copyCount[cardName].sideboard += deckCard.quantity;
    } else {
      copyCount[cardName].mainDeck += deckCard.quantity;
    }
    copyCount[cardName].total += deckCard.quantity;
  }

  return copyCount;
}

/**
 * Validate Skill Ranks for a deck
 * Checks if the deck exceeds available Skill Ranks based on Pilot Level
 */
export async function validateSkillRanks(
  deckId: string,
  pilotLevel: number
): Promise<{
  isValid: boolean;
  errors: string[];
  used: SkillRankAllocation;
  available: SkillRankAllocation;
}> {
  const errors: string[] = [];
  const available = getSkillRanksForLevel(pilotLevel);
  const used: SkillRankAllocation = { S: 0, A: 0, B: 0, C: 0, D: 0 };

  // Get all Skills and Attacks (Special Attacks) in Pilot Deck
  const deckCards = await prisma.deckCard.findMany({
    where: {
      deckId: deckId,
      isSideboard: false,
      cardType: {
        in: ['skill', 'attack'],
      },
    },
    include: {
      skill: true,
      attack: true,
    },
  });

  // Count Skill Rank usage
  for (const deckCard of deckCards) {
    let rank: string | null = null;

    if (deckCard.cardType === 'skill' && deckCard.skill) {
      rank = deckCard.skill.rank;
    } else if (deckCard.cardType === 'attack' && deckCard.attack) {
      // Only count Special Attacks and Ace Special Attacks (not Standard Attacks)
      const attackType = deckCard.attack.attackType?.toLowerCase() || '';
      if (attackType.includes('special') || attackType.includes('ace')) {
        rank = deckCard.attack.rank;
      }
    }

    if (rank && (rank === 'S' || rank === 'A' || rank === 'B' || rank === 'C' || rank === 'D')) {
      used[rank as SkillRank] += deckCard.quantity;
    }
  }

  // Validate Skill Ranks with downgrade substitution
  // Higher ranks can be used for lower rank requirements
  const ranks: SkillRank[] = ['S', 'A', 'B', 'C', 'D'];
  let remainingRanks = { ...available };

  for (const rank of ranks) {
    let needed = used[rank];

    // Try to use exact rank first
    const exactAvailable = remainingRanks[rank];
    const exactUsed = Math.min(needed, exactAvailable);
    remainingRanks[rank] -= exactUsed;
    needed -= exactUsed;

    // If still need more, try to substitute from higher ranks
    if (needed > 0) {
      const higherRanks = ranks.slice(0, ranks.indexOf(rank));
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
  };
}

/**
 * Count Sub-Systems by type for validation
 */
async function countSubSystemsByType(deckId: string): Promise<{
  overdrive: number;
  frame: number;
  subFrame: number;
  supportUnit: number;
  gunTurret: number;
  miniFrame: number;
  hazard: number;
  regular: Map<string, number>; // Regular sub-systems by name (1 copy each)
  variableWeapons: string[]; // Variable Weapons in deck
  compoundWeapons: string[]; // Compound Weapons in deck
}> {
  const counts = {
    overdrive: 0,
    frame: 0,
    subFrame: 0,
    supportUnit: 0,
    gunTurret: 0,
    miniFrame: 0,
    hazard: 0,
    regular: new Map<string, number>(),
    variableWeapons: [] as string[],
    compoundWeapons: [] as string[],
  };

  const deckCards = await prisma.deckCard.findMany({
    where: {
      deckId: deckId,
      isSideboard: false,
      cardType: 'sub_system',
    },
    include: {
      subSystem: true,
    },
  });

  for (const deckCard of deckCards) {
    if (!deckCard.subSystem) continue;

    const type = deckCard.subSystem.type?.toLowerCase() || '';
    const name = deckCard.subSystem.cardName;

    if (type.includes('overdrive')) {
      counts.overdrive += deckCard.quantity;
    } else if (type.includes('frame') && !type.includes('sub')) {
      counts.frame += deckCard.quantity;
      if (name === 'Mini Frame') counts.miniFrame += deckCard.quantity;
    } else if (type.includes('sub-frame') || type.includes('subframe')) {
      counts.subFrame += deckCard.quantity;
    } else if (type.includes('support unit')) {
      counts.supportUnit += deckCard.quantity;
      if (name === 'Gun Turret') counts.gunTurret += deckCard.quantity;
    } else if (type.includes('hazard')) {
      counts.hazard += deckCard.quantity;
    } else {
      // Regular sub-system
      const current = counts.regular.get(name) || 0;
      counts.regular.set(name, current + deckCard.quantity);
    }
  }

  // Check for Variable and Compound Weapons
  const weaponCards = await prisma.deckCard.findMany({
    where: {
      deckId: deckId,
      isSideboard: false,
      cardType: 'weapon',
    },
    include: {
      weapon: true,
    },
  });

  for (const weaponCard of weaponCards) {
    if (!weaponCard.weapon) continue;

    const type = weaponCard.weapon.type?.toLowerCase() || '';
    const additionalType = weaponCard.weapon.additionalType?.toLowerCase() || '';
    const name = weaponCard.weapon.cardName;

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
 * Armor Stack 2 requires Armor Stack 1, Stack 3 requires Stack 2, etc.
 */
async function validateArmorStacks(deckId: string): Promise<{
  isValid: boolean;
  errors: string[];
}> {
  const errors: string[] = [];

  // Get all Sub-Systems in the deck
  const deckCards = await prisma.deckCard.findMany({
    where: {
      deckId: deckId,
      isSideboard: false,
      cardType: 'sub_system',
    },
    include: {
      subSystem: true,
    },
  });

  // Track which armor stacks are present
  const armorStacks = new Set<number>();

  for (const deckCard of deckCards) {
    if (!deckCard.subSystem) continue;

    const type = deckCard.subSystem.type || '';

    // Check if this is an armor stack card
    const armorStackMatch = type.match(/Armor Stack (\d+)/i);
    if (armorStackMatch) {
      const stackLevel = parseInt(armorStackMatch[1]);
      armorStacks.add(stackLevel);
    }
  }

  // Validate that each armor stack has its prerequisites
  for (const stackLevel of Array.from(armorStacks).sort((a, b) => a - b)) {
    if (stackLevel > 1) {
      // Check if the previous stack level exists
      const requiredStack = stackLevel - 1;
      if (!armorStacks.has(requiredStack)) {
        errors.push(
          `Armor Stack ${stackLevel} requires Armor Stack ${requiredStack}`
        );
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate Psyco equipment requirements
 * All Psyco equipment requires the Psyco Interface Sub-System
 */
async function validatePsycoRequirements(deckId: string): Promise<{
  isValid: boolean;
  errors: string[];
}> {
  const errors: string[] = [];

  // Get all cards in the deck
  const deckCards = await prisma.deckCard.findMany({
    where: {
      deckId: deckId,
      isSideboard: false,
    },
    include: {
      weapon: true,
      subSystem: true,
      attack: true,
      skill: true,
    },
  });

  // Check if Psyco Interface is in the deck
  const hasPsycoInterface = deckCards.some((dc) => {
    if (dc.cardType === 'sub_system' && dc.subSystem) {
      return dc.subSystem.cardName === 'Psyco Interface';
    }
    return false;
  });

  // Find all Psyco cards
  const psycoCards: string[] = [];

  for (const deckCard of deckCards) {
    let isPsyco = false;
    let cardName = '';

    if (deckCard.cardType === 'weapon' && deckCard.weapon) {
      // Skip bits/funnel weapons — covered by validateBitsAndFunnelRequirements
      const additionalType = deckCard.weapon.additionalType?.toLowerCase() || '';
      if (additionalType.includes('bit') || additionalType.includes('funnel')) continue;
      isPsyco = deckCard.weapon.modifier?.toLowerCase() === 'psyco';
      cardName = deckCard.weapon.cardName;
    } else if (deckCard.cardType === 'sub_system') {
      // Sub-systems covered by validateSubSystemRequirements — skip entirely
      continue;
    } else if (deckCard.cardType === 'attack' && deckCard.attack) {
      isPsyco = deckCard.attack.modifier?.toLowerCase() === 'psyco';
      cardName = deckCard.attack.cardName;
    } else if (deckCard.cardType === 'skill' && deckCard.skill) {
      const modifier = (deckCard.skill as any).modifier;
      isPsyco = modifier?.toLowerCase() === 'psyco';
      cardName = deckCard.skill.cardName;
    }

    if (isPsyco && !hasPsycoInterface) {
      psycoCards.push(cardName);
    }
  }

  // Report error if Psyco cards exist without Psyco Interface
  if (psycoCards.length > 0) {
    errors.push(
      `Psyco equipment requires Psyco Interface Sub-System: ${psycoCards.join(', ')}`
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate Sub-System requirements (e.g. Rocket Booter requires Movement Thrusters)
 */
export async function validateSubSystemRequirements(deckId: string): Promise<{
  isValid: boolean;
  errors: string[];
}> {
  const errors: string[] = [];

  const deckCards = await prisma.deckCard.findMany({
    where: { deckId, isSideboard: false },
    include: { subSystem: true, weapon: true },
  });

  // Build set of all card names in the deck (sub-systems + weapons can satisfy requirements)
  const allCardNames = new Set<string>();
  for (const dc of deckCards) {
    if (dc.subSystem) allCardNames.add(dc.subSystem.cardName);
    if (dc.weapon) allCardNames.add(dc.weapon.cardName);
  }

  for (const deckCard of deckCards) {
    if (deckCard.cardType !== 'sub_system' || !deckCard.subSystem) continue;
    const requirement = deckCard.subSystem.requirement;
    if (!requirement) continue;

    if (/^Armor Stack \d+$/i.test(requirement)) continue;
    if (/^Movement \d+$/i.test(requirement)) continue;

    if (!allCardNames.has(requirement)) {
      errors.push(`"${deckCard.subSystem.cardName}" requires "${requirement}"`);
    }
  }

  return { isValid: errors.length === 0, errors };
}

/**
 * Validate Bits and Funnel weapon requirements
 * All Bits and Funnel weapons require either Psyco Interface OR Drone Manager Sub-System
 */
async function validateBitsAndFunnelRequirements(deckId: string): Promise<{
  isValid: boolean;
  errors: string[];
}> {
  const errors: string[] = [];

  // Get all weapons in the deck
  const deckCards = await prisma.deckCard.findMany({
    where: {
      deckId: deckId,
      isSideboard: false,
      cardType: 'weapon',
    },
    include: {
      weapon: true,
    },
  });

  // Check if Psyco Interface or Drone Manager is in the deck
  const subSystemCards = await prisma.deckCard.findMany({
    where: {
      deckId: deckId,
      isSideboard: false,
      cardType: 'sub_system',
    },
    include: {
      subSystem: true,
    },
  });

  const hasPsycoInterface = subSystemCards.some((dc) => {
    if (dc.subSystem) {
      return dc.subSystem.cardName === 'Psyco Interface';
    }
    return false;
  });

  const hasDroneManager = subSystemCards.some((dc) => {
    if (dc.subSystem) {
      return dc.subSystem.cardName === 'Drone Manager';
    }
    return false;
  });

  const hasRequiredSubSystem = hasPsycoInterface || hasDroneManager;

  // Find all Bits and Funnel weapons
  const bitsAndFunnelCards: string[] = [];

  for (const deckCard of deckCards) {
    if (!deckCard.weapon) continue;

    const weaponType = deckCard.weapon.type?.toLowerCase() || '';
    const additionalType = deckCard.weapon.additionalType?.toLowerCase() || '';
    const cardName = deckCard.weapon.cardName;

    // Check if this is a Bits or Funnel weapon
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

  // Report error if Bits/Funnel weapons exist without required sub-system
  if (bitsAndFunnelCards.length > 0) {
    errors.push(
      `Bits and Funnel equipment requires Psyco Interface Sub-System or Drone Manager Sub-System: ${bitsAndFunnelCards.join(', ')}`
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate Ammo weapon requirements
 * All Ammo weapons require their base weapon to be in the deck
 */
async function validateAmmoRequirements(deckId: string): Promise<{
  isValid: boolean;
  errors: string[];
}> {
  const errors: string[] = [];

  // Get all weapons in the deck
  const deckCards = await prisma.deckCard.findMany({
    where: {
      deckId: deckId,
      isSideboard: false,
      cardType: 'weapon',
    },
    include: {
      weapon: true,
    },
  });

  // Build a map of base weapons in the deck (by name)
  const baseWeaponsInDeck = new Set<string>();
  const ammoCards: Array<{ name: string; baseWeapon: string }> = [];

  for (const deckCard of deckCards) {
    if (!deckCard.weapon) continue;

    const additionalType = deckCard.weapon.additionalType?.toLowerCase() || '';
    const weaponName = deckCard.weapon.cardName;
    const baseWeapon = deckCard.weapon.baseWeapon;

    // Check if this is an Ammo weapon
    if (additionalType.includes('ammo') && baseWeapon) {
      ammoCards.push({
        name: weaponName,
        baseWeapon: baseWeapon,
      });
    } else {
      // This is a potential base weapon
      baseWeaponsInDeck.add(weaponName);
    }
  }

  // Check if each Ammo card has its base weapon in the deck
  for (const ammo of ammoCards) {
    if (!baseWeaponsInDeck.has(ammo.baseWeapon)) {
      errors.push(
        `${ammo.name} requires ${ammo.baseWeapon} to be in the deck`
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate Frame and Sub-Frame Sub-System rules
 * - Bots can have 1 Frame Sub-System maximum
 * - Bots with Frame cannot take Sub-Frame Sub-Systems
 * - Support Units cannot take Frame Sub-Systems
 * - Support Units can take 1 Sub-Frame Sub-System
 */
async function validateFrameSubFrameRules(deckId: string): Promise<{
  isValid: boolean;
  errors: string[];
}> {
  const errors: string[] = [];

  // Get all Sub-Systems in the deck
  const deckCards = await prisma.deckCard.findMany({
    where: {
      deckId: deckId,
      isSideboard: false,
      cardType: 'sub_system',
    },
    include: {
      subSystem: true,
    },
  });

  let hasFrame = false;
  let subFrameCount = 0;
  let supportUnitCount = 0;
  let gunTurretCount = 0;

  for (const deckCard of deckCards) {
    if (!deckCard.subSystem) continue;

    const type = deckCard.subSystem.type?.toLowerCase() || '';
    const name = deckCard.subSystem.cardName;

    if (type.includes('frame') && !type.includes('sub')) {
      hasFrame = true;
    } else if (type.includes('sub-frame') || type.includes('subframe')) {
      subFrameCount += deckCard.quantity;
    } else if (type.includes('support unit')) {
      supportUnitCount += deckCard.quantity;
      if (name === 'Gun Turret') gunTurretCount += deckCard.quantity;
    }
  }

  const qualifyingSupportUnits = supportUnitCount - gunTurretCount;

  // Rule: Bots with Frame cannot take Sub-Frame Sub-Systems
  if (hasFrame && subFrameCount > 0) {
    errors.push(
      "Bots with Frame Sub-Systems cannot take Sub-Frame Sub-Systems"
    );
  }

  // Rule: Sub-Frame Sub-Systems can only be taken by Support Units
  if (subFrameCount > 0 && qualifyingSupportUnits === 0) {
    errors.push(
      "Sub-Frame Sub-Systems can only be taken by Support Units"
    );
  }

  // Rule: Number of Sub-Frame Sub-Systems cannot exceed qualifying Support Units
  if (subFrameCount > qualifyingSupportUnits && qualifyingSupportUnits > 0) {
    errors.push(
      `Too many Sub-Frame Sub-Systems: have ${subFrameCount}, but only ${qualifyingSupportUnits} qualifying Support Unit(s)`
    );
  }

  // Note: Support Unit Frame validation would require knowing which sub-systems
  // belong to which Support Unit, which isn't tracked in current schema

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate Variable and Compound Weapon rules
 * - Variable Weapons: Switch between Sub-Weapons during Standby Phase
 * - Compound Weapons: Primary + Sub-Weapons at half cost, shared Durability
 */
async function validateVariableAndCompoundWeapons(deckId: string): Promise<{
  isValid: boolean;
  errors: string[];
  warnings: string[];
}> {
  const errors: string[] = [];
  const warnings: string[] = [];

  const subSystemCounts = await countSubSystemsByType(deckId);

  // Variable Weapons: Each sub-weapon gets 5 BP discount per 20 BP of base cost
  if (subSystemCounts.variableWeapons.length > 0) {
    warnings.push(
      `Variable Weapons detected: ${subSystemCounts.variableWeapons.join(', ')}. Ensure Sub-Weapons have proper BP discounts.`
    );
  }

  // Compound Weapons: Sub-Weapons at half cost, don't grant Special Attacks
  if (subSystemCounts.compoundWeapons.length > 0) {
    warnings.push(
      `Compound Weapons detected: ${subSystemCounts.compoundWeapons.join(', ')}. Sub-Weapons should be at half cost and share Durability.`
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Generate Weapons Deck auto-included cards
 * Returns the cards that should be automatically included in Weapons Deck
 */
export function generateWeaponsDeckAutoCards(): Array<{
  cardName: string;
  cardNumber: string;
  quantity: number;
  description: string;
}> {
  return [
    {
      cardName: "Duplicate",
      cardNumber: "X-2",
      quantity: 2,
      description: "Automatically included Duplicate cards"
    },
    {
      cardName: "Flanking",
      cardNumber: "X-3",
      quantity: 1,
      description: "Status card - automatically included"
    },
    {
      cardName: "Overrun",
      cardNumber: "X-4",
      quantity: 1,
      description: "Status card - automatically included"
    },
    {
      cardName: "Runaway",
      cardNumber: "X-5",
      quantity: 1,
      description: "Status card - automatically included"
    },
    {
      cardName: "Strafing",
      cardNumber: "X-10",
      quantity: 1,
      description: "Status card - automatically included"
    },
    {
      cardName: "Reserve Power",
      cardNumber: "X-6",
      quantity: 1,
      description: "Status card - automatically included"
    },
    {
      cardName: "Bot Rush/Withdraw",
      cardNumber: "X-11",
      quantity: 1,
      description: "Status card - automatically included"
    }
  ];
}

/**
 * Get Special Attacks that should be granted by purchased Weapons
 * Each Weapon grants 1 corresponding Special Attack for the Pilot Deck
 */
export async function getGrantedSpecialAttacks(deckId: string): Promise<Array<{
  weaponName: string;
  specialAttackName: string;
  quantity: number;
}>> {
  const grantedAttacks: Array<{
    weaponName: string;
    specialAttackName: string;
    quantity: number;
  }> = [];

  // Get all weapons in the deck
  const weaponCards = await prisma.deckCard.findMany({
    where: {
      deckId: deckId,
      isSideboard: false,
      cardType: 'weapon',
    },
    include: {
      weapon: true,
    },
  });

  for (const weaponCard of weaponCards) {
    if (!weaponCard.weapon) continue;

    const weaponName = weaponCard.weapon.cardName;
    const quantity = weaponCard.quantity;

    // Generate Special Attack name (convention: "{Weapon Name} Special Attack")
    const specialAttackName = `${weaponName} Special Attack`;

    grantedAttacks.push({
      weaponName,
      specialAttackName,
      quantity,
    });
  }

  return grantedAttacks;
}

/**
 * Validate a deck against the deck building rules
 */
export async function validateDeck(
  deckId: string,
  pilotLevel?: number,
  format?: string
): Promise<DeckValidationResult> {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Get deck data
  const deck = await prisma.deck.findUnique({
    where: { id: deckId },
  });

  if (!deck) {
    return {
      isValid: false,
      errors: ["Deck not found"],
      warnings: [],
      buildPoints: { current: 0, maximum: 0, remaining: 0 },
      cardCount: { main: 0, sideboard: 0, total: 0 },
      pilotDeck: { count: 0, required: PILOT_DECK_SIZE, isValid: false },
      skillRanks: {
        used: { S: 0, A: 0, B: 0, C: 0, D: 0 },
        available: { S: 0, A: 0, B: 0, C: 0, D: 0 },
        isValid: false,
      },
    };
  }

  // Use pilotLevel parameter or fall back to deck.pilotRank
  const effectivePilotLevel = pilotLevel || deck.pilotRank || 1;

  // Get rules for this deck's format
  const rules = getDeckRulesForFormat(format || deck.format || undefined);

  // Count sub-system types early — needed for Mini Frame BP bonus and other limits
  const subSystemCounts = await countSubSystemsByType(deckId);

  // Mini Frame adds +100 BP per copy to the effective maximum
  const maxBuildPoints = rules.maxBuildPoints + (subSystemCounts.miniFrame * 100);

  // Calculate current build points (weapons + sub-systems)
  const weaponSubSystemBuildPoints = await calculateDeckBuildPoints(deckId);

  // Add Pilot Level cost
  const pilotLevelCost = getPilotLevelCost(effectivePilotLevel);
  const currentBuildPoints = weaponSubSystemBuildPoints + pilotLevelCost;

  // Count cards
  const cardCount = await countDeckCards(deckId);
  const pilotDeckCount = await countPilotDeckCards(deckId);

  // Count card copies
  const cardCopies = await countCardCopies(deckId);

  // Validate build points - can use LESS than max, but not MORE
  if (currentBuildPoints > maxBuildPoints) {
    errors.push(
      `Deck exceeds build point limit: ${currentBuildPoints}/${maxBuildPoints}`
    );
  }

  // Validate Pilot Deck size - EXACTLY 60 cards required
  if (pilotDeckCount !== PILOT_DECK_SIZE) {
    errors.push(
      `Pilot Deck must have exactly ${PILOT_DECK_SIZE} cards: ${pilotDeckCount}/${PILOT_DECK_SIZE}`
    );
  }

  // Validate sideboard (NOT ALLOWED)
  if (cardCount.sideboard > 0) {
    errors.push("Sideboards are not allowed. All cards must be in the main deck.");
  }

  // Validate card copy limits
  for (const [cardName, copies] of Object.entries(cardCopies)) {
    const cardType = copies.cardType;
    const cardNumber = copies.cardNumber;

    // Terrain cards: only 1 copy allowed
    if (cardType === 'terrain') {
      if (copies.total > 1) {
        errors.push(
          `Too many copies of ${cardName}: ${copies.total}/1 maximum (terrain limited to 1 copy)`
        );
      }
      continue;
    }

    // Weapons and Sub-Systems: no copy limit (handled separately for sub-systems below)
    if (cardType === 'weapon') {
      continue; // Unlimited weapon copies allowed
    }

    if (cardType === 'sub_system') {
      continue; // Sub-system copy limits handled separately
    }

    // Skills and Attacks: check copy limits
    if (cardType === 'skill' || cardType === 'attack') {
      const card = await getCardByTypeAndNumber(cardType, cardNumber);
      if (!card) continue;

      // Skills: 3-copy limit
      if (cardType === 'skill') {
        if (copies.total > rules.maxCopiesPerCard) {
          errors.push(
            `Too many copies of ${cardName}: ${copies.total}/${rules.maxCopiesPerCard} maximum`
          );
        }
        continue;
      }

      // Attacks: different limits based on type
      if (cardType === 'attack') {
        const attackType = (card as any).attackType?.toLowerCase() || '';
        const baseWeapon = (card as any).baseWeapon;

        // Standard Attacks: no copy limit
        if (attackType.includes('standard')) {
          continue;
        }

        // Special Attacks (weapon-granted): limit = number of base weapon instances, hard cap of 3
        if (baseWeapon) {
          // Count how many of the base weapon are in the deck
          const weaponCount = await prisma.deckCard.aggregate({
            where: {
              deckId: deckId,
              isSideboard: false,
              cardType: 'weapon',
              weapon: {
                cardName: baseWeapon,
              },
            },
            _sum: {
              quantity: true,
            },
          });
          const baseWeaponCount = weaponCount._sum.quantity || 0;

          // Weapon-granted attacks are capped only by weapon count, not a separate copy ceiling
          if (copies.total > baseWeaponCount) {
            errors.push(
              `Too many ${cardName}: ${copies.total} in deck, only ${baseWeaponCount} ${baseWeapon} instances purchased`
            );
          }
          continue;
        }

        // Ace Special Attacks (standalone): 3-copy limit
        if (copies.total > rules.maxCopiesPerCard) {
          errors.push(
            `Too many copies of ${cardName}: ${copies.total}/${rules.maxCopiesPerCard} maximum`
          );
        }
      }
    }
  }

  // Validate terrain requirement - must have exactly 1 terrain card
  const terrainCards = Object.entries(cardCopies).filter(
    ([name, data]) => data.cardType === 'terrain'
  );
  if (terrainCards.length === 0) {
    errors.push("Deck must include exactly 1 terrain card");
  } else if (terrainCards.length > 1) {
    errors.push(
      `Deck has multiple terrain cards: ${terrainCards.map(([name]) => name).join(', ')}. Only 1 terrain card allowed.`
    );
  }

  // Validate Sub-System limits

  // Only 1 Overdrive allowed
  if (subSystemCounts.overdrive > 1) {
    errors.push(
      `Cannot have more than 1 Overdrive Sub-System (found ${subSystemCounts.overdrive})`
    );
  }

  // Only 1 Frame allowed
  if (subSystemCounts.frame > 1) {
    errors.push(
      `Cannot have more than 1 Frame Sub-System (found ${subSystemCounts.frame})`
    );
  }

  // Frame/Sub-Frame validation
  const frameSubFrameValidation = await validateFrameSubFrameRules(deckId);
  if (!frameSubFrameValidation.isValid) {
    errors.push(...frameSubFrameValidation.errors);
  }

  // Regular sub-systems: max 1 copy each (except Support Units and Hazards)
  // Each non-Gun-Turret Support Unit raises the cap by 1
  const qualifyingSupportUnits = subSystemCounts.supportUnit - subSystemCounts.gunTurret;
  const subsystemCopyCap = 1 + qualifyingSupportUnits;
  const copyWord = subsystemCopyCap === 1 ? 'copy' : 'copies';
  for (const [name, count] of Array.from(subSystemCounts.regular.entries())) {
    if (count > subsystemCopyCap) {
      errors.push(
        `Cannot have more than ${subsystemCopyCap} ${copyWord} of Sub-System: ${name} (found ${count})`
      );
    }
  }

  // Validate Armor Stack requirements
  const armorStackValidation = await validateArmorStacks(deckId);
  if (!armorStackValidation.isValid) {
    errors.push(...armorStackValidation.errors);
  }

  // Validate Psyco equipment requirements
  const psycoValidation = await validatePsycoRequirements(deckId);
  if (!psycoValidation.isValid) {
    errors.push(...psycoValidation.errors);
  }

  // Validate Sub-System requirements (Movement Thrusters, Psyco Interface, etc.)
  const subSystemReqValidation = await validateSubSystemRequirements(deckId);
  if (!subSystemReqValidation.isValid) {
    errors.push(...subSystemReqValidation.errors);
  }

  // Validate Bits and Funnel weapon requirements
  const bitsAndFunnelValidation = await validateBitsAndFunnelRequirements(deckId);
  if (!bitsAndFunnelValidation.isValid) {
    errors.push(...bitsAndFunnelValidation.errors);
  }

  // Validate Ammo weapon requirements
  const ammoValidation = await validateAmmoRequirements(deckId);
  if (!ammoValidation.isValid) {
    errors.push(...ammoValidation.errors);
  }

  // Validate Variable and Compound Weapons
  const variableCompoundValidation = await validateVariableAndCompoundWeapons(deckId);
  if (!variableCompoundValidation.isValid) {
    errors.push(...variableCompoundValidation.errors);
  }
  warnings.push(...variableCompoundValidation.warnings);

  // Validate Skill Ranks
  const skillRankValidation = await validateSkillRanks(deckId, effectivePilotLevel);
  if (!skillRankValidation.isValid) {
    errors.push(...skillRankValidation.errors);
  }

  // Warnings
  const buildPointsRemaining = maxBuildPoints - currentBuildPoints;
  if (buildPointsRemaining > 100) {
    warnings.push(
      `${buildPointsRemaining} build points remaining`
    );
  }

  if (pilotDeckCount < PILOT_DECK_SIZE && pilotDeckCount > 0) {
    warnings.push(
      `Pilot Deck incomplete: ${PILOT_DECK_SIZE - pilotDeckCount} cards needed`
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    buildPoints: {
      current: currentBuildPoints,
      maximum: maxBuildPoints,
      remaining: maxBuildPoints - currentBuildPoints,
    },
    cardCount,
    pilotDeck: {
      count: pilotDeckCount,
      required: PILOT_DECK_SIZE,
      isValid: pilotDeckCount === PILOT_DECK_SIZE,
    },
    skillRanks: {
      used: skillRankValidation.used,
      available: skillRankValidation.available,
      isValid: skillRankValidation.isValid,
    },
  };
}

/**
 * Helper function to get card by type and card number
 */
async function getCardByTypeAndNumber(cardType: string, cardNumber: string): Promise<any> {
  switch (cardType) {
    case 'weapon':
      return await prisma.weapon.findUnique({ where: { cardNumber } });
    case 'attack':
      return await prisma.attack.findUnique({ where: { cardNumber } });
    case 'sub_system':
      return await prisma.subSystem.findUnique({ where: { cardNumber } });
    case 'skill':
      return await prisma.skill.findUnique({ where: { cardNumber } });
    case 'terrain':
      return await prisma.terrain.findUnique({ where: { cardNumber } });
    default:
      return null;
  }
}

/**
 * Check if a card can be added to a deck without violating rules
 */
export async function canAddCardToDeck(
  deckId: string,
  cardNumber: string,
  cardType: string,
  quantity: number = 1,
  isSideboard: boolean = false
): Promise<{ canAdd: boolean; reason?: string }> {
  const deck = await prisma.deck.findUnique({
    where: { id: deckId },
  });

  if (!deck) {
    return { canAdd: false, reason: "Deck not found" };
  }

  const rules = getDeckRulesForFormat(deck.format || undefined);
  const maxBuildPoints = rules.maxBuildPoints;

  // Sideboards are NOT allowed
  if (isSideboard) {
    return { canAdd: false, reason: "Sideboards are not allowed" };
  }

  // Get the card to check its build points and other properties
  const card = await getCardByTypeAndNumber(cardType, cardNumber);
  if (!card) {
    return { canAdd: false, reason: "Card not found" };
  }

  // Check build points
  const cardBuildPoints = getCardBuildPoints(card, cardType);
  if (cardBuildPoints > 0) {
    const weaponSubSystemBuildPoints = await calculateDeckBuildPoints(deckId);
    const pilotLevelCost = getPilotLevelCost(deck.pilotRank || 1);
    const currentBuildPoints = weaponSubSystemBuildPoints + pilotLevelCost;
    const newBuildPoints = currentBuildPoints + (cardBuildPoints * quantity);

    if (newBuildPoints > maxBuildPoints) {
      return {
        canAdd: false,
        reason: `Would exceed build point limit: ${newBuildPoints}/${maxBuildPoints}`,
      };
    }
  }

  // Check Pilot Deck size for Skills and Attacks
  if (cardType === 'skill' || cardType === 'attack') {
    const currentPilotDeckCount = await countPilotDeckCards(deckId);
    const newPilotDeckCount = currentPilotDeckCount + quantity;

    if (newPilotDeckCount > PILOT_DECK_SIZE) {
      return {
        canAdd: false,
        reason: `Would exceed Pilot Deck limit: ${newPilotDeckCount}/${PILOT_DECK_SIZE}`,
      };
    }
  }

  // Check card copy limits
  const cardName = card.cardName;
  const cardCopies = await countCardCopies(deckId);
  const currentCopies = cardCopies[cardName]?.total || 0;

  // Terrain: only 1 copy total
  if (cardType === 'terrain') {
    if (currentCopies > 0) {
      return {
        canAdd: false,
        reason: `Deck already has terrain card: ${cardName}. Only 1 terrain card allowed.`,
      };
    }
  }

  // Psyco equipment: requires Psyco Interface
  const isPsycoCard = (card as any).modifier?.toLowerCase() === 'psyco';
  if (isPsycoCard && cardName !== 'Psyco Interface') {
    // Check if Psyco Interface is in the deck
    const deckCards = await prisma.deckCard.findMany({
      where: {
        deckId: deckId,
        isSideboard: false,
        cardType: 'sub_system',
      },
      include: {
        subSystem: true,
      },
    });

    const hasPsycoInterface = deckCards.some((dc) => {
      return dc.subSystem?.cardName === 'Psyco Interface';
    });

    if (!hasPsycoInterface) {
      return {
        canAdd: false,
        reason: `${cardName} requires Psyco Interface Sub-System`,
      };
    }
  }

  // Bits and Funnel weapons: require Psyco Interface OR Drone Manager
  if (cardType === 'weapon') {
    const weapon = card as any;
    const weaponType = weapon.type?.toLowerCase() || '';
    const additionalType = weapon.additionalType?.toLowerCase() || '';

    // Note: additionalType stores the singular 'Bit', not 'Bits' — matching on
    // the plural here would never match a real Bit-type weapon.
    const isBitsOrFunnel =
      weaponType.includes('bits') ||
      weaponType.includes('funnel') ||
      additionalType.includes('bit') ||
      additionalType.includes('funnel') ||
      cardName.toLowerCase().includes('bits') ||
      cardName.toLowerCase().includes('funnel');

    if (isBitsOrFunnel) {
      // Check if Psyco Interface or Drone Manager is in the deck
      const deckSubSystems = await prisma.deckCard.findMany({
        where: {
          deckId: deckId,
          isSideboard: false,
          cardType: 'sub_system',
        },
        include: {
          subSystem: true,
        },
      });

      const hasPsycoInterface = deckSubSystems.some((dc) => {
        return dc.subSystem?.cardName === 'Psyco Interface';
      });

      const hasDroneManager = deckSubSystems.some((dc) => {
        return dc.subSystem?.cardName === 'Drone Manager';
      });

      if (!hasPsycoInterface && !hasDroneManager) {
        return {
          canAdd: false,
          reason: `${cardName} requires Psyco Interface Sub-System or Drone Manager Sub-System`,
        };
      }
    }
  }

  // Ammo weapons: require base weapon
  if (cardType === 'weapon') {
    const weapon = card as any;
    const additionalType = weapon.additionalType?.toLowerCase() || '';
    const baseWeapon = weapon.baseWeapon;

    if (additionalType.includes('ammo') && baseWeapon) {
      // Check if the base weapon is in the deck
      const deckWeapons = await prisma.deckCard.findMany({
        where: {
          deckId: deckId,
          isSideboard: false,
          cardType: 'weapon',
        },
        include: {
          weapon: true,
        },
      });

      const hasBaseWeapon = deckWeapons.some((dw) => {
        return dw.weapon?.cardName === baseWeapon;
      });

      if (!hasBaseWeapon) {
        return {
          canAdd: false,
          reason: `${cardName} requires ${baseWeapon} to be in the deck`,
        };
      }
    }
  }

  // Weapons: unlimited copies
  if (cardType === 'weapon') {
    // No copy limit
  }

  // Sub-Systems: check type-specific limits
  if (cardType === 'sub_system') {
    const subSystem = card as any;
    const type = subSystem.type?.toLowerCase() || '';

    const subSystemCounts = await countSubSystemsByType(deckId);

    // Overdrive: max 1
    if (type.includes('overdrive') && subSystemCounts.overdrive > 0) {
      return {
        canAdd: false,
        reason: "Cannot have more than 1 Overdrive Sub-System",
      };
    }

    // Frame: max 1
    if (type.includes('frame') && !type.includes('sub') && subSystemCounts.frame > 0) {
      return {
        canAdd: false,
        reason: "Cannot have more than 1 Frame Sub-System",
      };
    }

    // Armor Stack: check prerequisites
    const armorStackMatch = subSystem.type?.match(/Armor Stack (\d+)/i);
    if (armorStackMatch) {
      const stackLevel = parseInt(armorStackMatch[1]);
      if (stackLevel > 1) {
        // Check if the previous stack level exists in the deck
        const requiredStack = stackLevel - 1;
        const deckSubSystems = await prisma.deckCard.findMany({
          where: {
            deckId: deckId,
            isSideboard: false,
            cardType: 'sub_system',
          },
          include: {
            subSystem: true,
          },
        });

        const hasRequiredStack = deckSubSystems.some((dc) => {
          const dcType = dc.subSystem?.type || '';
          return dcType.toLowerCase().includes(`armor stack ${requiredStack}`);
        });

        if (!hasRequiredStack) {
          return {
            canAdd: false,
            reason: `Armor Stack ${stackLevel} requires Armor Stack ${requiredStack}`,
          };
        }
      }
    }

    // Regular sub-systems (not Support Unit or Hazard): max 1 copy
    if (!type.includes('support unit') && !type.includes('hazard')) {
      if (currentCopies > 0) {
        return {
          canAdd: false,
          reason: `Cannot have more than 1 copy of Sub-System: ${cardName}`,
        };
      }
    }
  }

  // Skills and Attacks: check copy limits
  if (cardType === 'skill' || cardType === 'attack') {
    // Skills: 3-copy limit
    if (cardType === 'skill') {
      const newCopies = currentCopies + quantity;
      if (newCopies > rules.maxCopiesPerCard) {
        return {
          canAdd: false,
          reason: `Would exceed card copy limit: ${newCopies}/${rules.maxCopiesPerCard}`,
        };
      }
    }

    // Attacks: different limits based on type
    if (cardType === 'attack') {
      const attackType = (card as any).attackType?.toLowerCase() || '';
      const baseWeapon = (card as any).baseWeapon;

      // Standard Attacks: no copy limit
      if (attackType.includes('standard')) {
        // No limit, can add
      } else if (baseWeapon) {
        // Special Attacks (weapon-granted): limit = number of base weapon instances
        const weaponCount = await prisma.deckCard.aggregate({
          where: {
            deckId: deckId,
            isSideboard: false,
            cardType: 'weapon',
            weapon: {
              cardName: baseWeapon,
            },
          },
          _sum: {
            quantity: true,
          },
        });
        const baseWeaponCount = weaponCount._sum.quantity || 0;
        const newCopies = currentCopies + quantity;

        if (newCopies > baseWeaponCount) {
          return {
            canAdd: false,
            reason: `Would exceed Special Attack limit: ${newCopies} ${cardName}, only ${baseWeaponCount} ${baseWeapon} instances in deck`,
          };
        }
      } else {
        // Ace Special Attacks (standalone): 3-copy limit
        const newCopies = currentCopies + quantity;
        if (newCopies > rules.maxCopiesPerCard) {
          return {
            canAdd: false,
            reason: `Would exceed card copy limit: ${newCopies}/${rules.maxCopiesPerCard}`,
          };
        }
      }
    }
  }

  return { canAdd: true };
}

/**
 * Update deck statistics after changes
 */
export async function updateDeckStatistics(deckId: string): Promise<void> {
  const deck = await prisma.deck.findUnique({
    where: { id: deckId },
  });

  if (!deck) return;

  const buildPoints = await calculateDeckBuildPoints(deckId);
  const pilotLevelCost = getPilotLevelCost(deck.pilotRank || 1);
  const totalBuildPoints = buildPoints + pilotLevelCost;

  const pilotDeckCount = await countPilotDeckCards(deckId);
  const validation = await validateDeck(deckId, deck.pilotRank);

  await prisma.deck.update({
    where: { id: deckId },
    data: {
      totalBuildPoints: totalBuildPoints,
      totalCards: pilotDeckCount,
      isLegal: validation.isValid,
    },
  });
}
