# Graph Report - .  (2026-07-15)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 1035 nodes · 1853 edges · 92 communities (79 shown, 13 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `325ccf04`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- exportUtils.ts
- parseRequestBody
- deckValidation.ts
- _app.tsx
- CardImage.tsx
- index.tsx
- clientDeckValidation.ts
- requireAdmin
- BuildTab.tsx
- deck-builder.tsx
- index.tsx
- deck.tsx
- prisma.ts
- compareUtils.ts
- database-to-json.js
- CardType
- upload-avatar.ts
- index.tsx
- migrateCardImages.js
- [id].tsx
- docker-test.sh
- DeckCard
- DeckCardRow.tsx
- detectFlavorText.js
- docker-test.ps1
- extractCardText.js
- support-unit-loadout.test.js
- index.tsx
- index.tsx
- extractCardNames.js
- parseErrorMessage
- DeckStats.tsx
- BotsAndAcesCard.tsx
- server.js
- app.interface.ts
- organizeCardImages.js
- database-excel-integrity.test.js
- bugs.tsx
- ContentTable.tsx
- CardPopularity.tsx
- DeckStatsBar.tsx
- [...nextauth].ts
- seed-precons.js
- applyExtractedText.js
- check-license.js
- analytics-trends.test.js
- clearGenericAttackEffects.js
- admin-middleware.test.js
- seed.js
- applyFlavorTextFixes.js
- auth.d.ts
- Comment.tsx
- CommentSection.tsx
- docker-entrypoint.sh
- content.tsx
- activity-api.test.js
- search-decks-api.test.js
- admin-users-api.test.js
- draft-persistence.test.js
- ShareDialog.tsx
- account.tsx
- signup-api.test.js
- seed-admin.js
- extractPdfText.mjs
- admin-bugs-logs-api.test.js
- admin-utils.test.js
- jest.config.js
- [...path].ts
- error.tsx
- extractPdfText.js
- admin-content-api.test.js
- forgot-password.ts
- signup.tsx
- analytics-cron.sh
- next.config.js
- download-cards.sh script
- start-app.sh
- window.d.ts

