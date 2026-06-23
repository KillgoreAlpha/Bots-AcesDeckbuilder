/**
 * Deck Building Rules for Bots and Aces
 *
 * This file defines the constraints and rules for deck construction,
 * including build point limits, card limits, and other restrictions.
 *
 * Key Rules (Based on Official Rulebook v1.30):
 * - Build points: 750 maximum (can use less, doesn't need to be exact)
 * - Pilot Deck: EXACTLY 60 cards
 * - Pilot Level: 1-10 (30 BP per level)
 * - Skill Ranks determine which Skills, Special Attacks, and Ace Special Attacks can be added
 * - Special Attacks (from Weapons): Limited to 1 per weapon instance purchased
 * - Skills and Ace Special Attacks: Max 3 copies with same name
 * - NO sideboards are allowed
 */

export interface DeckBuildingRules {
  maxBuildPoints: number;
  pilotDeckSize: number;          // Exactly 60 cards required
  maxCopiesPerCard: number;       // 3 for Skills and Ace Special Attacks (NOT weapon-granted Special Attacks)
  allowSideboard: boolean;
  maxSideboardSize?: number;
}

/**
 * Maximum build points for all decks
 * Players can use less but cannot exceed this limit
 */
export const MAX_BUILD_POINTS = 750;

/**
 * Pilot Deck must have exactly this many cards
 */
export const PILOT_DECK_SIZE = 60;

/**
 * Default deck building rules
 */
export const DEFAULT_DECK_RULES: DeckBuildingRules = {
  maxBuildPoints: MAX_BUILD_POINTS,    // 750 build points maximum
  pilotDeckSize: PILOT_DECK_SIZE,      // EXACTLY 60 cards in Pilot Deck
  maxCopiesPerCard: 3,                 // Maximum 3 copies for Skills and Ace Special Attacks (weapon-granted Special Attacks limited by weapon count)
  allowSideboard: false,               // NO sideboards allowed
  maxSideboardSize: 0,                 // Not applicable
};

/**
 * Skill Rank type definition
 */
export type SkillRank = 'S' | 'A' | 'B' | 'C' | 'D';

/**
 * Skill Ranks available at each Pilot Level
 * Based on Official Rulebook v1.30
 */
export interface SkillRankAllocation {
  S: number;
  A: number;
  B: number;
  C: number;
  D: number;
}

/**
 * Skill Rank allocations by Pilot Level
 * Higher ranks can substitute for lower ranks
 */
export const SKILL_RANKS_BY_LEVEL: { [level: number]: SkillRankAllocation } = {
  1: { S: 0, A: 2, B: 4, C: 6, D: 8 },
  2: { S: 1, A: 3, B: 5, C: 7, D: 6 },
  3: { S: 2, A: 4, B: 6, C: 8, D: 4 },
  4: { S: 3, A: 5, B: 7, C: 9, D: 2 },
  5: { S: 4, A: 6, B: 8, C: 10, D: 0 },
  6: { S: 5, A: 7, B: 9, C: 9, D: 0 },
  7: { S: 6, A: 8, B: 10, C: 8, D: 0 },
  8: { S: 7, A: 9, B: 11, C: 7, D: 0 },
  9: { S: 8, A: 10, B: 12, C: 6, D: 0 },
  10: { S: 9, A: 11, B: 13, C: 5, D: 0 },
};

/**
 * Pilot Level costs (cumulative)
 * Level 1 is free (starting level)
 * Each level costs 30 BP
 */
export const PILOT_LEVEL_COSTS: { [level: number]: number } = {
  1: 0,
  2: 30,
  3: 60,
  4: 90,
  5: 120,
  6: 150,
  7: 180,
  8: 210,
  9: 240,
  10: 270,
};

/**
 * Pilot rank/level names for reference
 */
export const PILOT_LEVEL_NAMES: { [level: number]: string } = {
  1: "Level 1",
  2: "Level 2",
  3: "Level 3",
  4: "Level 4",
  5: "Level 5",
  6: "Level 6",
  7: "Level 7",
  8: "Level 8",
  9: "Level 9",
  10: "Level 10",
};

/**
 * Get maximum build points (always 750 for standard format)
 */
export function getMaxBuildPoints(): number {
  return MAX_BUILD_POINTS;
}

/**
 * Get build point cost for a specific Pilot Level
 */
export function getPilotLevelCost(level: number): number {
  if (level < 1 || level > 10) {
    throw new Error(`Invalid pilot level: ${level}. Must be between 1 and 10.`);
  }
  return PILOT_LEVEL_COSTS[level];
}

/**
 * Get Skill Ranks available at a specific Pilot Level
 */
export function getSkillRanksForLevel(level: number): SkillRankAllocation {
  if (level < 1 || level > 10) {
    throw new Error(`Invalid pilot level: ${level}. Must be between 1 and 10.`);
  }
  return SKILL_RANKS_BY_LEVEL[level];
}

/**
 * Get deck building rules for a specific format
 * Currently only standard format is supported
 */
export function getDeckRulesForFormat(format?: string): DeckBuildingRules {
  // Standard format (only format currently)
  if (!format || format === 'standard') {
    return DEFAULT_DECK_RULES;
  }

  // Future formats can be added here
  return DEFAULT_DECK_RULES;
}

/**
 * Validation result interface
 */
export interface DeckValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  buildPoints: {
    current: number;
    maximum: number;
    remaining: number;
  };
  cardCount: {
    main: number;
    sideboard: number;
    total: number;
  };
  pilotDeck: {
    count: number;
    required: number;
    isValid: boolean;
  };
  skillRanks: {
    used: SkillRankAllocation;
    available: SkillRankAllocation;
    isValid: boolean;
  };
}

/**
 * Card copy count tracking
 * Grouped by card name (not card number) for copy limit validation
 */
export interface CardCopyCount {
  [cardName: string]: {
    mainDeck: number;
    sideboard: number;
    total: number;
    cardType: string;
    cardNumber: string;
  };
}
