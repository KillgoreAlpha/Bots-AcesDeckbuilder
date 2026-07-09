/**
 * Client-safe card utility functions
 * These functions can be safely imported in browser/client-side code
 * DO NOT import prisma or any server-only dependencies here
 */

import { ICard, IWeapon, IAttack, ISubSystem, ISkill } from "../interfaces/app.interface";

export type CardType = 'weapon' | 'attack' | 'sub_system' | 'skill' | 'terrain' | 'extra';

/**
 * Helper to get the actual card from a DeckCard polymorphic relation
 * This is a pure function that works with the data structure returned from API
 */
export function getCardFromDeckCard(deckCard: any): { cardType: CardType; card: ICard } | null {
  // Use cardType field (stored in DB) to pick the correct relation.
  // All five relations share the same cardId FK column, so multiple relations
  // may be non-null for the same DeckCard when IDs coincide across tables.
  const cardType = deckCard.cardType as CardType;
  switch (cardType) {
    case 'weapon':
      return deckCard.weapon ? { cardType: 'weapon', card: deckCard.weapon } : null;
    case 'attack':
      return deckCard.attack ? { cardType: 'attack', card: deckCard.attack } : null;
    case 'sub_system':
      return deckCard.subSystem ? { cardType: 'sub_system', card: deckCard.subSystem } : null;
    case 'skill':
      return deckCard.skill ? { cardType: 'skill', card: deckCard.skill } : null;
    case 'terrain':
      return deckCard.terrain ? { cardType: 'terrain', card: deckCard.terrain } : null;
    case 'extra':
      return deckCard.extra ? { cardType: 'extra', card: deckCard.extra } : null;
    default:
      return null;
  }
}

/**
 * Get the build point cost from any card type
 * Different card types store cost in different fields
 */
export function getCardCost(card: ICard, cardType: CardType): number {
  switch (cardType) {
    case 'weapon':
      return (card as IWeapon).buildPoint || 0;
    case 'attack':
    case 'skill':
    case 'sub_system':
      return (card as IAttack | ISkill | ISubSystem).cost || 0;
    case 'terrain':
      return 0; // Terrain cards are always 0 BP
    default:
      return 0;
  }
}

/**
 * Check if a card is an "Ace" level card (typically indicated by rank or special designation)
 */
export function isAceCard(card: ICard, cardType: CardType): boolean {
  if (cardType === 'skill' || cardType === 'attack') {
    const rank = (card as IAttack | ISkill).rank;
    return !!rank && rank.toLowerCase().includes('ace');
  }
  return false;
}
