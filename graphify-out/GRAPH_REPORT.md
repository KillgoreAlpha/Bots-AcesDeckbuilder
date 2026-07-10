# Graph Report - Bots-AcesDeckbuilder  (2026-07-10)

## Corpus Check
- 246 files · ~379,855 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1352 nodes · 2160 edges · 123 communities (109 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dfe9da14`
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
- app.interface.ts
- deck-builder.tsx
- server.js
- deploy
- BotsAndAcesCard.tsx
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
- WeaponSystemWizard.tsx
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
- WeaponSystemGroup.tsx
- ShareDialog.tsx
- account.tsx
- signup-api.test.js
- seed-admin.js
- admin-bugs-logs-api.test.js
- ExportMenu.tsx
- jest.config.js
- [...path].ts
- error.tsx
- admin-content-api.test.js
- [id].tsx
- extractPdfText.mjs
- signup.tsx
- analytics-cron.sh
- .eslintrc.json
- next.config.js
- DeckStatsBar.tsx
- sw.js
- download-cards.sh script
- start-app.sh
- window.d.ts
- scripts
- deck-export-api.test.js
- export-utils.test.js
- weapon-system-wizard.test.js
- admin-utils.test.js
- package.json
- 🔄 Maintenance Going Forward
- forgot-password.ts
- Docker Database Setup Guide
- install-viewers-graph-hook.sh
- Bots and Aces Card Images Setup Guide
- Docker Build and Database Seeding Test - Complete
- Kubernetes Deployment
- Bots and Aces Deckbuilder
- Project Organization Complete ✅
- ✅ Files Organized
- 🏗️ Project Status After Organization
- 🎯 Phase 5 Sprint 6 Achievements
- 🎓 Using the New Structure
- 📞 Next Steps
- 🎯 Organization Summary
- 📚 Documentation Highlights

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
- `AdminBugsPage()` --calls--> `parseErrorMessage()`  [EXTRACTED]
  pages/admin/bugs.tsx → lib/adminApi.ts
- `exportDeckAsPDF()` --references--> `jspdf`  [EXTRACTED]
  lib/exportUtils.ts → package.json
- `exportDeckAsImagesZip()` --references--> `jszip`  [EXTRACTED]
  lib/exportUtils.ts → package.json
- `Consumer()` --calls--> `useCardTooltip()`  [EXTRACTED]
  __tests__/card-tooltip.test.js → components/ui/CardTooltip.tsx

## Import Cycles
- None detected.

## Communities (123 total, 14 thin omitted)

### Community 0 - "exportUtils.ts"
Cohesion: 0.19
Nodes (17): getCardFromDeckCard(), BASE_EXTRAS, buildDeckExportData(), buildExtraImageList(), CardImageData, downloadDeckAsCSV(), downloadDeckAsJSON(), downloadDeckAsText() (+9 more)

### Community 1 - "parseRequestBody"
Cohesion: 0.14
Nodes (15): parseRequestBody(), DECK_CARD_RELATIONS, handler(), handler(), handler(), handler(), handler(), handler() (+7 more)

### Community 2 - "CardImage.tsx"
Cohesion: 0.19
Nodes (8): Deck(), IDeck, IDeckListingPageProps, IDeckListProps, IHomeProps, IUserDeckProps, IDeckProps, DECK_CARD_LIST_RELATIONS

### Community 3 - "devDependencies"
Cohesion: 0.06
Nodes (33): devDependencies, @anthropic-ai/sdk, eslint, eslint-config-next, jest, jest-environment-jsdom, node-mocks-http, postcss (+25 more)

### Community 4 - "dependencies"
Cohesion: 0.06
Nodes (29): dependencies, bcryptjs, classnames, html-to-image, jspdf, jspdf-autotable, jszip, lodash (+21 more)

### Community 5 - "_app.tsx"
Cohesion: 0.08
Nodes (21): LicenseWarningBanner(), Layout(), WIDTH_CLASSES, Footer(), Header(), NAV_LINKS, NavLink, BeforeInstallPromptEvent (+13 more)

### Community 6 - "deck-builder.tsx"
Cohesion: 0.12
Nodes (24): ActiveView, BuildTab(), DeckStats, CardBrowserGrid(), CardFilterSidebar(), CardFilterSidebarProps, ExtrasTab(), ExtrasTabProps (+16 more)

### Community 7 - "index.tsx"
Cohesion: 0.12
Nodes (21): ParsedQuery, parseQuery(), SEARCH_HELP_ROWS, getSubtypeTags(), getSubtypeTagStyle(), formatRelativeTime(), RelativeTimeOptions, buildQueryString() (+13 more)

### Community 8 - "clientDeckValidation.ts"
Cohesion: 0.12
Nodes (15): calculateTotalBuildPoints(), countCardCopies(), countPilotDeckCards(), countSubSystemsByType(), countWeaponsDeckCards(), validateAmmoRequirements(), validateArmorStacks(), validateBitsAndFunnelRequirements() (+7 more)

### Community 9 - "deckValidation.ts"
Cohesion: 0.13
Nodes (32): getCardFromDeckCard, getCardCost(), getDeckRulesForFormat(), getPilotLevelCost(), buildCardByNameLookup(), buildWeaponQuantityByNameLookup(), calculateDeckBuildPoints(), canAddCardToDeck() (+24 more)

### Community 10 - "requireAdmin"
Cohesion: 0.16
Nodes (17): requireAdmin(), writeAdminLog(), handler(), handler(), handler(), handler(), handler(), handler() (+9 more)

### Community 11 - "app.interface.ts"
Cohesion: 0.32
Nodes (6): ISkillRankTrackerProps, RANK_COLORS, SkillRankTracker(), SkillRankAllocation, mockRouter, mockSession

### Community 12 - "index.tsx"
Cohesion: 0.09
Nodes (18): AnalyticsPageProps, GLOBAL_STAT_CARDS, GlobalStatCard, GlobalStatCardView, MostLikedDeck, MostLikedDeckRow, RecentDeck, RecentDeckRow (+10 more)

### Community 13 - "BuildTab.tsx"
Cohesion: 0.20
Nodes (17): ICard, CARD_TABLE_FETCHERS, CardType, findCardByNumber(), getAllCards(), getCachedTable(), getCardByTypeAndId(), getCardCount() (+9 more)

### Community 14 - "prisma.ts"
Cohesion: 0.08
Nodes (3): cardListSelect, globalForPrisma, resend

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
Cohesion: 0.19
Nodes (11): IPilotLevelSelectorProps, PilotLevelSelector(), SKILL_RANK_COLORS, CardCopyCount, DeckBuildingRules, DeckValidationResult, DEFAULT_DECK_RULES, getSkillRanksForLevel() (+3 more)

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
Cohesion: 0.40
Nodes (5): Graphify, Knowledge Graph, Obsidian, Understand-Anything, Wiki Vault (claude-obsidian)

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
Cohesion: 0.12
Nodes (26): CompoundVariableTab(), CompoundVariableTabProps, DeckInfoTab(), DeckInfoTabProps, SubunitTab(), SubunitTabProps, WeaponSystemGroupProps, WeaponSystemWizard() (+18 more)

### Community 33 - "extractCardNames.js"
Cohesion: 0.21
Nodes (11): Anthropic, CARD_DIRS, client, extractCardName(), fs, getCardImages(), IMAGE_BASE, main() (+3 more)

### Community 34 - "parseErrorMessage"
Cohesion: 0.29
Nodes (7): del(), Modal, post(), Props, UserActions(), parseErrorMessage(), { parseErrorMessage }

### Community 35 - "DeckStats.tsx"
Cohesion: 0.22
Nodes (8): CardTypeStats, DeckAnalytics, DeckStatsProps, PopularCard, SimilarDeck, SIZE_CLASSES, StatBlock(), StatBlockProps

### Community 36 - "app.interface.ts"
Cohesion: 0.18
Nodes (13): MergedExtra, ICardBase, IDeckCard, IExtra, ISkill, ITerrain, IUser, LoadoutCardState (+5 more)

### Community 37 - "deck-builder.tsx"
Cohesion: 0.25
Nodes (12): CardImage(), CardImageProps, CARD_IMAGE_SIZES, CardImageSize, getCardImagePath(), getCardImagePathsWithFallbacks(), getCardImageSizes(), getCardTypeDirectory() (+4 more)

### Community 38 - "server.js"
Cohesion: 0.20
Nodes (9): app, Database, daysRemaining(), db, express, formatLicense(), fs, path (+1 more)

### Community 39 - "deploy"
Cohesion: 0.18
Nodes (10): build, builder, dockerfilePath, deploy, healthcheckPath, healthcheckTimeout, restartPolicyMaxRetries, restartPolicyType (+2 more)

### Community 40 - "BotsAndAcesCard.tsx"
Cohesion: 0.21
Nodes (14): BuildTabProps, CardBrowserGridProps, BotsAndAcesCard, BotsAndAcesCardImpl(), CARD_TYPE_CONFIG, CardTypeConfig, getCardTypeColor(), getCardTypeLabel() (+6 more)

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

### Community 51 - "WeaponSystemWizard.tsx"
Cohesion: 0.42
Nodes (7): exportDeckAsText(), compoundSubWeaponCost(), effectiveSystemBP(), SystemForBP, variableSubWeaponDiscount(), WeaponForBP, { compoundSubWeaponCost, variableSubWeaponDiscount, effectiveSystemBP }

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

### Community 66 - "WeaponSystemGroup.tsx"
Cohesion: 0.25
Nodes (10): DeckCardRow(), DeckCardRowProps, RANK_BADGE_CLASSES, WeaponSystemGroup(), CardTooltipContext, CardTooltipContextValue, CardTooltipProvider(), useCardTooltip() (+2 more)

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

### Community 72 - "ExportMenu.tsx"
Cohesion: 0.24
Nodes (10): PersistentHeader(), PersistentHeaderProps, EXPORT_FORMAT_BY_ID, EXPORT_FORMATS, ExportFormat, ExportFormatConfig, ExportMenu(), ExportMenuProps (+2 more)

### Community 73 - "jest.config.js"
Cohesion: 0.50
Nodes (3): createJestConfig, customJestConfig, nextJest

### Community 76 - "admin-content-api.test.js"
Cohesion: 0.50
Nodes (3): { createMocks }, { getToken }, mockPrisma

### Community 77 - "[id].tsx"
Cohesion: 0.18
Nodes (6): LikeButtonProps, getSystemCardNumber(), DeckListing(), WeaponSystemCardProps, mockDeck, ownDeck

### Community 79 - "extractPdfText.mjs"
Cohesion: 0.25
Nodes (5): handler(), ImportCardEntry, resolveCard(), { getToken }, mockPrisma

### Community 88 - "DeckStatsBar.tsx"
Cohesion: 0.28
Nodes (8): BPBreakdown, computeBPBreakdown(), computeWeaponAttributes(), DeckStatsBar(), DeckStatsBarProps, SEGMENT_CONFIG, SkillRankAllocation, WeaponAttributeCounts

### Community 101 - "scripts"
Cohesion: 0.33
Nodes (5): TerrainTab(), TerrainTabProps, ITerrainCard, ITerrainSelectorProps, TerrainSelector()

### Community 102 - "deck-export-api.test.js"
Cohesion: 0.25
Nodes (5): { buildDeckExportData }, { getToken }, mockPrisma, PRIVATE_DECK, PUBLIC_DECK

### Community 103 - "export-utils.test.js"
Cohesion: 0.25
Nodes (3): exportModule, { getCardFromDeckCard }, { getCardImagePath }

### Community 104 - "weapon-system-wizard.test.js"
Cohesion: 0.33
Nodes (5): bcrypt, { createMocks }, CURRENT_USER, { getToken }, prisma

### Community 105 - "admin-utils.test.js"
Cohesion: 0.60
Nodes (4): hsl_to_hex(), js_hash(), main(), Port of vault-dashboard.html's communityColor() hash, so every live     viewer a

### Community 106 - "package.json"
Cohesion: 0.50
Nodes (3): { createMocks }, { getToken }, mockPrisma

### Community 107 - "🔄 Maintenance Going Forward"
Cohesion: 0.67
Nodes (3): Adding New Documentation, 🔄 Maintenance Going Forward, Update Checklist

### Community 109 - "Docker Database Setup Guide"
Cohesion: 0.04
Nodes (47): 1. Container Initialization, 1. Database Seeding, 1. `docker-compose.dev.yml` - Development, 2. Database Wait, 2. `docker-compose.yml` - General Use, 2. Migration Strategy, 3. `docker-compose.production.yml` - Production, 3. Migration & Seeding (+39 more)

### Community 131 - "Bots and Aces Card Images Setup Guide"
Cohesion: 0.06
Nodes (34): 1. Basic Functionality Test, 1. Updated Image Library (`lib/cardImages.ts`), 2. Application Test, 2. Enhanced CardImage Component (`components/ui/CardImage.tsx`), 3. Performance Test, 3. Smart Card Type Detection, Alpha Set (A###), Beta Set (B###) (+26 more)

### Community 141 - "Docker Build and Database Seeding Test - Complete"
Cohesion: 0.06
Nodes (31): 1. `docker-entrypoint.sh`, 1. Docker System Cleanup ✅, 2. Docker Configuration Fixes ✅, 2. `Dockerfile`, 3. `docker-compose.dev.yml` (Already configured), 3. Fresh Docker Build ✅, 4. Container Startup and Database Seeding ✅, 5. Application Verification ✅ (+23 more)

### Community 206 - "Kubernetes Deployment"
Cohesion: 0.11
Nodes (18): 1. Build and Push Docker Image, 2. Create Secrets, 3. Update ConfigMap, 4. Update Deployment, 5. Update Ingress, 6. Run Database Migrations, 7. Deploy the Application, Clean Up (+10 more)

### Community 223 - "Bots and Aces Deckbuilder"
Cohesion: 0.13
Nodes (13): Bots and Aces Deckbuilder, Build the image locally (no cache), Card Images, Database, Docker Deployment, Environment Variables, Features, Local Development (+5 more)

### Community 282 - "Project Organization Complete ✅"
Cohesion: 0.15
Nodes (13): Code Quality, Deployment Checklist, 🚀 Deployment Readiness, Documentation, 💡 Key Improvements Made, 📁 New Directory Structure, 🎉 Organization Complete!, Overview (+5 more)

### Community 292 - "✅ Files Organized"
Cohesion: 0.25
Nodes (8): Created New, ✅ Files Organized, Moved to `/docs/archive` (10+ files), Moved to `/docs/deployment` (5 files), Moved to `/docs/guides` (8 files), Moved to `/docs/phases` (15 files), Moved to `/docs/sessions` (3 files), Moved to `/docs/sprints` (14 files)

### Community 407 - "🏗️ Project Status After Organization"
Cohesion: 0.50
Nodes (4): Build Status, Code Quality, 🏗️ Project Status After Organization, Test Status

### Community 408 - "🎯 Phase 5 Sprint 6 Achievements"
Cohesion: 0.50
Nodes (4): Build & Testing, Organization, 🎯 Phase 5 Sprint 6 Achievements, PWA Implementation

### Community 409 - "🎓 Using the New Structure"
Cohesion: 0.50
Nodes (4): For Deployment, For Developers, For Understanding Features, 🎓 Using the New Structure

### Community 410 - "📞 Next Steps"
Cohesion: 0.50
Nodes (4): Immediate (Complete Sprint 6), Medium Term (Phase 6), 📞 Next Steps, Short Term (Sprint 7)

### Community 411 - "🎯 Organization Summary"
Cohesion: 0.50
Nodes (4): 🎯 Organization Summary, Phase 1: Cache Cleanup, Phase 2: Fresh Build & Testing, Phase 3: Documentation Organization

### Community 420 - "📚 Documentation Highlights"
Cohesion: 0.67
Nodes (3): 📚 Documentation Highlights, New Documentation Index, Organization Benefits

## Knowledge Gaps
- **604 isolated node(s):** `extends`, `{ createMocks }`, `{ getToken }`, `prisma`, `bcrypt` (+599 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `devDependencies`, `_app.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Why does `prisma` connect `devDependencies` to `prisma.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **What connects `extends`, `{ createMocks }`, `{ getToken }` to the rest of the system?**
  _605 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `parseRequestBody` be split into smaller, more focused modules?**
  _Cohesion score 0.14153846153846153 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Should `_app.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08021390374331551 - nodes in this community are weakly interconnected._