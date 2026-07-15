---
type: community
title: "deckValidation.ts"
cohesion: 0.07
members: 61
timestamp: "2026-07-15T00:29:13.111879+00:00"
---

# deckValidation.ts

**Cohesion:** 0.07 - loosely connected
**Members:** 61 nodes

## Members
- [[CardCopyCount]] - code - lib/deckRules.ts
- [[DEFAULT_DECK_RULES]] - code - lib/deckRules.ts
- [[DeckBuildingRules]] - code - lib/deckRules.ts
- [[DeckCardWithRelations]] - code - lib/deckValidation.ts
- [[DeckValidationResult]] - code - lib/deckRules.ts
- [[IPilotLevelSelectorProps]] - code - components/ui/PilotLevelSelector.tsx
- [[ISkillRankTrackerProps]] - code - components/ui/SkillRankTracker.tsx
- [[PILOT_LEVEL_COSTS]] - code - lib/deckRules.ts
- [[PilotLevelSelector()]] - code - components/ui/PilotLevelSelector.tsx
- [[PilotLevelSelector.tsx]] - code - components/ui/PilotLevelSelector.tsx
- [[RANK_COLORS]] - code - components/ui/SkillRankTracker.tsx
- [[SKILL_RANKS_BY_LEVEL]] - code - lib/deckRules.ts
- [[SKILL_RANK_COLORS]] - code - components/ui/PilotLevelSelector.tsx
- [[SkillRank]] - code - lib/deckRules.ts
- [[SkillRankAllocation_1]] - code - lib/deckRules.ts
- [[SkillRankTracker()]] - code - components/ui/SkillRankTracker.tsx
- [[SkillRankTracker.tsx]] - code - components/ui/SkillRankTracker.tsx
- [[add.ts]] - code - pages/api/decks/add.ts
- [[buildCardByNameLookup()]] - code - lib/deckValidation.ts
- [[buildWeaponQuantityByNameLookup()]] - code - lib/deckValidation.ts
- [[calculateDeckBuildPoints()]] - code - lib/deckValidation.ts
- [[canAddCardToDeck()]] - code - lib/deckValidation.ts
- [[changeCardType()]] - code - __tests__/deck-builder-ui.test.js
- [[clickAndFlush()]] - code - __tests__/deck-builder-ui.test.js
- [[countCardCopies()_1]] - code - lib/deckValidation.ts
- [[countDeckCards()]] - code - lib/deckValidation.ts
- [[countPilotDeckCards()_1]] - code - lib/deckValidation.ts
- [[countSubSystemsByType()_1]] - code - lib/deckValidation.ts
- [[deck-builder-ui.test.js]] - code - __tests__/deck-builder-ui.test.js
- [[deck-validation-comprehensive.test.js]] - code - __tests__/deck-validation-comprehensive.test.js
- [[deckRules.ts]] - code - lib/deckRules.ts
- [[deckValidation.ts]] - code - lib/deckValidation.ts
- [[fetchDeckCards()]] - code - lib/deckValidation.ts
- [[flushPromises()]] - code - __tests__/deck-builder-ui.test.js
- [[getCardBuildPoints()_1]] - code - lib/deckValidation.ts
- [[getCardByTypeAndNumber()]] - code - lib/deckValidation.ts
- [[getCardFromDeckCard]] - code - lib/cards.ts
- [[getDeckRulesForFormat()]] - code - lib/deckRules.ts
- [[getPilotLevelCost()]] - code - lib/deckRules.ts
- [[getSkillRanksForLevel()]] - code - lib/deckRules.ts
- [[handler()_31]] - code - pages/api/decks/add.ts
- [[makeDeckCard()]] - code - __tests__/deck-validation-comprehensive.test.js
- [[mockPrisma_11]] - code - __tests__/deck-validation-comprehensive.test.js
- [[mockRouter]] - code - __tests__/deck-builder-ui.test.js
- [[mockSession]] - code - __tests__/deck-builder-ui.test.js
- [[prisma_2]] - code - __tests__/schema-updates.test.js
- [[renderDeckBuilderPage()]] - code - __tests__/deck-builder-ui.test.js
- [[schema-updates.test.js]] - code - __tests__/schema-updates.test.js
- [[updateDeckStatistics()]] - code - lib/deckValidation.ts
- [[validateAmmoRequirements()_1]] - code - lib/deckValidation.ts
- [[validateArmorStacks()_1]] - code - lib/deckValidation.ts
- [[validateBitsAndFunnelRequirements()_1]] - code - lib/deckValidation.ts
- [[validateDeck()]] - code - lib/deckValidation.ts
- [[validateFrameSubFrameRules()_1]] - code - lib/deckValidation.ts
- [[validatePsycoRequirements()_1]] - code - lib/deckValidation.ts
- [[validateSkillRanks()_1]] - code - lib/deckValidation.ts
- [[validateSubSystemRequirements()_1]] - code - lib/deckValidation.ts
- [[validateVariableAndCompoundWeapons()]] - code - lib/deckValidation.ts
- [[{   validateDeck,   validateSkillRanks,   canAddCardToDeck,   getCardBuildPoints,   generateWeaponsDeckAutoCards,   getGrantedSpecialAttacks,   calculateDeckBuildPoints,   countPilotDeckCards_3d854a0c]] - code - __tests__/deck-validation-comprehensive.test.js
- [[{ PrismaClient }]] - code - __tests__/schema-updates.test.js
- [[{ getCardBuildPoints, calculateDeckBuildPoints }]] - code - __tests__/schema-updates.test.js

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/deckValidationts
SORT file.name ASC
```

## Connections to other communities
- 11 edges to [[_COMMUNITY_parseRequestBody]]
- 9 edges to [[_COMMUNITY_clientDeckValidation.ts]]
- 5 edges to [[_COMMUNITY_BuildTab.tsx]]
- 4 edges to [[_COMMUNITY_exportUtils.ts]]
- 3 edges to [[_COMMUNITY_deck-builder.tsx]]
- 3 edges to [[_COMMUNITY_prisma.ts]]
- 1 edge to [[_COMMUNITY_app.interface.ts]]
- 1 edge to [[_COMMUNITY_CardType]]

## Top bridge nodes
- [[deckValidation.ts]] - degree 43, connects to 7 communities
- [[add.ts]] - degree 8, connects to 2 communities
- [[getCardBuildPoints()_1]] - degree 7, connects to 2 communities
- [[SkillRankAllocation_1]] - degree 6, connects to 2 communities
- [[validateDeck()]] - degree 23, connects to 1 community