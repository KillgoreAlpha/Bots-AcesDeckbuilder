import prisma from "./prisma";
import { getCardFromDeckCard } from "./cards";
import { getCardCost, CardType } from "./cardUtils";
import {
  DeckValidationResult,
  CardCopyCount,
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
 *
 * Delegates to cardUtils.ts's getCardCost — the single source of truth for
 * this rule, shared with the client-side mirror in clientDeckValidation.ts.
 */
export function getCardBuildPoints(card: any, cardType: string): number {
  return getCardCost(card, cardType as CardType);
}

// Fetch every deck card once (all relations, both main deck and sideboard),
// so a single validateDeck/canAddCardToDeck call reads the deck's cards from
// the database exactly once instead of once per rule being checked.
async function fetchDeckCards(deckId: string) {
  return prisma.deckCard.findMany({
    where: { deckId },
    include: {
      weapon: true,
      attack: true,
      subSystem: true,
      skill: true,
      terrain: true,
    },
  });
}

type DeckCardWithRelations = Awaited<ReturnType<typeof fetchDeckCards>>[number];

/**
 * Calculate total build points for a deck (weapons + sub-systems only)
 * Does NOT include Pilot Level cost (that's tracked separately in deck.pilotRank)
 */
function calculateDeckBuildPoints(deckCards: DeckCardWithRelations[]): number {
  let totalBuildPoints = 0;

  for (const deckCard of deckCards) {
    if (deckCard.isSideboard) continue;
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
function countPilotDeckCards(deckCards: DeckCardWithRelations[]): number {
  return deckCards
    .filter(dc => !dc.isSideboard && (dc.cardType === 'skill' || dc.cardType === 'attack'))
    .reduce((sum, dc) => sum + dc.quantity, 0);
}

/**
 * Count cards in deck (main deck and sideboard separately)
 */
function countDeckCards(deckCards: DeckCardWithRelations[]) {
  let main = 0;
  let sideboard = 0;

  for (const dc of deckCards) {
    if (dc.isSideboard) sideboard += dc.quantity;
    else main += dc.quantity;
  }

  return { main, sideboard, total: main + sideboard };
}

/**
 * Count copies of each card in the deck by card name
 * Groups by card name rather than card number for copy limits
 */
function countCardCopies(deckCards: DeckCardWithRelations[]): CardCopyCount {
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
 * Build a lookup of card name -> actual card record, from whichever
 * deck card first referenced it. Avoids a separate DB lookup per unique
 * card name when we already have every card's data in memory.
 */
function buildCardByNameLookup(deckCards: DeckCardWithRelations[]): Map<string, any> {
  const cardByName = new Map<string, any>();
  for (const dc of deckCards) {
    const result = getCardFromDeckCard(dc);
    if (result && !cardByName.has(result.card.cardName)) {
      cardByName.set(result.card.cardName, result.card);
    }
  }
  return cardByName;
}

/**
 * Build a lookup of weapon card name -> total quantity in the (non-sideboard)
 * deck. Used for weapon-granted Special Attack copy limits.
 */
function buildWeaponQuantityByNameLookup(deckCards: DeckCardWithRelations[]): Map<string, number> {
  const weaponQtyByName = new Map<string, number>();
  for (const dc of deckCards) {
    if (dc.isSideboard || dc.cardType !== 'weapon' || !dc.weapon) continue;
    weaponQtyByName.set(dc.weapon.cardName, (weaponQtyByName.get(dc.weapon.cardName) ?? 0) + dc.quantity);
  }
  return weaponQtyByName;
}

/**
 * Validate Skill Ranks for a deck
 * Checks if the deck exceeds available Skill Ranks based on Pilot Level
 */
function validateSkillRanks(
  deckCards: DeckCardWithRelations[],
  pilotLevel: number
): {
  isValid: boolean;
  errors: string[];
  used: SkillRankAllocation;
  available: SkillRankAllocation;
} {
  const errors: string[] = [];
  const available = getSkillRanksForLevel(pilotLevel);
  const used: SkillRankAllocation = { S: 0, A: 0, B: 0, C: 0, D: 0 };

  // Count Skill Rank usage — Skills and Attacks (Special Attacks) in Pilot Deck
  for (const deckCard of deckCards) {
    if (deckCard.isSideboard) continue;
    if (deckCard.cardType !== 'skill' && deckCard.cardType !== 'attack') continue;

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
function countSubSystemsByType(deckCards: DeckCardWithRelations[]): {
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
} {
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

  for (const deckCard of deckCards) {
    if (deckCard.isSideboard || deckCard.cardType !== 'sub_system' || !deckCard.subSystem) continue;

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
  for (const weaponCard of deckCards) {
    if (weaponCard.isSideboard || weaponCard.cardType !== 'weapon' || !weaponCard.weapon) continue;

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
function validateArmorStacks(deckCards: DeckCardWithRelations[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Track which armor stacks are present
  const armorStacks = new Set<number>();

  for (const deckCard of deckCards) {
    if (deckCard.isSideboard || deckCard.cardType !== 'sub_system' || !deckCard.subSystem) continue;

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
function validatePsycoRequirements(deckCards: DeckCardWithRelations[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  const mainDeckCards = deckCards.filter(dc => !dc.isSideboard);

  // Check if Psyco Interface is in the deck
  const hasPsycoInterface = mainDeckCards.some((dc) => {
    if (dc.cardType === 'sub_system' && dc.subSystem) {
      return dc.subSystem.cardName === 'Psyco Interface';
    }
    return false;
  });

  // Find all Psyco cards
  const psycoCards: string[] = [];

  for (const deckCard of mainDeckCards) {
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
function validateSubSystemRequirements(deckCards: DeckCardWithRelations[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  const mainDeckCards = deckCards.filter(dc => !dc.isSideboard);

  // Build set of all card names in the deck (sub-systems + weapons can satisfy requirements)
  const allCardNames = new Set<string>();
  for (const dc of mainDeckCards) {
    if (dc.subSystem) allCardNames.add(dc.subSystem.cardName);
    if (dc.weapon) allCardNames.add(dc.weapon.cardName);
  }

  for (const deckCard of mainDeckCards) {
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
function validateBitsAndFunnelRequirements(deckCards: DeckCardWithRelations[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  const mainDeckCards = deckCards.filter(dc => !dc.isSideboard);

  const hasPsycoInterface = mainDeckCards.some((dc) => {
    if (dc.cardType === 'sub_system' && dc.subSystem) {
      return dc.subSystem.cardName === 'Psyco Interface';
    }
    return false;
  });

  const hasDroneManager = mainDeckCards.some((dc) => {
    if (dc.cardType === 'sub_system' && dc.subSystem) {
      return dc.subSystem.cardName === 'Drone Manager';
    }
    return false;
  });

  const hasRequiredSubSystem = hasPsycoInterface || hasDroneManager;

  // Find all Bits and Funnel weapons
  const bitsAndFunnelCards: string[] = [];

  for (const deckCard of mainDeckCards) {
    if (deckCard.cardType !== 'weapon' || !deckCard.weapon) continue;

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
function validateAmmoRequirements(deckCards: DeckCardWithRelations[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Build a map of base weapons in the deck (by name)
  const baseWeaponsInDeck = new Set<string>();
  const ammoCards: Array<{ name: string; baseWeapon: string }> = [];

  for (const deckCard of deckCards) {
    if (deckCard.isSideboard || deckCard.cardType !== 'weapon' || !deckCard.weapon) continue;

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
function validateFrameSubFrameRules(deckCards: DeckCardWithRelations[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  let hasFrame = false;
  let subFrameCount = 0;
  let supportUnitCount = 0;
  let gunTurretCount = 0;

  for (const deckCard of deckCards) {
    if (deckCard.isSideboard || deckCard.cardType !== 'sub_system' || !deckCard.subSystem) continue;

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
function validateVariableAndCompoundWeapons(
  subSystemCounts: ReturnType<typeof countSubSystemsByType>
): {
  isValid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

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
 * Validate a deck against the deck building rules
 */
export async function validateDeck(
  deckId: string,
  pilotLevel?: number,
  format?: string,
  preloaded?: { deck: NonNullable<Awaited<ReturnType<typeof prisma.deck.findUnique>>>; deckCards: Awaited<ReturnType<typeof fetchDeckCards>> }
): Promise<DeckValidationResult> {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Get deck data (skip the query if the caller already has it, e.g.
  // updateDeckStatistics fetches the same deck+cards right before this call)
  const deck = preloaded?.deck ?? await prisma.deck.findUnique({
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

  // Fetch every deck card once — every check below reads from this same
  // in-memory array instead of re-querying the database per rule.
  const deckCards = preloaded?.deckCards ?? await fetchDeckCards(deckId);

  // Count sub-system types early — needed for Mini Frame BP bonus and other limits
  const subSystemCounts = countSubSystemsByType(deckCards);

  // Mini Frame adds +100 BP per copy to the effective maximum
  const maxBuildPoints = rules.maxBuildPoints + (subSystemCounts.miniFrame * 100);

  // Calculate current build points (weapons + sub-systems)
  const weaponSubSystemBuildPoints = calculateDeckBuildPoints(deckCards);

  // Add Pilot Level cost
  const pilotLevelCost = getPilotLevelCost(effectivePilotLevel);
  const currentBuildPoints = weaponSubSystemBuildPoints + pilotLevelCost;

  // Count cards
  const cardCount = countDeckCards(deckCards);
  const pilotDeckCount = countPilotDeckCards(deckCards);

  // Count card copies
  const cardCopies = countCardCopies(deckCards);

  // Lookups reused by the copy-limit loop below — avoids a DB round-trip
  // per unique card name / per weapon-granted attack.
  const cardByName = buildCardByNameLookup(deckCards);
  const weaponQtyByName = buildWeaponQuantityByNameLookup(deckCards);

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
      const card = cardByName.get(cardName);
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
          const baseWeaponCount = weaponQtyByName.get(baseWeapon) ?? 0;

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
    ([, data]) => data.cardType === 'terrain'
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
  const frameSubFrameValidation = validateFrameSubFrameRules(deckCards);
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
  const armorStackValidation = validateArmorStacks(deckCards);
  if (!armorStackValidation.isValid) {
    errors.push(...armorStackValidation.errors);
  }

  // Validate Psyco equipment requirements
  const psycoValidation = validatePsycoRequirements(deckCards);
  if (!psycoValidation.isValid) {
    errors.push(...psycoValidation.errors);
  }

  // Validate Sub-System requirements (Movement Thrusters, Psyco Interface, etc.)
  const subSystemReqValidation = validateSubSystemRequirements(deckCards);
  if (!subSystemReqValidation.isValid) {
    errors.push(...subSystemReqValidation.errors);
  }

  // Validate Bits and Funnel weapon requirements
  const bitsAndFunnelValidation = validateBitsAndFunnelRequirements(deckCards);
  if (!bitsAndFunnelValidation.isValid) {
    errors.push(...bitsAndFunnelValidation.errors);
  }

  // Validate Ammo weapon requirements
  const ammoValidation = validateAmmoRequirements(deckCards);
  if (!ammoValidation.isValid) {
    errors.push(...ammoValidation.errors);
  }

  // Validate Variable and Compound Weapons
  const variableCompoundValidation = validateVariableAndCompoundWeapons(subSystemCounts);
  if (!variableCompoundValidation.isValid) {
    errors.push(...variableCompoundValidation.errors);
  }
  warnings.push(...variableCompoundValidation.warnings);

  // Validate Skill Ranks
  const skillRankValidation = validateSkillRanks(deckCards, effectivePilotLevel);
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

  // Fetch the deck's cards once — every check below reads from this same
  // in-memory array instead of a separate query per rule.
  const deckCards = await fetchDeckCards(deckId);
  const mainDeckCards = deckCards.filter(dc => !dc.isSideboard);

  // Check build points
  const cardBuildPoints = getCardBuildPoints(card, cardType);
  if (cardBuildPoints > 0) {
    const weaponSubSystemBuildPoints = calculateDeckBuildPoints(deckCards);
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
    const currentPilotDeckCount = countPilotDeckCards(deckCards);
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
  const cardCopies = countCardCopies(deckCards);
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
    const hasPsycoInterface = mainDeckCards.some((dc) => {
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
      const hasPsycoInterface = mainDeckCards.some((dc) => {
        return dc.subSystem?.cardName === 'Psyco Interface';
      });

      const hasDroneManager = mainDeckCards.some((dc) => {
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
      const hasBaseWeapon = mainDeckCards.some((dw) => {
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

  // Sub-Systems: check type-specific limits
  if (cardType === 'sub_system') {
    const subSystem = card as any;
    const type = subSystem.type?.toLowerCase() || '';

    const subSystemCounts = countSubSystemsByType(deckCards);
    const qualifyingSupportUnits = subSystemCounts.supportUnit - subSystemCounts.gunTurret;

    // Overdrive: max 1
    if (type.includes('overdrive') && subSystemCounts.overdrive > 0) {
      return {
        canAdd: false,
        reason: "Cannot have more than 1 Overdrive Sub-System",
      };
    }

    // Frame: max 1, and incompatible with Sub-Frame Sub-Systems already in the deck
    if (type.includes('frame') && !type.includes('sub')) {
      if (subSystemCounts.frame > 0) {
        return {
          canAdd: false,
          reason: "Cannot have more than 1 Frame Sub-System",
        };
      }
      if (subSystemCounts.subFrame > 0) {
        return {
          canAdd: false,
          reason: "Bots with Frame Sub-Systems cannot take Sub-Frame Sub-Systems",
        };
      }
    }

    // Sub-Frame: incompatible with a Frame already in the deck, and capped by
    // qualifying (non-Gun-Turret) Support Units -- mirrors validateFrameSubFrameRules.
    if (type.includes('sub-frame') || type.includes('subframe')) {
      if (subSystemCounts.frame > 0) {
        return {
          canAdd: false,
          reason: "Bots with Frame Sub-Systems cannot take Sub-Frame Sub-Systems",
        };
      }
      const newSubFrameCount = subSystemCounts.subFrame + quantity;
      if (qualifyingSupportUnits === 0) {
        return {
          canAdd: false,
          reason: "Sub-Frame Sub-Systems can only be taken by Support Units",
        };
      }
      if (newSubFrameCount > qualifyingSupportUnits) {
        return {
          canAdd: false,
          reason: `Too many Sub-Frame Sub-Systems: would have ${newSubFrameCount}, but only ${qualifyingSupportUnits} qualifying Support Unit(s)`,
        };
      }
    }

    // Armor Stack: check prerequisites
    const armorStackMatch = subSystem.type?.match(/Armor Stack (\d+)/i);
    if (armorStackMatch) {
      const stackLevel = parseInt(armorStackMatch[1]);
      if (stackLevel > 1) {
        // Check if the previous stack level exists in the deck
        const requiredStack = stackLevel - 1;
        const hasRequiredStack = mainDeckCards.some((dc) => {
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

    // Regular sub-systems (not Support Unit or Hazard): capped at 1 copy, +1
    // per qualifying (non-Gun-Turret) Support Unit -- mirrors the subsystemCopyCap
    // check in validateDeck, which this incremental check must not fall behind.
    if (!type.includes('support unit') && !type.includes('hazard')) {
      const subsystemCopyCap = 1 + qualifyingSupportUnits;
      const newCopies = currentCopies + quantity;
      if (newCopies > subsystemCopyCap) {
        const copyWord = subsystemCopyCap === 1 ? 'copy' : 'copies';
        return {
          canAdd: false,
          reason: `Cannot have more than ${subsystemCopyCap} ${copyWord} of Sub-System: ${cardName}`,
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
        const baseWeaponCount = mainDeckCards
          .filter(dc => dc.cardType === 'weapon' && dc.weapon?.cardName === baseWeapon)
          .reduce((sum, dc) => sum + dc.quantity, 0);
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

  const deckCards = await fetchDeckCards(deckId);
  const buildPoints = calculateDeckBuildPoints(deckCards);
  const pilotLevelCost = getPilotLevelCost(deck.pilotRank || 1);
  const totalBuildPoints = buildPoints + pilotLevelCost;

  const pilotDeckCount = countPilotDeckCards(deckCards);
  const validation = await validateDeck(deckId, deck.pilotRank, undefined, { deck, deckCards });

  await prisma.deck.update({
    where: { id: deckId },
    data: {
      totalBuildPoints: totalBuildPoints,
      totalCards: pilotDeckCount,
      isLegal: validation.isValid,
    },
  });
}