## God Nodes (most connected - your core abstractions)
1. `parseRequestBody()` - 27 edges
2. `requireAdmin()` - 24 edges
3. `validateDeck()` - 23 edges
4. `DeckCard` - 21 edges
5. `writeAdminLog()` - 18 edges
6. `getCardFromDeckCard()` - 18 edges
7. `IWeapon` - 17 edges
8. `validateDeckClient()` - 17 edges
9. `WeaponSystem` - 16 edges
10. `getCardBuildPoints()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `DeckStatsBarProps` --references--> `DeckCard`  [EXTRACTED]
  components/deck-builder/DeckStatsBar.tsx → lib/clientDeckValidation.ts
- `WizardConfirmPayload` --references--> `WeaponSystem`  [EXTRACTED]
  components/deck-builder/WeaponSystemWizard.tsx → interfaces/app.interface.ts
- `IClientDeckCard` --inherits--> `ICardWithType`  [EXTRACTED]
  lib/clientDeckValidation.ts → interfaces/app.interface.ts
- `AdminBugsPage()` --calls--> `parseErrorMessage()`  [EXTRACTED]
  pages/admin/bugs.tsx → lib/adminApi.ts
- `Consumer()` --calls--> `useCardTooltip()`  [EXTRACTED]
  __tests__/card-tooltip.test.js → components/ui/CardTooltip.tsx

## Import Cycles
- None detected.

## Communities (92 total, 13 thin omitted)

### Community 0 - "exportUtils.ts"
Cohesion: 0.05
Nodes (54): PersistentHeader(), PersistentHeaderProps, WeaponSystemWizard(), WizardConfirmPayload, WizardStep, EXPORT_FORMAT_BY_ID, EXPORT_FORMATS, ExportFormat (+46 more)

### Community 1 - "parseRequestBody"
Cohesion: 0.06
Nodes (43): parseRequestBody(), CARD_TABLE_FETCHERS, CardType, findCardByNumber(), getAllCards(), getCachedTable(), getCardByTypeAndId(), getCardCount() (+35 more)

### Community 2 - "deckValidation.ts"
Cohesion: 0.07
Nodes (52): IPilotLevelSelectorProps, PilotLevelSelector(), SKILL_RANK_COLORS, ISkillRankTrackerProps, RANK_COLORS, SkillRankTracker(), getCardFromDeckCard, CardCopyCount (+44 more)

### Community 3 - "_app.tsx"
Cohesion: 0.08
Nodes (20): LicenseWarningBanner(), Layout(), WIDTH_CLASSES, Footer(), Header(), NAV_LINKS, NavLink, BeforeInstallPromptEvent (+12 more)

### Community 4 - "CardImage.tsx"
Cohesion: 0.11
Nodes (20): TerrainTab(), TerrainTabProps, CardImage(), CardImageProps, ITerrainCard, ITerrainSelectorProps, TerrainSelector(), CARD_IMAGE_SIZES (+12 more)

### Community 5 - "index.tsx"
Cohesion: 0.12
Nodes (21): ParsedQuery, parseQuery(), SEARCH_HELP_ROWS, getSubtypeTags(), getSubtypeTagStyle(), formatRelativeTime(), RelativeTimeOptions, buildQueryString() (+13 more)

### Community 6 - "clientDeckValidation.ts"
Cohesion: 0.12
Nodes (16): calculateTotalBuildPoints(), countCardCopies(), countPilotDeckCards(), countSubSystemsByType(), countWeaponsDeckCards(), IClientDeckCard, validateAmmoRequirements(), validateArmorStacks() (+8 more)

### Community 7 - "requireAdmin"
Cohesion: 0.21
Nodes (13): requireAdmin(), writeAdminLog(), handler(), handler(), handler(), handler(), handler(), handler() (+5 more)

### Community 8 - "BuildTab.tsx"
Cohesion: 0.19
Nodes (15): ActiveView, BuildTabProps, DeckStats, CardBrowserGrid(), CardBrowserGridProps, CardFilterSidebar(), CardFilterSidebarProps, DeckValidationStatus() (+7 more)

### Community 9 - "deck-builder.tsx"
Cohesion: 0.17
Nodes (19): CompoundVariableTab(), SubunitTab(), ActiveTab, TabBar(), TabBarProps, TABS, applyCardFilters(), matchesQuery() (+11 more)

### Community 10 - "index.tsx"
Cohesion: 0.09
Nodes (18): AnalyticsPageProps, GLOBAL_STAT_CARDS, GlobalStatCard, GlobalStatCardView, MostLikedDeck, MostLikedDeckRow, RecentDeck, RecentDeckRow (+10 more)

### Community 11 - "deck.tsx"
Cohesion: 0.19
Nodes (8): Deck(), IDeck, IDeckListingPageProps, IDeckListProps, IHomeProps, IUserDeckProps, IDeckProps, DECK_CARD_LIST_RELATIONS

### Community 13 - "compareUtils.ts"
Cohesion: 0.18
Nodes (17): calculateCardOverlap(), calculateStatistics(), CardComparison, compareDecks(), ComparisonResult, ComparisonStatistics, Deck, DeckCard (+9 more)

### Community 14 - "database-to-json.js"
Cohesion: 0.15
Nodes (14): args, convert(), fs, mapAttack(), mapExtra(), mapSkill(), mapSubSystem(), mapTerrain() (+6 more)

### Community 15 - "CardType"
Cohesion: 0.17
Nodes (13): BuildTab(), DeckCardRowProps, ExtrasTab(), ExtrasTabProps, MergedExtra, useExtrasCatalog(), IExtra, CardType (+5 more)

### Community 16 - "upload-avatar.ts"
Cohesion: 0.24
Nodes (9): AVATAR_EXTENSIONS, AVATAR_MIME_EXTENSIONS, getAvatarPath(), getAvatarsDir(), handler(), config, handler(), { getToken } (+1 more)

### Community 17 - "index.tsx"
Cohesion: 0.14
Nodes (13): ActiveBuilder, ACTIVITY_RENDERERS, ActivityFeedPage(), ActivityFeedProps, ActivityItem, activityKey(), ActivityType, CommentActivity (+5 more)

### Community 18 - "migrateCardImages.js"
Cohesion: 0.20
Nodes (14): BASE_URLS, createDirectoryStructure(), DIRECTORIES, downloadImage(), fetchCardList(), fetchUrl(), getCardTypeDirectory(), http (+6 more)

### Community 19 - "[id].tsx"
Cohesion: 0.16
Nodes (10): Column, DataTable(), DataTableProps, DataTableRow, CommentRow, DECK_COLUMNS, DeckRow, getServerSideProps() (+2 more)

### Community 20 - "docker-test.sh"
Cohesion: 0.45
Nodes (13): run_all_tests(), docker-test.sh script, cleanup(), log_error(), log_info(), log_warning(), test_build(), test_security() (+5 more)

### Community 21 - "DeckCard"
Cohesion: 0.33
Nodes (10): CompoundVariableTabProps, DeckInfoTab(), DeckInfoTabProps, SubunitTabProps, WeaponSystemGroupProps, WeaponSystemWizardProps, SupportUnitSlotState, WeaponSystem (+2 more)

### Community 22 - "DeckCardRow.tsx"
Cohesion: 0.28
Nodes (9): DeckCardRow(), RANK_BADGE_CLASSES, WeaponSystemGroup(), CardTooltipContext, CardTooltipContextValue, CardTooltipProvider(), useCardTooltip(), getDeckCardCost() (+1 more)

### Community 23 - "detectFlavorText.js"
Cohesion: 0.19
Nodes (12): data, extractFlavorParagraphs(), extractTrailingFlavor(), fs, hasRulesText(), INPUT_PATH, mixedCount, OUTPUT_PATH (+4 more)

### Community 24 - "docker-test.ps1"
Cohesion: 0.41
Nodes (12): Cleanup(), Log-Error(), Log-Info(), Log-Warning(), Test-Build(), Test-Security(), Run-AllTests(), Test-DockerCompose() (+4 more)

### Community 25 - "extractCardText.js"
Cohesion: 0.19
Nodes (12): Anthropic, CARD_TYPES, client, extractText(), findImage(), fs, IMAGE_BASE, main() (+4 more)

### Community 26 - "support-unit-loadout.test.js"
Cohesion: 0.15
Nodes (11): allDeckCards, beamFunnel, beamRifle, beamSword, coilBit, emptySlot, { getEligibleCards, syncSupportUnitSlots }, movementThrusters (+3 more)

### Community 27 - "index.tsx"
Cohesion: 0.17
Nodes (8): ACTION_LABELS, LogEntry, Props, getServerSideProps(), LogEntry, NAV, Props, Stats

### Community 28 - "index.tsx"
Cohesion: 0.18
Nodes (9): AdminUser, Props, UserRow, AdminUser, AdminUsersPage(), getPageEntries(), getServerSideProps(), PageEntry (+1 more)

### Community 29 - "extractCardNames.js"
Cohesion: 0.21
Nodes (11): Anthropic, CARD_DIRS, client, extractCardName(), fs, getCardImages(), IMAGE_BASE, main() (+3 more)

### Community 30 - "parseErrorMessage"
Cohesion: 0.29
Nodes (7): del(), Modal, post(), Props, UserActions(), parseErrorMessage(), { parseErrorMessage }

### Community 31 - "DeckStats.tsx"
Cohesion: 0.22
Nodes (8): CardTypeStats, DeckAnalytics, DeckStatsProps, PopularCard, SimilarDeck, SIZE_CLASSES, StatBlock(), StatBlockProps

### Community 32 - "BotsAndAcesCard.tsx"
Cohesion: 0.25
Nodes (8): BotsAndAcesCard, BotsAndAcesCardImpl(), CARD_TYPE_CONFIG, CardTypeConfig, getCardTypeColor(), getCardTypeLabel(), IBotsAndAcesCardProps, TooltipCard

### Community 33 - "server.js"
Cohesion: 0.20
Nodes (9): app, Database, daysRemaining(), db, express, formatLicense(), fs, path (+1 more)

### Community 34 - "app.interface.ts"
Cohesion: 0.33
Nodes (8): ICard, ICardBase, IDeckCard, ISkill, ISubSystem, ITerrain, IUser, LoadoutCardState

### Community 35 - "organizeCardImages.js"
Cohesion: 0.33
Nodes (9): copyCardBacks(), ensureDir(), extractCardNumber(), getCardType(), main(), organizeCardImages(), path, SOURCE_DIR (+1 more)

### Community 36 - "database-excel-integrity.test.js"
Cohesion: 0.24
Nodes (8): allSheetRows(), fs, getSheetRows(), loadWorkbook(), MANIFEST_PATH, path, SHEET_TO_TYPE, XLSX_PATH

### Community 37 - "bugs.tsx"
Cohesion: 0.22
Nodes (6): Bug, Props, AdminBugsPage(), Bug, getServerSideProps(), Props

### Community 38 - "ContentTable.tsx"
Cohesion: 0.25
Nodes (7): AdminComment, AdminDeck, COMMENT_COLUMNS, ContentTable(), DECK_COLUMNS, deleteButton(), Props

### Community 39 - "CardPopularity.tsx"
Cohesion: 0.25
Nodes (8): CARD_TYPES, CardPopularity(), CardPopularityProps, CardPopularityResponse, formatCardType(), PopularCard, PopularCardRow, SORT_OPTIONS

### Community 40 - "DeckStatsBar.tsx"
Cohesion: 0.28
Nodes (8): BPBreakdown, computeBPBreakdown(), computeWeaponAttributes(), DeckStatsBar(), DeckStatsBarProps, SEGMENT_CONFIG, SkillRankAllocation, WeaponAttributeCounts

### Community 42 - "seed-precons.js"
Cohesion: 0.28
Nodes (8): fs, importDeck(), main(), path, PRECONS_DIR, prisma, { PrismaClient }, resolveCard()

### Community 43 - "applyExtractedText.js"
Cohesion: 0.22
Nodes (8): extracted, EXTRACTED_PATH, fs, path, SHEET_MAP, workbook, XLSX, XLSX_PATH

### Community 44 - "check-license.js"
Cohesion: 0.33
Nodes (8): fetchValidation(), fs, http, https, main(), readCache(), writeCache(), writeStatus()

### Community 45 - "analytics-trends.test.js"
Cohesion: 0.25
Nodes (3): { createMocks }, mockPrisma, VALID_DECK

### Community 46 - "clearGenericAttackEffects.js"
Cohesion: 0.25
Nodes (7): cardNumberCol, effectCol, path, rows, workbook, XLSX, xlsxPath

### Community 47 - "admin-middleware.test.js"
Cohesion: 0.33
Nodes (4): config, middleware(), { getToken }, { middleware }

### Community 48 - "seed.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, SEEDS_PATH

### Community 49 - "applyFlavorTextFixes.js"
Cohesion: 0.29
Nodes (6): extracted, EXTRACTED_PATH, fs, path, review, REVIEW_PATH

### Community 50 - "auth.d.ts"
Cohesion: 0.33
Nodes (5): JWT, next-auth, next-auth/jwt, Session, User

### Community 51 - "Comment.tsx"
Cohesion: 0.40
Nodes (5): Comment(), CommentData, CommentProps, CommentUser, formatDate()

### Community 52 - "CommentSection.tsx"
Cohesion: 0.33
Nodes (4): CommentData, CommentSectionProps, CommentsResponse, CommentUser

### Community 53 - "docker-entrypoint.sh"
Cohesion: 0.47
Nodes (3): init_mysql(), docker-entrypoint.sh script, write_env_file()

### Community 54 - "content.tsx"
Cohesion: 0.33
Nodes (4): AdminComment, AdminDeck, getServerSideProps(), Props

### Community 55 - "activity-api.test.js"
Cohesion: 0.33
Nodes (3): { createMocks }, mockPrisma, VALID_DECK

### Community 56 - "search-decks-api.test.js"
Cohesion: 0.33
Nodes (3): { createMocks }, mockPrisma, VALID_DECK

### Community 57 - "admin-users-api.test.js"
Cohesion: 0.33
Nodes (3): { createMocks }, { getToken }, mockPrisma

### Community 58 - "draft-persistence.test.js"
Cohesion: 0.33
Nodes (3): mockBusPublish, mockRouter, mockSession

### Community 59 - "ShareDialog.tsx"
Cohesion: 0.40
Nodes (3): SHARE_PLATFORMS, ShareDialogProps, SharePlatform

### Community 60 - "account.tsx"
Cohesion: 0.50
Nodes (4): AccountPage(), AccountPageProps, getCroppedImg(), getServerSideProps()

### Community 62 - "seed-admin.js"
Cohesion: 0.40
Nodes (3): bcrypt, prisma, { PrismaClient }

### Community 63 - "extractPdfText.mjs"
Cohesion: 0.40
Nodes (3): args, __dirname, __filename

### Community 64 - "admin-bugs-logs-api.test.js"
Cohesion: 0.40
Nodes (4): { createMocks }, { getToken }, mockPrisma, SAMPLE_BUGS

### Community 65 - "admin-utils.test.js"
Cohesion: 0.40
Nodes (4): { createMocks }, { getToken }, mockPrisma, { requireAdmin, writeAdminLog }

### Community 66 - "jest.config.js"
Cohesion: 0.50
Nodes (3): createJestConfig, customJestConfig, nextJest

### Community 70 - "admin-content-api.test.js"
Cohesion: 0.50
Nodes (3): { createMocks }, { getToken }, mockPrisma

## Knowledge Gaps
- **361 isolated node(s):** `{ createMocks }`, `{ getToken }`, `prisma`, `bcrypt`, `CURRENT_USER` (+356 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getServerSideProps()` connect `[id].tsx` to `prisma.ts`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Why does `getServerSideProps()` connect `content.tsx` to `prisma.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Why does `ICardWithType` connect `BuildTab.tsx` to `BotsAndAcesCard.tsx`, `parseRequestBody`, `app.interface.ts`, `exportUtils.ts`, `clientDeckValidation.ts`, `deck-builder.tsx`, `CardType`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **What connects `{ createMocks }`, `{ getToken }`, `prisma` to the rest of the system?**
  _361 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `exportUtils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05017543859649123 - nodes in this community are weakly interconnected._
- **Should `parseRequestBody` be split into smaller, more focused modules?**
  _Cohesion score 0.057539682539682536 - nodes in this community are weakly interconnected._
- **Should `deckValidation.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06830601092896176 - nodes in this community are weakly interconnected._