import { PrismaClient } from "@prisma/client";

export const DECK_CARD_RELATIONS = {
  weapon: true,
  attack: true,
  subSystem: true,
  skill: true,
  terrain: true,
  extra: true,
} as const;

// Deck *list* views (deck browse grid, "my decks") only render each card's
// name and number (see components/ui/deck.tsx) -- not the dozens of other
// columns (effect text, damage stats, etc.) that DECK_CARD_RELATIONS' full
// `include: true` pulls in per card, per deck. Deck *detail* pages should
// keep using DECK_CARD_RELATIONS.
const cardListSelect = { select: { cardName: true, cardNumber: true } } as const;
export const DECK_CARD_LIST_RELATIONS = {
  weapon: cardListSelect,
  attack: cardListSelect,
  subSystem: cardListSelect,
  skill: cardListSelect,
  terrain: cardListSelect,
  extra: cardListSelect,
} as const;

let prisma: PrismaClient;

if (process.env.NODE_ENV === "production") {
  prisma = new PrismaClient({
    errorFormat: "minimal",
  });
} else {
  // In development, always create a fresh instance to pick up env changes
  prisma = new PrismaClient({
    errorFormat: "pretty",
  });
}

export default prisma;
