# Graph Report - Bots-AcesDeckbuilder  (2026-07-14)

## Corpus Check
- 233 files · ~199,026 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1385 nodes · 2199 edges · 154 communities (110 shown, 44 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6252db5c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Docker Database Setup Guide
- _app.tsx
- Bots and Aces Card Images Setup Guide
- Docker Build and Database Seeding Test - Complete
- requireAdmin
- clientDeckValidation.ts
- exportUtils.ts
- BuildTab.tsx
- index.tsx
- app.interface.ts
- [id].tsx
- parseRequestBody
- deckValidation.ts
- compilerOptions
- deck-builder.tsx
- prisma.ts
- CompoundVariableTab.tsx
- CardImage.tsx
- index.tsx
- getCardBuildPoints
- cards.ts
- compareUtils.ts
- Kubernetes Deployment
- database-to-json.js
- upload-avatar.ts
- Bots and Aces Deckbuilder
- index.tsx
- migrateCardImages.js
- [id].tsx
- docker-test.sh
- deckRules.ts
- detectFlavorText.js
- docker-test.ps1
- extractCardText.js
- support-unit-loadout.test.js
- package.json
- index.tsx
- index.tsx
- ExportMenu.tsx
- deck-builder-ui.test.js
- extractCardNames.js
- devDependencies
- dependencies
- parseErrorMessage
- useExtrasCatalog.ts
- DeckStats.tsx
- canAddCardToDeck
- server.js
- pdf-parse
- deploy
- Project Organization Complete ✅
- organizeCardImages.js
- database-excel-integrity.test.js
- bugs.tsx
- ContentTable.tsx
- CardPopularity.tsx
- [...nextauth].ts
- import.ts
- seed-precons.js
- applyExtractedText.js
- check-license.js
- ✅ Files Organized
- scripts
- analytics-trends.test.js
- clearGenericAttackEffects.js
- deck-export-api.test.js
- export-utils.test.js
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
- account-update.test.js
- admin-users-api.test.js
- draft-persistence.test.js
- ShareDialog.tsx
- account.tsx
- signup-api.test.js
- seed-admin.js
- admin-bugs-logs-api.test.js
- deck-listing.test.js
- jest.config.js
- 🏗️ Project Status After Organization
- 🎯 Phase 5 Sprint 6 Achievements
- 🎓 Using the New Structure
- 📞 Next Steps
- 🎯 Organization Summary
- package.json
- [...path].ts
- error.tsx
- admin-content-api.test.js
- deck-delete-api.test.js
- CardFilterSidebar
- LikeButton.tsx
- .eslintrc.json
- 🔄 Maintenance Going Forward
- 💡 Key Improvements Made
- 🚀 Deployment Readiness
- signup.tsx
- extras-pdf.test.js
- analytics-cron.sh
- eslint-config-next
- html-to-image
- jest
- jest-environment-jsdom
- jspdf-autotable
- jszip
- lodash
- lru-cache
- next
- next.config.js
- node-mocks-http
- @prisma/client
- qrcode
- react-dom
- react-easy-crop
- react-json-tree
- sharp
- uid
- xlsx
- @playwright/test
- prisma
- tailwindcss
- @testing-library/dom
- @testing-library/jest-dom
- @testing-library/react
- @types/bcryptjs
- @types/jest
- @types/lodash
- @types/qrcode
- @types/react
- @types/react-dom
- typescript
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
- `IClientDeckCard` --inherits--> `ICardWithType`  [EXTRACTED]
  lib/clientDeckValidation.ts → interfaces/app.interface.ts
- `AdminBugsPage()` --calls--> `parseErrorMessage()`  [EXTRACTED]
  pages/admin/bugs.tsx → lib/adminApi.ts
- `DeckListing()` --calls--> `getSystemCardNumber()`  [EXTRACTED]
  pages/decks/[id].tsx → lib/weaponSystemBP.ts
- `Consumer()` --calls--> `useCardTooltip()`  [EXTRACTED]
  __tests__/card-tooltip.test.js → components/ui/CardTooltip.tsx

## Import Cycles
- None detected.

## Communities (154 total, 44 thin omitted)

### Community 0 - "Docker Database Setup Guide"
Cohesion: 0.04
Nodes (47): 1. Container Initialization, 1. Database Seeding, 1. `docker-compose.dev.yml` - Development, 2. Database Wait, 2. `docker-compose.yml` - General Use, 2. Migration Strategy, 3. `docker-compose.production.yml` - Production, 3. Migration & Seeding (+39 more)

### Community 1 - "_app.tsx"
Cohesion: 0.08
Nodes (22): a11y-dialog, LicenseWarningBanner(), Layout(), WIDTH_CLASSES, Footer(), Header(), NAV_LINKS, NavLink (+14 more)

### Community 2 - "Bots and Aces Card Images Setup Guide"
Cohesion: 0.06
Nodes (34): 1. Basic Functionality Test, 1. Updated Image Library (`lib/cardImages.ts`), 2. Application Test, 2. Enhanced CardImage Component (`components/ui/CardImage.tsx`), 3. Performance Test, 3. Smart Card Type Detection, Alpha Set (A###), Beta Set (B###) (+26 more)

### Community 3 - "Docker Build and Database Seeding Test - Complete"
Cohesion: 0.06
Nodes (31): 1. `docker-entrypoint.sh`, 1. Docker System Cleanup ✅, 2. Docker Configuration Fixes ✅, 2. `Dockerfile`, 3. `docker-compose.dev.yml` (Already configured), 3. Fresh Docker Build ✅, 4. Container Startup and Database Seeding ✅, 5. Application Verification ✅ (+23 more)

### Community 4 - "requireAdmin"
Cohesion: 0.16
Nodes (17): requireAdmin(), writeAdminLog(), handler(), handler(), handler(), handler(), handler(), handler() (+9 more)

### Community 5 - "clientDeckValidation.ts"
Cohesion: 0.12
Nodes (16): calculateTotalBuildPoints(), countCardCopies(), countPilotDeckCards(), countSubSystemsByType(), countWeaponsDeckCards(), IClientDeckCard, validateAmmoRequirements(), validateArmorStacks() (+8 more)

### Community 6 - "exportUtils.ts"
Cohesion: 0.17
Nodes (24): getCardFromDeckCard(), BASE_EXTRAS, buildDeckExportData(), buildExtraImageList(), CardImageData, downloadDeckAsCSV(), downloadDeckAsJSON(), downloadDeckAsText() (+16 more)

### Community 7 - "BuildTab.tsx"
Cohesion: 0.15
Nodes (21): ActiveView, BuildTab(), BuildTabProps, DeckStats, DeckCardRow(), DeckCardRowProps, ExtrasTab(), ExtrasTabProps (+13 more)

### Community 8 - "index.tsx"
Cohesion: 0.13
Nodes (20): BotsAndAcesCardImpl(), getCardTypeColor(), getCardTypeLabel(), getSubtypeTags(), getSubtypeTagStyle(), formatRelativeTime(), RelativeTimeOptions, buildQueryString() (+12 more)

### Community 9 - "app.interface.ts"
Cohesion: 0.18
Nodes (19): CardBrowserGrid(), CardBrowserGridProps, RANK_BADGE_CLASSES, BotsAndAcesCard, CARD_TYPE_CONFIG, CardTypeConfig, IBotsAndAcesCardProps, TooltipCard (+11 more)

### Community 10 - "[id].tsx"
Cohesion: 0.14
Nodes (10): Deck(), IDeck, IDeckListingPageProps, IDeckListProps, IHomeProps, IUserDeckProps, IDeckProps, DECK_CARD_LIST_RELATIONS (+2 more)

### Community 11 - "parseRequestBody"
Cohesion: 0.14
Nodes (15): parseRequestBody(), DECK_CARD_RELATIONS, handler(), handler(), handler(), handler(), handler(), handler() (+7 more)

### Community 12 - "deckValidation.ts"
Cohesion: 0.16
Nodes (23): getCardFromDeckCard, getDeckRulesForFormat(), getPilotLevelCost(), buildCardByNameLookup(), buildWeaponQuantityByNameLookup(), countCardCopies(), countDeckCards(), countPilotDeckCards() (+15 more)

### Community 13 - "compilerOptions"
Cohesion: 0.08
Nodes (25): dom, dom.iterable, esnext, next-env.d.ts, node_modules, **/*.ts, **/*.tsx, window.d.ts (+17 more)

### Community 14 - "deck-builder.tsx"
Cohesion: 0.14
Nodes (16): CardFilterSidebarProps, ActiveTab, TabBar(), TabBarProps, TABS, applyCardFilters(), CardFilters, DEFAULT_CARD_FILTERS (+8 more)

### Community 15 - "prisma.ts"
Cohesion: 0.08
Nodes (3): cardListSelect, globalForPrisma, resend

### Community 16 - "CompoundVariableTab.tsx"
Cohesion: 0.15
Nodes (15): CompoundVariableTab(), CompoundVariableTabProps, DeckInfoTab(), DeckInfoTabProps, SubunitTabProps, WeaponSystemWizard(), WeaponSystemWizardProps, WizardConfirmPayload (+7 more)

### Community 17 - "CardImage.tsx"
Cohesion: 0.16
Nodes (17): TerrainTab(), TerrainTabProps, CardImage(), CardImageProps, ITerrainCard, ITerrainSelectorProps, TerrainSelector(), CARD_IMAGE_SIZES (+9 more)

### Community 18 - "index.tsx"
Cohesion: 0.09
Nodes (18): AnalyticsPageProps, GLOBAL_STAT_CARDS, GlobalStatCard, GlobalStatCardView, MostLikedDeck, MostLikedDeckRow, RecentDeck, RecentDeckRow (+10 more)

### Community 19 - "getCardBuildPoints"
Cohesion: 0.17
Nodes (17): BPBreakdown, computeBPBreakdown(), computeWeaponAttributes(), DeckStatsBar(), DeckStatsBarProps, SEGMENT_CONFIG, SkillRankAllocation, WeaponAttributeCounts (+9 more)

### Community 20 - "cards.ts"
Cohesion: 0.22
Nodes (16): CARD_TABLE_FETCHERS, CardType, findCardByNumber(), getAllCards(), getCachedTable(), getCardByTypeAndId(), getCardCount(), getCardCountByType() (+8 more)

### Community 21 - "compareUtils.ts"
Cohesion: 0.18
Nodes (17): calculateCardOverlap(), calculateStatistics(), CardComparison, compareDecks(), ComparisonResult, ComparisonStatistics, Deck, DeckCard (+9 more)

### Community 22 - "Kubernetes Deployment"
Cohesion: 0.11
Nodes (18): 1. Build and Push Docker Image, 2. Create Secrets, 3. Update ConfigMap, 4. Update Deployment, 5. Update Ingress, 6. Run Database Migrations, 7. Deploy the Application, Clean Up (+10 more)

### Community 23 - "database-to-json.js"
Cohesion: 0.15
Nodes (14): args, convert(), fs, mapAttack(), mapExtra(), mapSkill(), mapSubSystem(), mapTerrain() (+6 more)

### Community 24 - "upload-avatar.ts"
Cohesion: 0.24
Nodes (9): AVATAR_EXTENSIONS, AVATAR_MIME_EXTENSIONS, getAvatarPath(), getAvatarsDir(), handler(), config, handler(), { getToken } (+1 more)

### Community 25 - "Bots and Aces Deckbuilder"
Cohesion: 0.13
Nodes (13): Bots and Aces Deckbuilder, Build the image locally (no cache), Card Images, Database, Docker Deployment, Environment Variables, Features, Local Development (+5 more)

### Community 26 - "index.tsx"
Cohesion: 0.14
Nodes (13): ActiveBuilder, ACTIVITY_RENDERERS, ActivityFeedPage(), ActivityFeedProps, ActivityItem, activityKey(), ActivityType, CommentActivity (+5 more)

### Community 27 - "migrateCardImages.js"
Cohesion: 0.20
Nodes (14): BASE_URLS, createDirectoryStructure(), DIRECTORIES, downloadImage(), fetchCardList(), fetchUrl(), getCardTypeDirectory(), http (+6 more)

### Community 28 - "[id].tsx"
Cohesion: 0.16
Nodes (10): Column, DataTable(), DataTableProps, DataTableRow, CommentRow, DECK_COLUMNS, DeckRow, getServerSideProps() (+2 more)

### Community 29 - "docker-test.sh"
Cohesion: 0.45
Nodes (13): run_all_tests(), docker-test.sh script, cleanup(), log_error(), log_info(), log_warning(), test_build(), test_security() (+5 more)

### Community 30 - "deckRules.ts"
Cohesion: 0.19
Nodes (11): IPilotLevelSelectorProps, PilotLevelSelector(), SKILL_RANK_COLORS, CardCopyCount, DeckBuildingRules, DeckValidationResult, DEFAULT_DECK_RULES, getSkillRanksForLevel() (+3 more)

### Community 31 - "detectFlavorText.js"
Cohesion: 0.19
Nodes (12): data, extractFlavorParagraphs(), extractTrailingFlavor(), fs, hasRulesText(), INPUT_PATH, mixedCount, OUTPUT_PATH (+4 more)

### Community 32 - "docker-test.ps1"
Cohesion: 0.41
Nodes (12): Cleanup(), Log-Error(), Log-Info(), Log-Warning(), Test-Build(), Test-Security(), Run-AllTests(), Test-DockerCompose() (+4 more)

### Community 33 - "extractCardText.js"
Cohesion: 0.19
Nodes (12): Anthropic, CARD_TYPES, client, extractText(), findImage(), fs, IMAGE_BASE, main() (+4 more)

### Community 34 - "support-unit-loadout.test.js"
Cohesion: 0.15
Nodes (11): allDeckCards, beamFunnel, beamRifle, beamSword, coilBit, emptySlot, { getEligibleCards, syncSupportUnitSlots }, movementThrusters (+3 more)

### Community 35 - "package.json"
Cohesion: 0.17
Nodes (11): better-sqlite3, express, dependencies, better-sqlite3, express, main, name, private (+3 more)

### Community 36 - "index.tsx"
Cohesion: 0.17
Nodes (8): ACTION_LABELS, LogEntry, Props, getServerSideProps(), LogEntry, NAV, Props, Stats

### Community 37 - "index.tsx"
Cohesion: 0.18
Nodes (9): AdminUser, Props, UserRow, AdminUser, AdminUsersPage(), getPageEntries(), getServerSideProps(), PageEntry (+1 more)

### Community 38 - "ExportMenu.tsx"
Cohesion: 0.24
Nodes (10): PersistentHeader(), PersistentHeaderProps, EXPORT_FORMAT_BY_ID, EXPORT_FORMATS, ExportFormat, ExportFormatConfig, ExportMenu(), ExportMenuProps (+2 more)

### Community 39 - "deck-builder-ui.test.js"
Cohesion: 0.24
Nodes (10): ISkillRankTrackerProps, RANK_COLORS, SkillRankTracker(), SkillRankAllocation, changeCardType(), clickAndFlush(), flushPromises(), mockRouter (+2 more)

### Community 40 - "extractCardNames.js"
Cohesion: 0.21
Nodes (11): Anthropic, CARD_DIRS, client, extractCardName(), fs, getCardImages(), IMAGE_BASE, main() (+3 more)

### Community 41 - "devDependencies"
Cohesion: 0.18
Nodes (11): @anthropic-ai/sdk, eslint, devDependencies, @anthropic-ai/sdk, eslint, postcss, @tailwindcss/postcss, @types/node (+3 more)

### Community 42 - "dependencies"
Cohesion: 0.18
Nodes (11): bcryptjs, classnames, jspdf, next-auth, dependencies, bcryptjs, classnames, jspdf (+3 more)

### Community 43 - "parseErrorMessage"
Cohesion: 0.29
Nodes (7): del(), Modal, post(), Props, UserActions(), parseErrorMessage(), { parseErrorMessage }

### Community 44 - "useExtrasCatalog.ts"
Cohesion: 0.27
Nodes (7): MergedExtra, IExtra, BASE_CARD_NUMBERS, computeRequiredExtras(), RequiredExtra, ALL_EXTRAS, { computeRequiredExtras }

### Community 45 - "DeckStats.tsx"
Cohesion: 0.22
Nodes (8): CardTypeStats, DeckAnalytics, DeckStatsProps, PopularCard, SimilarDeck, SIZE_CLASSES, StatBlock(), StatBlockProps

### Community 46 - "canAddCardToDeck"
Cohesion: 0.24
Nodes (9): getCardCost(), calculateDeckBuildPoints(), canAddCardToDeck(), getCardBuildPoints(), getCardByTypeAndNumber(), handler(), { getCardBuildPoints, calculateDeckBuildPoints }, prisma (+1 more)

### Community 47 - "server.js"
Cohesion: 0.20
Nodes (9): app, Database, daysRemaining(), db, express, formatLicense(), fs, path (+1 more)

### Community 48 - "pdf-parse"
Cohesion: 0.18
Nodes (9): pdf-parse, pdf-parse, args, __dirname, __filename, fs, extractPdfText(), extractPdfText() (+1 more)

### Community 49 - "deploy"
Cohesion: 0.18
Nodes (10): build, builder, dockerfilePath, deploy, healthcheckPath, healthcheckTimeout, restartPolicyMaxRetries, restartPolicyType (+2 more)

### Community 50 - "Project Organization Complete ✅"
Cohesion: 0.20
Nodes (10): 📚 Documentation Highlights, 📁 New Directory Structure, New Documentation Index, Organization Benefits, 🎉 Organization Complete!, Overview, Phase 5 Overall: 85.7% Complete, 📈 Progress Summary (+2 more)

### Community 51 - "organizeCardImages.js"
Cohesion: 0.33
Nodes (9): copyCardBacks(), ensureDir(), extractCardNumber(), getCardType(), main(), organizeCardImages(), path, SOURCE_DIR (+1 more)

### Community 52 - "database-excel-integrity.test.js"
Cohesion: 0.24
Nodes (8): allSheetRows(), fs, getSheetRows(), loadWorkbook(), MANIFEST_PATH, path, SHEET_TO_TYPE, XLSX_PATH

### Community 53 - "bugs.tsx"
Cohesion: 0.22
Nodes (6): Bug, Props, AdminBugsPage(), Bug, getServerSideProps(), Props

### Community 54 - "ContentTable.tsx"
Cohesion: 0.25
Nodes (7): AdminComment, AdminDeck, COMMENT_COLUMNS, ContentTable(), DECK_COLUMNS, deleteButton(), Props

### Community 55 - "CardPopularity.tsx"
Cohesion: 0.25
Nodes (8): CARD_TYPES, CardPopularity(), CardPopularityProps, CardPopularityResponse, formatCardType(), PopularCard, PopularCardRow, SORT_OPTIONS

### Community 57 - "import.ts"
Cohesion: 0.25
Nodes (5): handler(), ImportCardEntry, resolveCard(), { getToken }, mockPrisma

### Community 58 - "seed-precons.js"
Cohesion: 0.28
Nodes (8): fs, importDeck(), main(), path, PRECONS_DIR, prisma, { PrismaClient }, resolveCard()

### Community 59 - "applyExtractedText.js"
Cohesion: 0.22
Nodes (8): extracted, EXTRACTED_PATH, fs, path, SHEET_MAP, workbook, XLSX, XLSX_PATH

### Community 60 - "check-license.js"
Cohesion: 0.33
Nodes (8): fetchValidation(), fs, http, https, main(), readCache(), writeCache(), writeStatus()

### Community 61 - "✅ Files Organized"
Cohesion: 0.25
Nodes (8): Created New, ✅ Files Organized, Moved to `/docs/archive` (10+ files), Moved to `/docs/deployment` (5 files), Moved to `/docs/guides` (8 files), Moved to `/docs/phases` (15 files), Moved to `/docs/sessions` (3 files), Moved to `/docs/sprints` (14 files)

### Community 62 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, dev, lint, seed, start, test, test:watch

### Community 63 - "analytics-trends.test.js"
Cohesion: 0.25
Nodes (3): { createMocks }, mockPrisma, VALID_DECK

### Community 64 - "clearGenericAttackEffects.js"
Cohesion: 0.25
Nodes (7): cardNumberCol, effectCol, path, rows, workbook, XLSX, xlsxPath

### Community 65 - "deck-export-api.test.js"
Cohesion: 0.25
Nodes (5): { buildDeckExportData }, { getToken }, mockPrisma, PRIVATE_DECK, PUBLIC_DECK

### Community 66 - "export-utils.test.js"
Cohesion: 0.25
Nodes (3): exportModule, { getCardFromDeckCard }, { getCardImagePath }

### Community 67 - "admin-middleware.test.js"
Cohesion: 0.33
Nodes (4): config, middleware(), { getToken }, { middleware }

### Community 68 - "seed.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, SEEDS_PATH

### Community 69 - "applyFlavorTextFixes.js"
Cohesion: 0.29
Nodes (6): extracted, EXTRACTED_PATH, fs, path, review, REVIEW_PATH

### Community 70 - "auth.d.ts"
Cohesion: 0.33
Nodes (5): JWT, next-auth, next-auth/jwt, Session, User

### Community 71 - "Comment.tsx"
Cohesion: 0.40
Nodes (5): Comment(), CommentData, CommentProps, CommentUser, formatDate()

### Community 72 - "CommentSection.tsx"
Cohesion: 0.33
Nodes (4): CommentData, CommentSectionProps, CommentsResponse, CommentUser

### Community 73 - "docker-entrypoint.sh"
Cohesion: 0.47
Nodes (3): init_mysql(), docker-entrypoint.sh script, write_env_file()

### Community 74 - "content.tsx"
Cohesion: 0.33
Nodes (4): AdminComment, AdminDeck, getServerSideProps(), Props

### Community 75 - "activity-api.test.js"
Cohesion: 0.33
Nodes (3): { createMocks }, mockPrisma, VALID_DECK

### Community 76 - "search-decks-api.test.js"
Cohesion: 0.33
Nodes (3): { createMocks }, mockPrisma, VALID_DECK

### Community 77 - "account-update.test.js"
Cohesion: 0.33
Nodes (5): bcrypt, { createMocks }, CURRENT_USER, { getToken }, prisma

### Community 78 - "admin-users-api.test.js"
Cohesion: 0.33
Nodes (3): { createMocks }, { getToken }, mockPrisma

### Community 79 - "draft-persistence.test.js"
Cohesion: 0.33
Nodes (3): mockBusPublish, mockRouter, mockSession

### Community 80 - "ShareDialog.tsx"
Cohesion: 0.40
Nodes (3): SHARE_PLATFORMS, ShareDialogProps, SharePlatform

### Community 81 - "account.tsx"
Cohesion: 0.50
Nodes (4): AccountPage(), AccountPageProps, getCroppedImg(), getServerSideProps()

### Community 83 - "seed-admin.js"
Cohesion: 0.40
Nodes (3): bcrypt, prisma, { PrismaClient }

### Community 84 - "admin-bugs-logs-api.test.js"
Cohesion: 0.40
Nodes (4): { createMocks }, { getToken }, mockPrisma, SAMPLE_BUGS

### Community 85 - "deck-listing.test.js"
Cohesion: 0.50
Nodes (4): flushPromises(), mockDeck, ownDeck, renderDeckListing()

### Community 86 - "jest.config.js"
Cohesion: 0.50
Nodes (3): createJestConfig, customJestConfig, nextJest

### Community 87 - "🏗️ Project Status After Organization"
Cohesion: 0.50
Nodes (4): Build Status, Code Quality, 🏗️ Project Status After Organization, Test Status

### Community 88 - "🎯 Phase 5 Sprint 6 Achievements"
Cohesion: 0.50
Nodes (4): Build & Testing, Organization, 🎯 Phase 5 Sprint 6 Achievements, PWA Implementation

### Community 89 - "🎓 Using the New Structure"
Cohesion: 0.50
Nodes (4): For Deployment, For Developers, For Understanding Features, 🎓 Using the New Structure

### Community 90 - "📞 Next Steps"
Cohesion: 0.50
Nodes (4): Immediate (Complete Sprint 6), Medium Term (Phase 6), 📞 Next Steps, Short Term (Sprint 7)

### Community 91 - "🎯 Organization Summary"
Cohesion: 0.50
Nodes (4): 🎯 Organization Summary, Phase 1: Cache Cleanup, Phase 2: Fresh Build & Testing, Phase 3: Documentation Organization

### Community 92 - "package.json"
Cohesion: 0.50
Nodes (3): name, private, version

### Community 95 - "admin-content-api.test.js"
Cohesion: 0.50
Nodes (3): { createMocks }, { getToken }, mockPrisma

### Community 96 - "deck-delete-api.test.js"
Cohesion: 0.50
Nodes (3): { createMocks }, { getToken }, mockPrisma

### Community 97 - "CardFilterSidebar"
Cohesion: 0.67
Nodes (3): CardFilterSidebar(), react, react

### Community 101 - "🔄 Maintenance Going Forward"
Cohesion: 0.67
Nodes (3): Adding New Documentation, 🔄 Maintenance Going Forward, Update Checklist

### Community 102 - "💡 Key Improvements Made"
Cohesion: 0.67
Nodes (3): Code Quality, Documentation, 💡 Key Improvements Made

### Community 103 - "🚀 Deployment Readiness"
Cohesion: 0.67
Nodes (3): Deployment Checklist, 🚀 Deployment Readiness, Ready for Production

## Knowledge Gaps
- **596 isolated node(s):** `extends`, `next/core-web-vitals`, `{ createMocks }`, `{ getToken }`, `prisma` (+591 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **44 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `_app.tsx`, `CardFilterSidebar`, `html-to-image`, `jspdf-autotable`, `jszip`, `lodash`, `lru-cache`, `next`, `pdf-parse`, `uid`, `@prisma/client`, `qrcode`, `react-dom`, `react-easy-crop`, `react-json-tree`, `sharp`, `package.json`, `xlsx`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Why does `exportDeckAsPDF()` connect `exportUtils.ts` to `CardImage.tsx`, `dependencies`, `ExportMenu.tsx`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Why does `jspdf` connect `dependencies` to `exportUtils.ts`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **What connects `extends`, `next/core-web-vitals`, `{ createMocks }` to the rest of the system?**
  _596 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Docker Database Setup Guide` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Should `_app.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0773109243697479 - nodes in this community are weakly interconnected._
- **Should `Bots and Aces Card Images Setup Guide` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._