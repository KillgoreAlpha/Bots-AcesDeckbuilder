# Graph Report - .  (2026-07-09)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 1161 nodes · 1970 edges · 100 communities (86 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a22f4665`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- exportUtils.ts
- parseRequestBody
- CardImage.tsx
- devDependencies
- dependencies
- _app.tsx
- deck-builder.tsx
- index.tsx
- clientDeckValidation.ts
- deckValidation.ts
- requireAdmin
- app.interface.ts
- index.tsx
- BuildTab.tsx
- prisma.ts
- compareUtils.ts
- database-to-json.js
- compilerOptions
- deckRules.ts
- upload-avatar.ts
- index.tsx
- manifest.json
- migrateCardImages.js
- [id].tsx
- WeaponSystemGroup.tsx
- docker-test.sh
- detectFlavorText.js
- docker-test.ps1
- extractCardText.js
- support-unit-loadout.test.js
- index.tsx
- index.tsx
- DeckCard
- extractCardNames.js
- parseErrorMessage
- DeckStats.tsx
- BotsAndAcesCard.tsx
- deck-validation-comprehensive.test.js
- server.js
- deploy
- CopyLimitDisplay.tsx
- package.json
- organizeCardImages.js
- database-excel-integrity.test.js
- bugs.tsx
- ContentTable.tsx
- CardPopularity.tsx
- [...nextauth].ts
- seed-precons.js
- applyExtractedText.js
- check-license.js
- SkillRankTracker.tsx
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
- ExtrasTab.tsx
- ShareDialog.tsx
- account.tsx
- signup-api.test.js
- seed-admin.js
- admin-bugs-logs-api.test.js
- admin-utils.test.js
- jest.config.js
- [...path].ts
- error.tsx
- admin-content-api.test.js
- BuildPointBudget.tsx
- signup.tsx
- analytics-cron.sh
- .eslintrc.json
- next.config.js
- sw.js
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
10. `getCardImagePath()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `DeckStatsBarProps` --references--> `DeckCard`  [EXTRACTED]
  components/deck-builder/DeckStatsBar.tsx → lib/clientDeckValidation.ts
- `WizardConfirmPayload` --references--> `WeaponSystem`  [EXTRACTED]
  components/deck-builder/WeaponSystemWizard.tsx → interfaces/app.interface.ts
- `IClientDeckCard` --inherits--> `ICardWithType`  [EXTRACTED]
  lib/clientDeckValidation.ts → interfaces/app.interface.ts
- `AdminBugsPage()` --calls--> `parseErrorMessage()`  [EXTRACTED]
  pages/admin/bugs.tsx → lib/adminApi.ts
- `exportDeckAsPDF()` --references--> `jspdf`  [EXTRACTED]
  lib/exportUtils.ts → package.json

## Import Cycles
- None detected.

## Communities (100 total, 14 thin omitted)

### Community 0 - "exportUtils.ts"
Cohesion: 0.05
Nodes (51): PersistentHeader(), PersistentHeaderProps, WeaponSystemWizard(), WizardConfirmPayload, WizardStep, EXPORT_FORMAT_BY_ID, EXPORT_FORMATS, ExportFormat (+43 more)

### Community 1 - "parseRequestBody"
Cohesion: 0.05
Nodes (38): parseRequestBody(), CardType, findCardByNumber(), getAllCards(), getCardByTypeAndId(), getCardCount(), getCardCountByType(), getCardsByType() (+30 more)

### Community 2 - "CardImage.tsx"
Cohesion: 0.07
Nodes (30): TerrainTab(), TerrainTabProps, CardImage(), CardImageBackground(), CardImageProps, SimpleCardImage(), Deck(), ITerrainCard (+22 more)

### Community 3 - "devDependencies"
Cohesion: 0.06
Nodes (33): devDependencies, @anthropic-ai/sdk, eslint, eslint-config-next, jest, jest-environment-jsdom, node-mocks-http, postcss (+25 more)

### Community 4 - "dependencies"
Cohesion: 0.06
Nodes (30): Login(), dependencies, a11y-dialog, bcryptjs, classnames, html-to-image, jspdf, jspdf-autotable (+22 more)

### Community 5 - "_app.tsx"
Cohesion: 0.09
Nodes (19): LicenseWarningBanner(), Layout(), WIDTH_CLASSES, Footer(), Header(), NAV_LINKS, NavLink, BeforeInstallPromptEvent (+11 more)

### Community 6 - "deck-builder.tsx"
Cohesion: 0.13
Nodes (25): BPBreakdown, computeBPBreakdown(), computeWeaponAttributes(), DeckStatsBar(), DeckStatsBarProps, SEGMENT_CONFIG, SkillRankAllocation, WeaponAttributeCounts (+17 more)

### Community 7 - "index.tsx"
Cohesion: 0.12
Nodes (22): matchesQuery(), ParsedQuery, parseQuery(), SEARCH_HELP_ROWS, getSubtypeTags(), getSubtypeTagStyle(), formatRelativeTime(), RelativeTimeOptions (+14 more)

### Community 8 - "clientDeckValidation.ts"
Cohesion: 0.11
Nodes (17): calculateTotalBuildPoints(), countCardCopies(), countPilotDeckCards(), countSubSystemsByType(), countWeaponsDeckCards(), IClientDeckCard, validateAmmoRequirements(), validateArmorStacks() (+9 more)

### Community 9 - "deckValidation.ts"
Cohesion: 0.17
Nodes (23): getCardFromDeckCard, getDeckRulesForFormat(), buildCardByNameLookup(), buildWeaponQuantityByNameLookup(), canAddCardToDeck(), countCardCopies(), countDeckCards(), countPilotDeckCards() (+15 more)

### Community 10 - "requireAdmin"
Cohesion: 0.21
Nodes (13): requireAdmin(), writeAdminLog(), handler(), handler(), handler(), handler(), handler(), handler() (+5 more)

### Community 11 - "app.interface.ts"
Cohesion: 0.27
Nodes (9): RANK_BADGE_CLASSES, ICard, ICardBase, IDeckCard, ISkill, ISubSystem, ITerrain, IUser (+1 more)

### Community 12 - "index.tsx"
Cohesion: 0.09
Nodes (18): AnalyticsPageProps, GLOBAL_STAT_CARDS, GlobalStatCard, GlobalStatCardView, MostLikedDeck, MostLikedDeckRow, RecentDeck, RecentDeckRow (+10 more)

### Community 13 - "BuildTab.tsx"
Cohesion: 0.18
Nodes (16): ActiveView, BuildTabProps, DeckStats, CardBrowserGrid(), CardBrowserGridProps, CardFilterSidebar(), CardFilterSidebarProps, DeckValidationStatus() (+8 more)

### Community 15 - "compareUtils.ts"
Cohesion: 0.18
Nodes (17): calculateCardOverlap(), calculateStatistics(), CardComparison, compareDecks(), ComparisonResult, ComparisonStatistics, Deck, DeckCard (+9 more)

### Community 16 - "database-to-json.js"
Cohesion: 0.15
Nodes (14): args, convert(), fs, mapAttack(), mapExtra(), mapSkill(), mapSubSystem(), mapTerrain() (+6 more)

### Community 17 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowJs, esModuleInterop, forceConsistentCasingInFileNames, incremental, isolatedModules, jsx, lib (+9 more)

### Community 18 - "deckRules.ts"
Cohesion: 0.15
Nodes (13): IPilotLevelSelectorProps, PilotLevelSelector(), SKILL_RANK_COLORS, CardCopyCount, DeckBuildingRules, DeckValidationResult, DEFAULT_DECK_RULES, getSkillRanksForLevel() (+5 more)

### Community 19 - "upload-avatar.ts"
Cohesion: 0.24
Nodes (9): AVATAR_EXTENSIONS, AVATAR_MIME_EXTENSIONS, getAvatarPath(), getAvatarsDir(), handler(), config, handler(), { getToken } (+1 more)

### Community 20 - "index.tsx"
Cohesion: 0.14
Nodes (13): ActiveBuilder, ACTIVITY_RENDERERS, ActivityFeedPage(), ActivityFeedProps, ActivityItem, activityKey(), ActivityType, CommentActivity (+5 more)

### Community 21 - "manifest.json"
Cohesion: 0.13
Nodes (14): background_color, categories, description, display, icons, name, orientation, prefer_related_applications (+6 more)

### Community 22 - "migrateCardImages.js"
Cohesion: 0.20
Nodes (14): BASE_URLS, createDirectoryStructure(), DIRECTORIES, downloadImage(), fetchCardList(), fetchUrl(), getCardTypeDirectory(), http (+6 more)

### Community 23 - "[id].tsx"
Cohesion: 0.16
Nodes (10): Column, DataTable(), DataTableProps, DataTableRow, CommentRow, DECK_COLUMNS, DeckRow, getServerSideProps() (+2 more)

### Community 24 - "WeaponSystemGroup.tsx"
Cohesion: 0.21
Nodes (11): CompoundVariableTab(), DeckCardRow(), DeckCardRowProps, WeaponSystemGroup(), WeaponSystemGroupProps, CardTooltipContext, CardTooltipContextValue, CardTooltipProvider() (+3 more)

### Community 25 - "docker-test.sh"
Cohesion: 0.45
Nodes (13): run_all_tests(), docker-test.sh script, cleanup(), log_error(), log_info(), log_warning(), test_build(), test_security() (+5 more)

### Community 26 - "detectFlavorText.js"
Cohesion: 0.19
Nodes (12): data, extractFlavorParagraphs(), extractTrailingFlavor(), fs, hasRulesText(), INPUT_PATH, mixedCount, OUTPUT_PATH (+4 more)

### Community 27 - "docker-test.ps1"
Cohesion: 0.41
Nodes (12): Cleanup(), Log-Error(), Log-Info(), Log-Warning(), Test-Build(), Test-Security(), Run-AllTests(), Test-DockerCompose() (+4 more)

### Community 28 - "extractCardText.js"
Cohesion: 0.19
Nodes (12): Anthropic, CARD_TYPES, client, extractText(), findImage(), fs, IMAGE_BASE, main() (+4 more)

### Community 29 - "support-unit-loadout.test.js"
Cohesion: 0.15
Nodes (11): allDeckCards, beamFunnel, beamRifle, beamSword, coilBit, emptySlot, { getEligibleCards, syncSupportUnitSlots }, movementThrusters (+3 more)

### Community 30 - "index.tsx"
Cohesion: 0.17
Nodes (8): ACTION_LABELS, LogEntry, Props, getServerSideProps(), LogEntry, NAV, Props, Stats

### Community 31 - "index.tsx"
Cohesion: 0.18
Nodes (9): AdminUser, Props, UserRow, AdminUser, AdminUsersPage(), getPageEntries(), getServerSideProps(), PageEntry (+1 more)

### Community 32 - "DeckCard"
Cohesion: 0.36
Nodes (9): CompoundVariableTabProps, DeckInfoTab(), DeckInfoTabProps, SubunitTabProps, WeaponSystemWizardProps, SupportUnitSlotState, WeaponSystem, DeckCard (+1 more)

### Community 33 - "extractCardNames.js"
Cohesion: 0.21
Nodes (11): Anthropic, CARD_DIRS, client, extractCardName(), fs, getCardImages(), IMAGE_BASE, main() (+3 more)

### Community 34 - "parseErrorMessage"
Cohesion: 0.29
Nodes (7): del(), Modal, post(), Props, UserActions(), parseErrorMessage(), { parseErrorMessage }

### Community 35 - "DeckStats.tsx"
Cohesion: 0.22
Nodes (8): CardTypeStats, DeckAnalytics, DeckStatsProps, PopularCard, SimilarDeck, SIZE_CLASSES, StatBlock(), StatBlockProps

### Community 36 - "BotsAndAcesCard.tsx"
Cohesion: 0.25
Nodes (8): BotsAndAcesCard, BotsAndAcesCardImpl(), CARD_TYPE_CONFIG, CardTypeConfig, getCardTypeColor(), getCardTypeLabel(), IBotsAndAcesCardProps, TooltipCard

### Community 37 - "deck-validation-comprehensive.test.js"
Cohesion: 0.22
Nodes (8): getCardCost(), calculateDeckBuildPoints(), getCardBuildPoints(), mockPrisma, {
  validateDeck,
  validateSkillRanks,
  canAddCardToDeck,
  getCardBuildPoints,
  generateWeaponsDeckAutoCards,
  getGrantedSpecialAttacks,
  calculateDeckBuildPoints,
  countPilotDeckCards,
  countCardCopies,
  updateDeckStatistics,
  validateSubSystemRequirements
}, { getCardBuildPoints, calculateDeckBuildPoints }, prisma, { PrismaClient }

### Community 38 - "server.js"
Cohesion: 0.20
Nodes (9): app, Database, daysRemaining(), db, express, formatLicense(), fs, path (+1 more)

### Community 39 - "deploy"
Cohesion: 0.18
Nodes (10): build, builder, dockerfilePath, deploy, healthcheckPath, healthcheckTimeout, restartPolicyMaxRetries, restartPolicyType (+2 more)

### Community 40 - "CopyLimitDisplay.tsx"
Cohesion: 0.33
Nodes (9): AlertTriangle(), CheckCircle(), CopyLimitDisplay(), CopyLimitDisplayProps, CopyLimitInfo, getCardTypeLabel(), getCopyLimitReason(), getCopyLimitStatus() (+1 more)

### Community 41 - "package.json"
Cohesion: 0.20
Nodes (9): dependencies, better-sqlite3, express, main, name, private, scripts, start (+1 more)

### Community 42 - "organizeCardImages.js"
Cohesion: 0.33
Nodes (9): copyCardBacks(), ensureDir(), extractCardNumber(), getCardType(), main(), organizeCardImages(), path, SOURCE_DIR (+1 more)

### Community 43 - "database-excel-integrity.test.js"
Cohesion: 0.24
Nodes (8): allSheetRows(), fs, getSheetRows(), loadWorkbook(), MANIFEST_PATH, path, SHEET_TO_TYPE, XLSX_PATH

### Community 44 - "bugs.tsx"
Cohesion: 0.22
Nodes (6): Bug, Props, AdminBugsPage(), Bug, getServerSideProps(), Props

### Community 45 - "ContentTable.tsx"
Cohesion: 0.25
Nodes (7): AdminComment, AdminDeck, COMMENT_COLUMNS, ContentTable(), DECK_COLUMNS, deleteButton(), Props

### Community 46 - "CardPopularity.tsx"
Cohesion: 0.25
Nodes (8): CARD_TYPES, CardPopularity(), CardPopularityProps, CardPopularityResponse, formatCardType(), PopularCard, PopularCardRow, SORT_OPTIONS

### Community 48 - "seed-precons.js"
Cohesion: 0.28
Nodes (8): fs, importDeck(), main(), path, PRECONS_DIR, prisma, { PrismaClient }, resolveCard()

### Community 49 - "applyExtractedText.js"
Cohesion: 0.22
Nodes (8): extracted, EXTRACTED_PATH, fs, path, SHEET_MAP, workbook, XLSX, XLSX_PATH

### Community 50 - "check-license.js"
Cohesion: 0.33
Nodes (8): fetchValidation(), fs, http, https, main(), readCache(), writeCache(), writeStatus()

### Community 51 - "SkillRankTracker.tsx"
Cohesion: 0.32
Nodes (6): ISkillRankTrackerProps, RANK_COLORS, SkillRankTracker(), SkillRankAllocation, mockRouter, mockSession

### Community 52 - "analytics-trends.test.js"
Cohesion: 0.25
Nodes (3): { createMocks }, mockPrisma, VALID_DECK

### Community 53 - "clearGenericAttackEffects.js"
Cohesion: 0.25
Nodes (7): cardNumberCol, effectCol, path, rows, workbook, XLSX, xlsxPath

### Community 54 - "admin-middleware.test.js"
Cohesion: 0.33
Nodes (4): config, middleware(), { getToken }, { middleware }

### Community 55 - "seed.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, SEEDS_PATH

### Community 56 - "applyFlavorTextFixes.js"
Cohesion: 0.29
Nodes (6): extracted, EXTRACTED_PATH, fs, path, review, REVIEW_PATH

### Community 57 - "auth.d.ts"
Cohesion: 0.33
Nodes (5): JWT, next-auth, next-auth/jwt, Session, User

### Community 58 - "Comment.tsx"
Cohesion: 0.40
Nodes (5): Comment(), CommentData, CommentProps, CommentUser, formatDate()

### Community 59 - "CommentSection.tsx"
Cohesion: 0.33
Nodes (4): CommentData, CommentSectionProps, CommentsResponse, CommentUser

### Community 60 - "docker-entrypoint.sh"
Cohesion: 0.47
Nodes (3): init_mysql(), docker-entrypoint.sh script, write_env_file()

### Community 61 - "content.tsx"
Cohesion: 0.33
Nodes (4): AdminComment, AdminDeck, getServerSideProps(), Props

### Community 62 - "activity-api.test.js"
Cohesion: 0.33
Nodes (3): { createMocks }, mockPrisma, VALID_DECK

### Community 63 - "search-decks-api.test.js"
Cohesion: 0.33
Nodes (3): { createMocks }, mockPrisma, VALID_DECK

### Community 64 - "admin-users-api.test.js"
Cohesion: 0.33
Nodes (3): { createMocks }, { getToken }, mockPrisma

### Community 65 - "draft-persistence.test.js"
Cohesion: 0.33
Nodes (3): mockBusPublish, mockRouter, mockSession

### Community 66 - "ExtrasTab.tsx"
Cohesion: 0.19
Nodes (11): BuildTab(), ExtrasTab(), ExtrasTabProps, MergedExtra, useExtrasCatalog(), IExtra, BASE_CARD_NUMBERS, computeRequiredExtras() (+3 more)

### Community 67 - "ShareDialog.tsx"
Cohesion: 0.40
Nodes (3): SHARE_PLATFORMS, ShareDialogProps, SharePlatform

### Community 68 - "account.tsx"
Cohesion: 0.50
Nodes (4): AccountPage(), AccountPageProps, getCroppedImg(), getServerSideProps()

### Community 70 - "seed-admin.js"
Cohesion: 0.40
Nodes (3): bcrypt, prisma, { PrismaClient }

### Community 71 - "admin-bugs-logs-api.test.js"
Cohesion: 0.40
Nodes (4): { createMocks }, { getToken }, mockPrisma, SAMPLE_BUGS

### Community 72 - "admin-utils.test.js"
Cohesion: 0.40
Nodes (4): { createMocks }, { getToken }, mockPrisma, { requireAdmin, writeAdminLog }

### Community 73 - "jest.config.js"
Cohesion: 0.50
Nodes (3): createJestConfig, customJestConfig, nextJest

### Community 76 - "admin-content-api.test.js"
Cohesion: 0.50
Nodes (3): { createMocks }, { getToken }, mockPrisma

## Knowledge Gaps
- **456 isolated node(s):** `extends`, `{ createMocks }`, `{ getToken }`, `prisma`, `bcrypt` (+451 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `devDependencies`, `BuildTab.tsx`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Why does `prisma` connect `devDependencies` to `prisma.ts`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **What connects `extends`, `{ createMocks }`, `{ getToken }` to the rest of the system?**
  _456 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `exportUtils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05251141552511415 - nodes in this community are weakly interconnected._
- **Should `parseRequestBody` be split into smaller, more focused modules?**
  _Cohesion score 0.05273937532002048 - nodes in this community are weakly interconnected._
- **Should `CardImage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06821480406386067 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._