import { PrismaClient } from "@prisma/client";

export const DECK_CARD_RELATIONS = {
  weapon: true,
  attack: true,
  subSystem: true,
  skill: true,
  terrain: true,
  extra: true,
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
