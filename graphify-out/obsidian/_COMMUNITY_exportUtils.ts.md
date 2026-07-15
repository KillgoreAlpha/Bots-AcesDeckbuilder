---
type: community
title: "exportUtils.ts"
cohesion: 0.05
members: 76
timestamp: "2026-07-15T00:29:13.111879+00:00"
---

# exportUtils.ts

**Cohesion:** 0.05 - loosely connected
**Members:** 76 nodes

## Members
- [[BASE_EXTRAS]] - code - lib/exportUtils.ts
- [[CardImageData]] - code - lib/exportUtils.ts
- [[DECK_CARD_RELATIONS]] - code - lib/prisma.ts
- [[DeckListing()]] - code - pages/decks/[id].tsx
- [[DeckWithCards]] - code - lib/exportUtils.ts
- [[EXPORT_FORMATS]] - code - components/export/ExportMenu.tsx
- [[EXPORT_FORMAT_BY_ID]] - code - components/export/ExportMenu.tsx
- [[ExportFormat]] - code - components/export/ExportMenu.tsx
- [[ExportFormatConfig]] - code - components/export/ExportMenu.tsx
- [[ExportMenu()]] - code - components/export/ExportMenu.tsx
- [[ExportMenu.tsx]] - code - components/export/ExportMenu.tsx
- [[ExportMenuProps]] - code - components/export/ExportMenu.tsx
- [[LikeButton()]] - code - components/social/LikeButton.tsx
- [[LikeButton.tsx]] - code - components/social/LikeButton.tsx
- [[LikeButtonProps]] - code - components/social/LikeButton.tsx
- [[PRIVATE_DECK]] - code - __tests__/deck-export-api.test.js
- [[PUBLIC_DECK]] - code - __tests__/deck-export-api.test.js
- [[PersistentHeader()]] - code - components/deck-builder/PersistentHeader.tsx
- [[PersistentHeader.tsx]] - code - components/deck-builder/PersistentHeader.tsx
- [[PersistentHeaderProps]] - code - components/deck-builder/PersistentHeader.tsx
- [[SystemForBP]] - code - lib/weaponSystemBP.ts
- [[WeaponForBP]] - code - lib/weaponSystemBP.ts
- [[WeaponSystemCard()]] - code - pages/decks/[id].tsx
- [[WeaponSystemCardProps]] - code - pages/decks/[id].tsx
- [[WeaponSystemWizard()]] - code - components/deck-builder/WeaponSystemWizard.tsx
- [[WeaponSystemWizard.tsx]] - code - components/deck-builder/WeaponSystemWizard.tsx
- [[WizardConfirmPayload]] - code - components/deck-builder/WeaponSystemWizard.tsx
- [[WizardStep]] - code - components/deck-builder/WeaponSystemWizard.tsx
- [[id.tsx_1]] - code - pages/decks/[id].tsx
- [[advanceToStep2()]] - code - __tests__/weapon-system-wizard.test.js
- [[buildDeckExportData()]] - code - lib/exportUtils.ts
- [[buildExtraImageList()]] - code - lib/exportUtils.ts
- [[compoundSubWeaponCost()]] - code - lib/weaponSystemBP.ts
- [[deck-export-api.test.js]] - code - __tests__/deck-export-api.test.js
- [[deck-listing.test.js]] - code - __tests__/deck-listing.test.js
- [[deckCards]] - code - __tests__/weapon-system-wizard.test.js
- [[downloadDeckAsCSV()]] - code - lib/exportUtils.ts
- [[downloadDeckAsJSON()]] - code - lib/exportUtils.ts
- [[downloadDeckAsText()]] - code - lib/exportUtils.ts
- [[downloadTextFile()]] - code - lib/exportUtils.ts
- [[effectiveSystemBP()]] - code - lib/weaponSystemBP.ts
- [[export.ts]] - code - pages/api/decks/[id]/export.ts
- [[exportDeckAsCSV()]] - code - lib/exportUtils.ts
- [[exportDeckAsImagesZip()]] - code - lib/exportUtils.ts
- [[exportDeckAsJSON()]] - code - lib/exportUtils.ts
- [[exportDeckAsPDF()]] - code - lib/exportUtils.ts
- [[exportDeckAsText()]] - code - lib/exportUtils.ts
- [[exportUtils.ts]] - code - lib/exportUtils.ts
- [[extras-pdf.test.js]] - code - __tests__/extras-pdf.test.js
- [[flushPromises()_2]] - code - __tests__/deck-listing.test.js
- [[getCardFromDeckCard()]] - code - lib/cardUtils.ts
- [[getServerSideProps()_8]] - code - pages/decks/[id].tsx
- [[getSystemCardNumber()]] - code - lib/weaponSystemBP.ts
- [[handler()_29]] - code - pages/api/decks/[id]/export.ts
- [[loadImageData()]] - code - lib/exportUtils.ts
- [[makeDeck()_1]] - code - __tests__/extras-pdf.test.js
- [[makeReq()]] - code - __tests__/deck-export-api.test.js
- [[makeRes()]] - code - __tests__/deck-export-api.test.js
- [[mockDeck]] - code - __tests__/deck-listing.test.js
- [[mockPrisma_9]] - code - __tests__/deck-export-api.test.js
- [[mockWeaponCard()]] - code - __tests__/weapon-system-wizard.test.js
- [[ownDeck]] - code - __tests__/deck-listing.test.js
- [[parseWeaponSystems()]] - code - lib/exportUtils.ts
- [[publishAlert()]] - code - components/export/ExportMenu.tsx
- [[renderDeckListing()]] - code - __tests__/deck-listing.test.js
- [[setupVariable()]] - code - __tests__/weapon-system-wizard.test.js
- [[variableSubWeaponDiscount()]] - code - lib/weaponSystemBP.ts
- [[weapon-system-bp.test.js]] - code - __tests__/weapon-system-bp.test.js
- [[weapon-system-wizard.test.js]] - code - __tests__/weapon-system-wizard.test.js
- [[weaponSystemBP.ts]] - code - lib/weaponSystemBP.ts
- [[{ CompoundVariableTab }]] - code - __tests__/weapon-system-wizard.test.js
- [[{ WeaponSystemWizard }]] - code - __tests__/weapon-system-wizard.test.js
- [[{ buildDeckExportData }]] - code - __tests__/deck-export-api.test.js
- [[{ buildExtraImageList }]] - code - __tests__/extras-pdf.test.js
- [[{ compoundSubWeaponCost, variableSubWeaponDiscount, effectiveSystemBP }]] - code - __tests__/weapon-system-bp.test.js
- [[{ getToken }_7]] - code - __tests__/deck-export-api.test.js

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/exportUtilsts
SORT file.name ASC
```

## Connections to other communities
- 11 edges to [[_COMMUNITY_DeckCard]]
- 11 edges to [[_COMMUNITY_deck-builder.tsx]]
- 9 edges to [[_COMMUNITY_CardImage.tsx]]
- 5 edges to [[_COMMUNITY_deck.tsx]]
- 4 edges to [[_COMMUNITY_app.interface.ts]]
- 4 edges to [[_COMMUNITY_deckValidation.ts]]
- 3 edges to [[_COMMUNITY_DeckCardRow.tsx]]
- 3 edges to [[_COMMUNITY_prisma.ts]]
- 2 edges to [[_COMMUNITY_BotsAndAcesCard.tsx]]
- 2 edges to [[_COMMUNITY_parseRequestBody]]
- 2 edges to [[_COMMUNITY_compareUtils.ts]]
- 1 edge to [[_COMMUNITY_DeckStats.tsx]]
- 1 edge to [[_COMMUNITY_clientDeckValidation.ts]]
- 1 edge to [[_COMMUNITY_BuildTab.tsx]]

## Top bridge nodes
- [[id.tsx_1]] - degree 23, connects to 7 communities
- [[getCardFromDeckCard()]] - degree 18, connects to 6 communities
- [[WeaponSystemWizard.tsx]] - degree 16, connects to 4 communities
- [[weaponSystemBP.ts]] - degree 13, connects to 3 communities
- [[getSystemCardNumber()]] - degree 10, connects to 3 communities