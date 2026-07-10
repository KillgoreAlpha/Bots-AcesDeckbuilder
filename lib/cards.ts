import prisma from "./prisma";
import { ICard, ICardWithType } from "../interfaces/app.interface";
import { CardType as CardTypeUtil, getCardFromDeckCard as getCardFromDeckCardUtil } from "./cardUtils";

/**
 * Server-side functions for working with the polymorphic card system
 * Bots and Aces has 5 card types: Weapon, Attack, SubSystem, Skill, Terrain
 *
 * WARNING: This file imports Prisma and CANNOT be used in client-side code!
 * For client-safe utilities, import from './cardUtils' instead.
 */

// Re-export CardType from cardUtils for backward compatibility
export type CardType = CardTypeUtil;

// Re-export getCardFromDeckCard for server-side use
export const getCardFromDeckCard = getCardFromDeckCardUtil;

/**
 * Sort merged cross-table results by the same field/direction requested from
 * the DB, and slice the requested page. Needed because `orderBy` and
 * `take`/`skip` only apply within a single Prisma table -- merging 5 tables
 * each independently limited to `take` rows would return up to 5x too many
 * rows, at arbitrary page boundaries. Fetching each table's own top
 * `skip + take` rows (sorted by the same field) before merging keeps the
 * fetched set bounded while still ordering correctly overall.
 */
function paginateMerged<T extends Record<string, any>>(
  allCards: T[],
  orderBy: any,
  skip?: number,
  take?: number
): T[] {
  const [field, direction] = orderBy ? Object.entries(orderBy)[0] as [string, 'asc' | 'desc'] : [];
  if (field) {
    allCards.sort((a, b) => {
      const av = a.card[field];
      const bv = b.card[field];
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return direction === 'desc' ? -cmp : cmp;
    });
  }
  const start = skip ?? 0;
  return take !== undefined ? allCards.slice(start, start + take) : allCards.slice(start);
}

/**
 * Get all cards across all types with pagination and ordering
 */
export async function getAllCards(options: {
  take?: number;
  skip?: number;
  orderBy?: any;
}) {
  const { take, skip, orderBy } = options;
  // Bound each table's fetch to its own top `skip + take` rows (sorted by
  // the same field) so the merge below can only need to look at, not fetch,
  // rows past the requested page -- see paginateMerged().
  const perTableTake = take !== undefined ? (skip ?? 0) + take : undefined;

  // Fetch from all 5 card types in parallel
  const [weapons, attacks, subSystems, skills, terrains] = await Promise.all([
    prisma.weapon.findMany({ take: perTableTake, orderBy }),
    prisma.attack.findMany({ take: perTableTake, orderBy }),
    prisma.subSystem.findMany({ take: perTableTake, orderBy }),
    prisma.skill.findMany({ take: perTableTake, orderBy }),
    prisma.terrain.findMany({ take: perTableTake, orderBy }),
  ]);

  // Combine and add card type discriminator
  // Using any to avoid type conflicts between Prisma (null) and ICard (undefined)
  const allCards: any[] = [
    ...weapons.map(card => ({ cardType: 'weapon' as const, card })),
    ...attacks.map(card => ({ cardType: 'attack' as const, card })),
    ...subSystems.map(card => ({ cardType: 'sub_system' as const, card })),
    ...skills.map(card => ({ cardType: 'skill' as const, card })),
    ...terrains.map(card => ({ cardType: 'terrain' as const, card })),
  ];

  return paginateMerged(allCards, orderBy, skip, take) as ICardWithType[];
}

/**
 * Get total count of all cards across all types
 */
export async function getCardCount() {
  const [weaponCount, attackCount, subSystemCount, skillCount, terrainCount] = await Promise.all([
    prisma.weapon.count(),
    prisma.attack.count(),
    prisma.subSystem.count(),
    prisma.skill.count(),
    prisma.terrain.count(),
  ]);

  return weaponCount + attackCount + subSystemCount + skillCount + terrainCount;
}

/**
 * Search cards by card number across all types
 */
export async function findCardByNumber(cardNumber: string): Promise<ICardWithType | null> {
  const [weapon, attack, subSystem, skill, terrain] = await Promise.all([
    prisma.weapon.findUnique({ where: { cardNumber } }),
    prisma.attack.findUnique({ where: { cardNumber } }),
    prisma.subSystem.findUnique({ where: { cardNumber } }),
    prisma.skill.findUnique({ where: { cardNumber } }),
    prisma.terrain.findUnique({ where: { cardNumber } }),
  ]);

  // Using type assertion to avoid Prisma null vs undefined conflicts
  if (weapon) return { cardType: 'weapon', card: weapon as any };
  if (attack) return { cardType: 'attack', card: attack as any };
  if (subSystem) return { cardType: 'sub_system', card: subSystem as any };
  if (skill) return { cardType: 'skill', card: skill as any };
  if (terrain) return { cardType: 'terrain', card: terrain as any };

  return null;
}

