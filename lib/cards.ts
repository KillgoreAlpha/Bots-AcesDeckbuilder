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
 * Get all cards across all types with pagination and ordering
 */
export async function getAllCards(options: {
  take?: number;
  skip?: number;
  orderBy?: any;
}) {
  const { take, skip, orderBy } = options;

  // Fetch from all 5 card types in parallel
  const [weapons, attacks, subSystems, skills, terrains] = await Promise.all([
    prisma.weapon.findMany({ take, skip, orderBy }),
    prisma.attack.findMany({ take, skip, orderBy }),
    prisma.subSystem.findMany({ take, skip, orderBy }),
    prisma.skill.findMany({ take, skip, orderBy }),
    prisma.terrain.findMany({ take, skip, orderBy }),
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

  return allCards as ICardWithType[];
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

  const [weapons, attacks, subSystems, skills, terrains] = await Promise.all([
    prisma.weapon.findMany({
      where: { cardName: searchQuery },
      take,
      skip,
    }),
    prisma.attack.findMany({
      where: { cardName: searchQuery },
      take,
      skip,
    }),
    prisma.subSystem.findMany({
      where: { cardName: searchQuery },
      take,
      skip,
    }),
    prisma.skill.findMany({
      where: { cardName: searchQuery },
      take,
      skip,
    }),
    prisma.terrain.findMany({
      where: { cardName: searchQuery },
      take,
      skip,
    }),
  ]);

  // Using any to avoid type conflicts between Prisma (null) and ICard (undefined)
  const allCards: any[] = [
    ...weapons.map(card => ({ cardType: 'weapon' as const, card })),
    ...attacks.map(card => ({ cardType: 'attack' as const, card })),
    ...subSystems.map(card => ({ cardType: 'sub_system' as const, card })),
    ...skills.map(card => ({ cardType: 'skill' as const, card })),
    ...terrains.map(card => ({ cardType: 'terrain' as const, card })),
  ];

  return allCards as ICardWithType[];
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
