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
 * Sort a set of rows by the field/direction requested from the DB, and slice
 * the requested page. `getField` lets callers sort either raw rows
 * (getCardsByType) or `{cardType, card}` wrappers (getAllCards/search) with
 * the same helper.
 */
function sortAndSlice<T>(
  rows: T[],
  getField: (row: T) => Record<string, any>,
  orderBy: any,
  skip?: number,
  take?: number
): T[] {
  const [field, direction] = orderBy ? Object.entries(orderBy)[0] as [string, 'asc' | 'desc'] : [];
  const sorted = field
    ? [...rows].sort((a, b) => {
        const av = getField(a)[field];
        const bv = getField(b)[field];
        const cmp = av < bv ? -1 : av > bv ? 1 : 0;
        return direction === 'desc' ? -cmp : cmp;
      })
    : rows;
  const start = skip ?? 0;
  return take !== undefined ? sorted.slice(start, start + take) : sorted.slice(start);
}

const CARD_TABLE_FETCHERS: Record<CardType, () => Promise<any[]>> = {
  weapon: () => prisma.weapon.findMany(),
  attack: () => prisma.attack.findMany(),
  sub_system: () => prisma.subSystem.findMany(),
  skill: () => prisma.skill.findMany(),
  terrain: () => prisma.terrain.findMany(),
  extra: () => prisma.extra.findMany(),
};

/**
 * Card definitions (weapon/attack/etc rows) change only through the admin
 * card editor, which calls invalidateCardCache() on every write -- but the
 * app runs multiple k8s replicas with no shared cache, so an edit only
 * clears the pod that handled it. Keep the TTL short so the other pods
 * self-heal quickly instead of serving stale data for minutes.
 */
const CACHE_TTL_MS = 30 * 1000;
const tableCache = new Map<CardType, { data: any[]; expires: number }>();

async function getCachedTable(cardType: CardType): Promise<any[]> {
  const cached = tableCache.get(cardType);
  if (cached && cached.expires > Date.now()) return cached.data;
  const data = await CARD_TABLE_FETCHERS[cardType]();
  tableCache.set(cardType, { data, expires: Date.now() + CACHE_TTL_MS });
  return data;
}

/** Call after any write to card tables so cached reads reflect it immediately. */
export function invalidateCardCache() {
  tableCache.clear();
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

  const [weapons, attacks, subSystems, skills, terrains] = await Promise.all([
    getCachedTable('weapon'),
    getCachedTable('attack'),
    getCachedTable('sub_system'),
    getCachedTable('skill'),
    getCachedTable('terrain'),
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

  return sortAndSlice(allCards, c => c.card, orderBy, skip, take) as ICardWithType[];
}

/**
 * Get total count of all cards across all types
 */
export async function getCardCount() {
  const [weapons, attacks, subSystems, skills, terrains] = await Promise.all([
    getCachedTable('weapon'),
    getCachedTable('attack'),
    getCachedTable('sub_system'),
    getCachedTable('skill'),
    getCachedTable('terrain'),
  ]);

  return weapons.length + attacks.length + subSystems.length + skills.length + terrains.length;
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
  const needle = name.toLowerCase();
  const orderBy = { cardName: 'asc' };

  const [weapons, attacks, subSystems, skills, terrains] = await Promise.all([
    getCachedTable('weapon'),
    getCachedTable('attack'),
    getCachedTable('sub_system'),
    getCachedTable('skill'),
    getCachedTable('terrain'),
  ]);
  const matches = (card: any) => card.cardName?.toLowerCase().includes(needle);

  // Using any to avoid type conflicts between Prisma (null) and ICard (undefined)
  const allCards: any[] = [
    ...weapons.filter(matches).map(card => ({ cardType: 'weapon' as const, card })),
    ...attacks.filter(matches).map(card => ({ cardType: 'attack' as const, card })),
    ...subSystems.filter(matches).map(card => ({ cardType: 'sub_system' as const, card })),
    ...skills.filter(matches).map(card => ({ cardType: 'skill' as const, card })),
    ...terrains.filter(matches).map(card => ({ cardType: 'terrain' as const, card })),
  ];

  return sortAndSlice(allCards, c => c.card, orderBy, skip, take) as ICardWithType[];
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

  if (!(cardType in CARD_TABLE_FETCHERS)) return [];
  const rows = await getCachedTable(cardType);
  return sortAndSlice(rows, r => r, orderBy, skip, take);
}

/**
 * Get count of cards by type
 */
export async function getCardCountByType(cardType: CardType): Promise<number> {
  if (!(cardType in CARD_TABLE_FETCHERS)) return 0;
  const rows = await getCachedTable(cardType);
  return rows.length;
}

/**
 * Helper to get the actual card from a DeckCard polymorphic relation
 * This function has been moved to cardUtils.ts for client-side safety
 * It's re-exported at the top of this file for backward compatibility
 */