/**
 * Search cards by name across all types
 */
export async function searchCardsByName(name: string, options: {
  take?: number;
  skip?: number;
}) {
  const { take, skip } = options;
  const searchQuery = { contains: name, mode: 'insensitive' as const };
  // See paginateMerged() / getAllCards() above: bound each table to its own
  // top `skip + take` (by cardName, the implicit sort here) instead of
  // applying take/skip per table, which would return up to 5x too many rows
  // at the wrong page boundary once merged.
  const perTableTake = take !== undefined ? (skip ?? 0) + take : undefined;
  const orderBy = { cardName: 'asc' };

  const [weapons, attacks, subSystems, skills, terrains] = await Promise.all([
    prisma.weapon.findMany({ where: { cardName: searchQuery }, take: perTableTake, orderBy }),
    prisma.attack.findMany({ where: { cardName: searchQuery }, take: perTableTake, orderBy }),
    prisma.subSystem.findMany({ where: { cardName: searchQuery }, take: perTableTake, orderBy }),
    prisma.skill.findMany({ where: { cardName: searchQuery }, take: perTableTake, orderBy }),
    prisma.terrain.findMany({ where: { cardName: searchQuery }, take: perTableTake, orderBy }),
  ]);

  // Using any to avoid type conflicts between Prisma (null) and ICard (undefined)
  const allCards: any[] = [
    ...weapons.map(card => ({ cardType: 'weapon' as const, card })),
    ...attacks.map(card => ({ cardType: 'attack' as const, card })),
    ...subSystems.map(card => ({ cardType: 'sub_system' as const, card })),
    ...skills.map(card => ({ cardType: 'skill' as const, card })),
    ...terrains.map(card => ({ cardType: 'terrain' as const, card })),
  ];

  return paginateMerged(allCards, orderBy, skip, take) as ICardWithType[];
}

/**
 * Get a specific card by type and ID
 * Returns any to avoid Prisma null vs undefined conflicts
 */
export async function getCardByTypeAndId(cardType: CardType, cardId: number): Promise<any | null> {
  switch (cardType) {
    case 'weapon':
      return await prisma.weapon.findUnique({ where: { id: cardId } });
    case 'attack':
      return await prisma.attack.findUnique({ where: { id: cardId } });
    case 'sub_system':
      return await prisma.subSystem.findUnique({ where: { id: cardId } });
    case 'skill':
      return await prisma.skill.findUnique({ where: { id: cardId } });
    case 'terrain':
      return await prisma.terrain.findUnique({ where: { id: cardId } });
    default:
      return null;
  }
}

/**
 * Get cards by type with pagination
 */
export async function getCardsByType(cardType: CardType, options: {
  take?: number;
  skip?: number;
  orderBy?: any;
}) {
  const { take, skip, orderBy } = options;

  switch (cardType) {
    case 'weapon':
      return await prisma.weapon.findMany({ take, skip, orderBy });
    case 'attack':
      return await prisma.attack.findMany({ take, skip, orderBy });
    case 'sub_system':
      return await prisma.subSystem.findMany({ take, skip, orderBy });
    case 'skill':
      return await prisma.skill.findMany({ take, skip, orderBy });
    case 'terrain':
      return await prisma.terrain.findMany({ take, skip, orderBy });
    case 'extra':
      return await prisma.extra.findMany({ take, skip, orderBy });
    default:
      return [];
  }
}

/**
 * Get count of cards by type
 */
export async function getCardCountByType(cardType: CardType): Promise<number> {
  switch (cardType) {
    case 'weapon':
      return await prisma.weapon.count();
    case 'attack':
      return await prisma.attack.count();
    case 'sub_system':
      return await prisma.subSystem.count();
    case 'skill':
      return await prisma.skill.count();
    case 'terrain':
      return await prisma.terrain.count();
    case 'extra':
      return await prisma.extra.count();
    default:
      return 0;
  }
}

/**
 * Helper to get the actual card from a DeckCard polymorphic relation
 * This function has been moved to cardUtils.ts for client-side safety
 * It's re-exported at the top of this file for backward compatibility
 */
