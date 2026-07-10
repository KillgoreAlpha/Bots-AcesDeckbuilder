# Graph Report - graphify-viewers-out  (2026-07-10)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 5163 nodes · 13861 edges · 202 communities (179 shown, 23 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 1452 edges (avg confidence: 0.59)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e1d7cc7d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- main.js
- Community 1
- r
- n
- error
- f
- types.ts
- init$1
- get
- main.js
- useStore
- init
- popperGenerator$1
- popperGenerator
- extract-import-map.mjs
- search.ts
- livePreview.ts
- useDashboardStore
- CanvasView.tsx
- index.ts
- plugins.ts
- py
- test_retrieve.py
- types.ts
- index.ts
- index.ts
- StructuralAnalysis
- merge-batch-graphs.py
- DomainGraphView.tsx
- GraphNode
- GraphView.tsx
- setName
- onOpen
- start
- dependencies
- git.ts
- vault.ts
- handleDrop
- subscribe
- format
- store.ts
- shares.ts
- Editor.tsx
- test_wiki_mode.py
- rendercanvas.ts
- display
- settings.ts
- update
- Tn
- TreeSitterNode
- App.tsx
- fn
- index.ts
- GraphView.tsx
- dependencies
- parse_wiki
- markdown.ts
- dart-extractor.ts
- schema.ts
- FileTree.tsx
- assign
- next_state
- downloadWasm
- Community 63
- PluginRegistry
- dependencies
- activeEditor.ts
- suggest.ts
- findCenterOfElement
- onClick
- test_bm25_index.py
- package.json
- FrameworkConfig
- main.ts
- tiling-check.py
- findChild
- I18nContext.tsx
- openLightbox
- G3
- devDependencies
- index.ts
- scan-project.mjs
- .toDOM
- test_boundary_score.py
- index.ts
- CSharpExtractor
- java-extractor.ts
- kotlin-extractor.ts
- compilerOptions
- scripts
- main
- dependencies
- KnowledgeGraph
- findChildren
- auth.ts
- cpp-extractor.ts
- KnowledgeGraphView.tsx
- index.ts
- compilerOptions
- devDependencies
- compilerOptions
- Dv
- boundary-score.py
- GoExtractor
- compilerOptions
- OnboardingOverlay.tsx
- compilerOptions
- Plugin
- getDateFromFilename
- wiki-lock.sh
- normalize-graph.ts
- schedule
- ignore-generator.ts
- run_all$1
- bm25-index.py
- PythonExtractor
- compilerOptions
- wiki-mode.py
- package.json
- language-lesson.ts
- layer-detector.ts
- compute-batches.mjs
- test_contextual_prefix.py
- test_tiling_check.py
- vite.config.ts
- build
- manifest.json
- containers.ts
- plugins.ts
- SuggestState
- marketplace.json
- eq
- main
- load_graph
- manifest.json
- constructor
- manifest.json
- kc
- manifest.json
- package.json
- RightSidebar.tsx
- onload
- baseline_query
- CodeViewer.tsx
- layerStats.ts
- package.json
- package.json
- generate-ignore.mjs
- merge
- scripts
- CalendarSettingsTab
- ProtobufParser
- linux
- build.mjs
- HtmlBlockWidget
- import_sibling
- test_wiki_lock.sh
- benchmark-layout.mjs
- mac
- MathWidget
- MermaidWidget
- HtmlPreviewWidget
- loadCommands
- detect-transport.sh
- assert_eq
- test_concurrent_write.sh
- bench
- nsis
- CalloutHeadWidget
- CheckboxWidget
- setup-mode.sh
- setup-retrieve.sh
- onunload
- allocate-address.sh
- win
- devDependencies
- TitleWidget
- tree.ts
- link_if_missing
- ConfirmationModal
- Hu
- upsertBannerData
- layout.worker.ts
- tsconfig.json
- directories
- BulletWidget
- setup-dragonscale.sh
- setup-vault.sh
- app.json
- getImagesInFolder
- Me
- main.tsx
- pixi.js/unsafe-eval

## God Nodes (most connected - your core abstractions)
1. `n()` - 250 edges
2. `r()` - 221 edges
3. `i()` - 189 edges
4. `TreeSitterNode` - 170 edges
5. `StructuralAnalysis` - 141 edges
6. `t()` - 136 edges
7. `error()` - 125 edges
8. `l()` - 88 edges
9. `c()` - 84 edges
10. `f` - 80 edges

## Surprising Connections (you probably didn't know these)
- `Appearance()` --indirect_call--> `t()`  [INFERRED]
  webobsidian/web/src/components/Settings.tsx → claude-obsidian/.obsidian/plugins/obsidian-banners/main.js
- `appCss()` --indirect_call--> `f`  [INFERRED]
  webobsidian/server/src/routes/sharepage.ts → claude-obsidian/.obsidian/plugins/thino/main.js
- `applyDagreLayout()` --indirect_call--> `w()`  [INFERRED]
  understand-anything-plugin/packages/dashboard/src/utils/layout.ts → claude-obsidian/.obsidian/plugins/thino/main.js
- `indexById()` --indirect_call--> `n()`  [INFERRED]
  understand-anything-plugin/packages/dashboard/src/utils/__tests__/layerStats.test.ts → claude-obsidian/.obsidian/plugins/thino/main.js
- `sanitizeVault()` --indirect_call--> `r()`  [INFERRED]
  webobsidian/server/src/routes/settings.ts → claude-obsidian/.obsidian/plugins/thino/main.js

## Import Cycles
- None detected.

## Communities (202 total, 23 thin omitted)

### Community 0 - "main.js"
Cohesion: 0.01
Nodes (274): $4(), addBlockRefToMemo(), aF(), apply_fuzz(), autoOpenMemos(), aZ(), bk(), broadcast() (+266 more)

### Community 1 - "Community 1"
Cohesion: 0.01
Nodes (127): activeFile, allDragTargets, assign$1(), attr(), attr$1(), backlinksSource, binding_callbacks, binding_callbacks$1 (+119 more)

### Community 2 - "r"
Cohesion: 0.03
Nodes (158): AL(), t(), UL(), x(), ac(), Ah(), al(), appendRoot() (+150 more)

### Community 3 - "n"
Cohesion: 0.08
Nodes (130): c(), y(), _(), A(), aD(), add(), ae(), applyPatches() (+122 more)

### Community 4 - "error"
Cohesion: 0.05
Nodes (93): A8(), ao(), as(), base64ImageToBlob(), catch(), ce(), co(), create() (+85 more)

### Community 5 - "f"
Cohesion: 0.03
Nodes (109): aa(), addToMemoIndex(), addVectorBatch(), archiveMemo(), archiveThinoBulk(), buildVectorEntries(), ca(), clearMemos() (+101 more)

### Community 6 - "types.ts"
Cohesion: 0.06
Nodes (30): NonCodeFileAnalysisMeta, DockerfileParser, EnvParser, GraphQLParser, registerAllParsers(), JSONConfigParser, stripJsoncSyntax(), MakefileParser (+22 more)

### Community 7 - "init$1"
Cohesion: 0.04
Nodes (68): add_css(), add_css$1(), add_css$2(), add_css$3(), add_css$4(), add_css$5(), append$1(), blank_object$1() (+60 more)

### Community 8 - "get"
Cohesion: 0.03
Nodes (91): aK(), c3(), cK(), clearInput(), close(), closeDialog(), computePosition(), createEdge() (+83 more)

### Community 9 - "main.js"
Cohesion: 0.03
Nodes (11): eO(), hI(), KL(), $L(), li(), qe(), renderSuggestion(), rq() (+3 more)

### Community 10 - "useStore"
Cohesion: 0.07
Nodes (50): Cmd, CommandPalette(), flatten(), ContextMenu(), entryIcon(), FolderView(), ForceChangePassword(), Icon() (+42 more)

### Community 11 - "init"
Cohesion: 0.05
Nodes (45): add_css$1$1(), add_css$2$1(), add_css$3$1(), add_css$4$1(), add_css$5$1(), add_css$6(), add_css$7(), add_css$8() (+37 more)

### Community 12 - "popperGenerator$1"
Cohesion: 0.08
Nodes (60): applyStyles$2(), areValidElements$1(), arrow$2(), computeAutoPlacement$1(), computeOffsets$1(), computeStyles$2(), contains$1(), debounce$1() (+52 more)

### Community 13 - "popperGenerator"
Cohesion: 0.07
Nodes (64): alertToScreenReader(), applyStyles(), areValidElements(), Arrow, computeAutoPlacement(), computeOffsets(), computeStyles(), contains() (+56 more)

### Community 14 - "extract-import-map.mjs"
Cohesion: 0.09
Nodes (53): addSwiftModuleFile(), applyTsAlias(), buildResolutionContext(), buildSuffixIndex(), buildSwiftModuleIndex(), __dirname, dirOf(), extractExtraImportSources() (+45 more)

### Community 15 - "search.ts"
Cohesion: 0.07
Nodes (33): minisearch, reindex(), searchRouter, backlinksFor(), buildLinkGraph(), graph, GraphData, GraphEdge (+25 more)

### Community 16 - "livePreview.ts"
Cohesion: 0.06
Nodes (41): vv(), calloutDefaultTitle(), Align, ALIGN_DELIM, attachmentUrl(), buildCalloutFolds(), buildDecorations(), buildHtmlBlocks() (+33 more)

### Community 17 - "useDashboardStore"
Cohesion: 0.08
Nodes (37): Breadcrumb(), DiffToggle(), bestFileNode(), buildFileTree(), FileEntry, FileExplorer(), normalizeFilePath(), LearnPanel() (+29 more)

### Community 18 - "CanvasView.tsx"
Cohesion: 0.07
Nodes (45): CanvasView(), centerOf(), Drag, EMPTY_SEL, flattenFiles(), FmtItem, NOTE: do NOT setPointerCapture here — capturing on pointerdown retargets the, Sel (+37 more)

### Community 19 - "index.ts"
Cohesion: 0.09
Nodes (36): loadSettings(), setPasswordIfInitial(), config, INDEX_FILE, RuntimeConfig, SETTINGS_FILE, bearerToken(), cookieValue() (+28 more)

### Community 20 - "plugins.ts"
Cohesion: 0.05
Nodes (15): App, Events, flattenFiles(), loaded, loadPlugin(), loadPlugins(), Modal, Notice (+7 more)

### Community 21 - "py"
Cohesion: 0.09
Nodes (46): ab(), ay(), bb(), bq(), by(), calcBackoff(), cb(), Cy() (+38 more)

### Community 22 - "test_retrieve.py"
Cohesion: 0.10
Nodes (43): cosine(), embed_one(), load_cache(), load_chunk(), log(), main(), ollama_alive(), ollama_url() (+35 more)

### Community 23 - "types.ts"
Cohesion: 0.13
Nodes (3): TODO: JSON Schema files have no unique extension — *.schema.json files will matc, TODO: Kubernetes manifests are YAML files with no unique extension or filename., LanguageConfig

### Community 24 - "index.ts"
Cohesion: 0.10
Nodes (18): getStringValue(), hasChildOfType(), traverse(), extractInvocationName(), builtinExtractors, require, extractor, parse() (+10 more)

### Community 25 - "index.ts"
Cohesion: 0.11
Nodes (33): buildFileAnalysisPrompt(), buildProjectSummaryPrompt(), extractJson(), LLMFileAnalysis, LLMProjectSummary, parseFileAnalysisResponse(), parseProjectSummaryResponse(), VALID_COMPLEXITIES (+25 more)

### Community 26 - "StructuralAnalysis"
Cohesion: 0.15
Nodes (25): childrenForFieldName(), collectDescendants(), containerBaseName(), declarationKind(), extractAssociatedTypeName(), extractCallableName(), extractEnumCaseNames(), extractParams() (+17 more)

### Community 27 - "merge-batch-graphs.py"
Cohesion: 0.09
Nodes (42): _add_unique(), _basename(), classify_id_fix(), _ensure_tested_tag(), _file_node_path(), is_test_path(), _join(), _js_ts_sibling_candidates() (+34 more)

### Community 28 - "DomainGraphView.tsx"
Cohesion: 0.08
Nodes (34): DomainClusterData, DomainClusterFlowNode, DomainClusterNode(), buildDomainDetail(), buildDomainOverview(), BuiltGraph, DomainGraphViewInner(), getDomainMeta() (+26 more)

### Community 29 - "GraphNode"
Cohesion: 0.09
Nodes (16): FileAnalysisMeta, FileMeta, GraphBuilder, KIND_TO_NODE_TYPE, NonCodeFileMeta, cosineSimilarity(), SemanticSearchEngine, SemanticSearchOptions (+8 more)

### Community 30 - "GraphView.tsx"
Cohesion: 0.08
Nodes (32): ContainerFlowNode, ContainerNode, ContainerNodeComponent(), ContainerNodeData, buildCustomFlowNode(), EMPTY_TOPOLOGY, GraphViewInner(), LayerDetailTopology (+24 more)

### Community 31 - "setName"
Cohesion: 0.19
Nodes (40): addAutoOpenMemosSettings(), addDoubleClickBehaviorSettings(), addDraggingBehaviorSettings(), addMemoSettings(), addRememberImageSettings(), addScrollToTopSettings(), addSecretMaskingSettings(), addTaskRelatedSettings() (+32 more)

### Community 32 - "onOpen"
Cohesion: 0.04
Nodes (56): addCopyButton(), appendToHeader(), calculate_interval_modifier(), checkThinoView(), checkWidth(), constructor(), createEndpointSection(), dw() (+48 more)

### Community 33 - "start"
Cohesion: 0.10
Nodes (34): checkRateLimit(), createSecureServer(), eF(), EI(), end(), ff(), formatText(), GD() (+26 more)

### Community 34 - "dependencies"
Cohesion: 0.05
Nodes (38): dependencies, chokidar, cookie-parser, cors, express, gray-matter, helmet, jsonwebtoken (+30 more)

### Community 35 - "git.ts"
Cohesion: 0.17
Nodes (36): simple-git, redactUrlCreds(), startAutoSync(), tick(), authedRemote(), clearStaleLocks(), clone(), cloneImpl() (+28 more)

### Community 36 - "vault.ts"
Cohesion: 0.11
Nodes (36): byBasename, byBasenameNoExt, depth(), IGNORED, indexFile(), record(), assertInTrash(), assertRealpathInVault() (+28 more)

### Community 37 - "handleDrop"
Cohesion: 0.08
Nodes (38): armWindowScroller(), decrementActiveDropZoneCount(), disarmWindowScroller(), dispatchConsiderEvent(), dndzone(), dndzone$1(), dndzone$2(), findShadowElementIdx() (+30 more)

### Community 38 - "subscribe"
Cohesion: 0.09
Nodes (27): component_subscribe(), createEventDispatcher(), custom_event(), debounce(), get_current_component(), get_store_value(), getContext(), getDateUIDFromFile() (+19 more)

### Community 39 - "format"
Cohesion: 0.05
Nodes (35): CalendarView, capitalize(), create_default_slot$1$1(), create_fragment$3$1(), createConfirmationDialog(), createDailyNote(), createMonthlyNote(), createPeriodicNote() (+27 more)

### Community 40 - "store.ts"
Cohesion: 0.10
Nodes (23): downloadBlob(), escapeXml(), ExportMenu(), FilterPanel(), ALL_COMPLEXITIES, ALL_EDGE_CATEGORIES, ALL_NODE_TYPES, Complexity (+15 more)

### Community 41 - "shares.ts"
Cohesion: 0.10
Nodes (30): filesRouter, isMd(), reindex(), upload, isCanvas(), isMd(), isShareable(), isUnlocked() (+22 more)

### Community 42 - "Editor.tsx"
Cohesion: 0.07
Nodes (34): card(), rating(), review_log(), state(), time(), Editor(), readonlyExt(), titleOf() (+26 more)

### Community 43 - "test_wiki_mode.py"
Cohesion: 0.15
Nodes (33): assert_eq(), assert_true(), Fail, main(), SystemExit, v1.8.1 fix: rapid back-to-back mint calls produce DIFFERENT IDs.     Microsecond, v1.8.1 fix: explicit test coverage for CJK + Cyrillic (verifier LOW).     The sl, v1.8.2 fix: names that intentionally preserve case (entity, concept)     must no (+25 more)

### Community 44 - "rendercanvas.ts"
Cohesion: 0.12
Nodes (29): appCss(), __dirname, page(), sharePageRouter, autoSides(), bbox(), canvasDescription(), canvasFirstImage() (+21 more)

### Community 45 - "display"
Cohesion: 0.11
Nodes (32): addJournalSettings(), addMomentsSettings(), addTabHeader(), checkVerified(), createSearchZeroState(), customMemoFooter(), customProSettings(), display() (+24 more)

### Community 46 - "settings.ts"
Cohesion: 0.13
Nodes (27): cache(), Express, extractKey(), hits, rateOk(), Request, requireApiKey(), keysRouter (+19 more)

### Community 47 - "update"
Cohesion: 0.09
Nodes (19): action_destroyer(), add_render_callback(), applyMigrations(), CalendarPlugin, check_outros(), createSelectedFileStore(), createSourcesStore(), destroy_component() (+11 more)

### Community 48 - "Tn"
Cohesion: 0.11
Nodes (29): an(), bn(), Cn(), Dn(), en(), er(), eu(), evictOld() (+21 more)

### Community 49 - "TreeSitterNode"
Cohesion: 0.18
Nodes (10): ATTR_METHODS, extractAttrProperties(), extractParams(), IMPORT_METHODS, RubyExtractor, TreeSitterNode, extractImportSpecifiers(), extractParams() (+2 more)

### Community 50 - "App.tsx"
Cohesion: 0.10
Nodes (22): App(), CodeViewer, Dashboard(), DashboardContent(), dataUrl(), KeyboardShortcutsHelp, LearnPanel, OnboardingOverlay (+14 more)

### Community 51 - "fn"
Cohesion: 0.17
Nodes (29): $3(), _6(), a6(), b6(), C6(), D6(), e6(), f6() (+21 more)

### Community 52 - "index.ts"
Cohesion: 0.19
Nodes (23): ThemePicker(), DARK_ACCENT_SWATCHES, getAccent(), getPreset(), LIGHT_ACCENT_SWATCHES, PRESETS, applyTheme(), deriveFromAccent() (+15 more)

### Community 53 - "GraphView.tsx"
Cohesion: 0.12
Nodes (24): sc(), centerStr(), charge(), chargeStrength(), ColorSet, devScale(), dprNow(), easeStrength() (+16 more)

### Community 54 - "dependencies"
Cohesion: 0.07
Nodes (27): dependencies, d3-force, @dagrejs/dagre, devlop, elkjs, graphology, graphology-communities-louvain, graphology-types (+19 more)

### Community 55 - "parse_wiki"
Cohesion: 0.12
Nodes (26): build_name_to_stem_map(), detect_format(), extract_code_blocks(), extract_first_paragraph(), extract_frontmatter(), extract_h1(), extract_headings(), extract_wikilinks() (+18 more)

### Community 56 - "markdown.ts"
Cohesion: 0.13
Nodes (21): ai(), pi(), highlightCodeEl(), loadKatex(), loadMermaid(), Preview(), setupHtmlPreview(), CALLOUT_ICON (+13 more)

### Community 57 - "dart-extractor.ts"
Cohesion: 0.16
Nodes (13): collectClassBody(), constructorName(), DartExtractor, extractFunctionName(), extractParamName(), extractParams(), extractReturnType(), isExported() (+5 more)

### Community 58 - "schema.ts"
Cohesion: 0.13
Nodes (23): autoFixGraph(), buildErrors(), buildInvalidCollectionIssue(), COMPLEXITY_ALIASES, DIRECTION_ALIASES, DomainMetaSchema, EDGE_TYPE_ALIASES, EdgeTypeSchema (+15 more)

### Community 59 - "FileTree.tsx"
Cohesion: 0.14
Nodes (22): App(), BookmarksPanel(), collectFolderPaths(), fileIcon(), FileTree(), moveItemsTo(), Node(), parentDir() (+14 more)

### Community 60 - "assign"
Cohesion: 0.06
Nodes (40): assign(), bind(), bind$1(), create_catch_block(), create_default_slot(), create_default_slot$2(), create_default_slot$4(), create_each_block_1() (+32 more)

### Community 61 - "next_state"
Cohesion: 0.14
Nodes (25): applyLearningSteps(), buildLog(), checkGrade(), getLearningInfo(), hH(), init_difficulty(), init_ds(), init_stability() (+17 more)

### Community 62 - "downloadWasm"
Cohesion: 0.15
Nodes (24): downloadAll(), downloadModel(), downloadWasm(), ensureAdapter(), ensureDir(), importModelFromFolder(), importWasmFromFolder(), isFullyReady() (+16 more)

### Community 63 - "Community 63"
Cohesion: 0.14
Nodes (23): anthropic_api_prefix(), cache_control_for(), chunk_body(), claude_cli_prefix(), collect_pages(), derive_synthetic_address(), generate_prefix(), log() (+15 more)

### Community 64 - "PluginRegistry"
Cohesion: 0.12
Nodes (10): PluginRegistry, __dirname, main(), pluginRoot, require, __dirname, main(), pluginRoot (+2 more)

### Community 65 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, @codemirror/commands, @codemirror/lang-markdown, @codemirror/language, @codemirror/language-data, @codemirror/search, @codemirror/state, @codemirror/theme-one-dark (+16 more)

### Community 66 - "activeEditor.ts"
Cohesion: 0.18
Nodes (20): Btn, BUTTONS, IconName, editorFind(), fmtChecklist(), fmtIndent(), fmtInline(), fmtInsert() (+12 more)

### Community 67 - "suggest.ts"
Cohesion: 0.14
Nodes (22): atBoundary(), FuzzyMatch, fuzzySearch(), fuzzySearchPath(), isWordChar(), PreparedQuery, prepareQuery(), pushRange() (+14 more)

### Community 68 - "findCenterOfElement"
Cohesion: 0.14
Nodes (18): animateDraggedToFinalPosition(), cacheShadowRect(), calcDistance(), calcDistanceBetweenCenters(), calcInnerDistancesBetweenPointAndSidesOfElement(), copyStylesFromTo(), createDraggedElementFrom(), findCenter() (+10 more)

### Community 69 - "onClick"
Cohesion: 0.16
Nodes (21): addSettingToMasterSettingsList(), checkInList(), createTabAndContent(), customFileNameSettings(), customHeading(), displayAgentFlat(), displayAgentGroup(), displayAgentRouting() (+13 more)

### Community 70 - "test_bm25_index.py"
Cohesion: 0.19
Nodes (22): assert_close(), assert_eq(), assert_true(), Fail, main(), SystemExit, End-to-end: write synthetic chunks, build index, query, verify rankings., A query term appearing TWICE in a chunk should score higher than appearing ONCE. (+14 more)

### Community 71 - "package.json"
Cohesion: 0.09
Nodes (22): default, exports, ./languages, ./schema, ./search, ./types, default, types (+14 more)

### Community 72 - "FrameworkConfig"
Cohesion: 0.17
Nodes (4): FrameworkRegistry, builtinFrameworkConfigs, FrameworkConfig, FrameworkConfigSchema

### Community 73 - "main.ts"
Cohesion: 0.19
Nodes (22): apiRequest(), ApiResult, augmentedPath(), autoLogin(), baseUrl(), buildMenu(), CONFIG_FILE(), createWindow() (+14 more)

### Community 74 - "tiling-check.py"
Cohesion: 0.20
Nodes (21): body_hash(), cmd_peek(), cosine(), detect_model(), detect_ollama(), embed(), _http_get_json(), _http_post_json() (+13 more)

### Community 75 - "findChild"
Cohesion: 0.22
Nodes (8): findChild(), extractParams(), extractReturnType(), extractUseName(), lastSegment(), PhpExtractor, getStringContent(), require

### Community 76 - "I18nContext.tsx"
Cohesion: 0.15
Nodes (14): I18nContext, I18nContextValue, I18nProvider(), en, getLocale(), Locale, LocaleKey, locales (+6 more)

### Community 77 - "openLightbox"
Cohesion: 0.10
Nodes (10): clamp(), closeLightbox(), openLightbox(), embedNotFound(), ImageWidget, MediaWidget, noteEmbedProvider(), NoteEmbedWidget (+2 more)

### Community 78 - "G3"
Cohesion: 0.13
Nodes (18): c7(), debug(), G3(), generateEntryPage(), J3(), K3(), ni(), openSettingsModal() (+10 more)

### Community 79 - "devDependencies"
Cohesion: 0.10
Nodes (20): devDependencies, @types/node, typescript, vitest, devDependencies, @types/node, typescript, vitest (+12 more)

### Community 80 - "index.ts"
Cohesion: 0.16
Nodes (8): builtinLanguageConfigs, LanguageRegistry, FilePatternConfig, FilePatternConfigSchema, LanguageConfigSchema, StrictLanguageConfigSchema, TreeSitterConfig, TreeSitterConfigSchema

### Community 81 - "scan-project.mjs"
Cohesion: 0.16
Nodes (19): buildDefaultsOnlyFilter(), CATEGORY_BY_EXT, countLines(), detectCategory(), detectLanguage(), __dirname, dotfileKey(), enumerateFiles() (+11 more)

### Community 82 - ".toDOM"
Cohesion: 0.10
Nodes (9): appendInline(), externalLinkIcon(), MdLinkWidget, openLink(), openMenu(), Prop, serializeTable(), TableWidget (+1 more)

### Community 83 - "test_boundary_score.py"
Cohesion: 0.22
Nodes (19): assert_close(), assert_eq(), assert_true(), Fail, SystemExit, test_cli_json_structure(), test_cli_page_no_match(), test_cli_top_zero_usage_error() (+11 more)

### Community 84 - "index.ts"
Cohesion: 0.19
Nodes (17): DEFAULT_CONFIG, ensureDir(), loadConfig(), loadDomainGraph(), loadFingerprints(), loadGraph(), loadMeta(), sanitiseFilePaths() (+9 more)

### Community 85 - "CSharpExtractor"
Cohesion: 0.19
Nodes (7): CSharpExtractor, extractParams(), extractReturnType(), extractUsingSource(), hasModifier(), lastComponent(), require

### Community 86 - "java-extractor.ts"
Cohesion: 0.20
Nodes (7): extractParams(), extractReturnType(), extractScopedIdentifierPath(), hasModifier(), JavaExtractor, lastComponent(), require

### Community 87 - "kotlin-extractor.ts"
Cohesion: 0.23
Nodes (10): collectClassBody(), collectPrimaryConstructorProperties(), extractDeclarationName(), extractParams(), extractPropertyName(), extractReturnType(), extractVisibility(), isExported() (+2 more)

### Community 88 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 89 - "scripts"
Cohesion: 0.10
Nodes (19): description, devDependencies, concurrently, engines, node, name, private, scripts (+11 more)

### Community 90 - "main"
Cohesion: 0.20
Nodes (18): Pattern, detect_entry_points(), extract_file_signatures(), extract_metadata(), is_ignored(), main(), parse_gitignore(), Any (+10 more)

### Community 91 - "dependencies"
Cohesion: 0.11
Nodes (19): dependencies, fuse.js, ignore, tree-sitter-c-sharp, tree-sitter-cpp, tree-sitter-go, @tree-sitter-grammars/tree-sitter-kotlin, tree-sitter-java (+11 more)

### Community 92 - "KnowledgeGraph"
Cohesion: 0.16
Nodes (11): buildTourGenerationPrompt(), generateHeuristicTour(), parseTourGenerationResponse(), getChangedFiles(), isStale(), mergeGraphUpdate(), StalenessResult, mockedExecFileSync (+3 more)

### Community 93 - "findChildren"
Cohesion: 0.23
Nodes (7): findChildren(), extractParams(), extractReturnType(), extractScopedPath(), isPublic(), RustExtractor, require

### Community 94 - "auth.ts"
Cohesion: 0.19
Nodes (15): attempts, clientIp(), loginRateLimit(), authRouter, COOKIE_SECURE, changePassword(), checkPassword(), hasCustomPassword() (+7 more)

### Community 95 - "cpp-extractor.ts"
Cohesion: 0.22
Nodes (7): CppExtractor, extractFuncDeclName(), extractParams(), extractReturnType(), isStatic(), unwrapDeclaratorName(), require

### Community 96 - "KnowledgeGraphView.tsx"
Cohesion: 0.15
Nodes (14): complexityColors, CustomFlowNode, CustomNode, CustomNodeComponent(), CustomNodeData, typeColors, typeTextColors, computeLayout() (+6 more)

### Community 97 - "index.ts"
Cohesion: 0.22
Nodes (12): edge(), buildChatContext(), ChatContext, formatContextForPrompt(), buildDiffContext(), DiffContext, formatDiffAnalysis(), buildExplainContext() (+4 more)

### Community 98 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowSyntheticDefaultImports, declaration, esModuleInterop, forceConsistentCasingInFileNames, lib, module, moduleResolution (+9 more)

### Community 99 - "devDependencies"
Cohesion: 0.11
Nodes (17): devDependencies, @types/d3-force, @types/katex, @types/react, @types/react-dom, typescript, vite, @vitejs/plugin-react (+9 more)

### Community 100 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleResolution, noEmit (+9 more)

### Community 102 - "Dv"
Cohesion: 0.14
Nodes (22): addAppendPrependSettings(), addDailyMarkSettings(), addDailySettings(), addGlobalSettings(), addHttpServerSettings(), Dv(), generateAuthHeader(), generateSignature() (+14 more)

### Community 103 - "boundary-score.py"
Cohesion: 0.21
Nodes (16): build_graph(), collect_pages(), days_since(), extract_wikilinks(), included(), log(), main(), parse_frontmatter() (+8 more)

### Community 104 - "GoExtractor"
Cohesion: 0.21
Nodes (6): extractParams(), extractReceiverType(), extractResultType(), GoExtractor, isExported(), require

### Community 105 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, declaration, declarationMap, esModuleInterop, forceConsistentCasingInFileNames, lib, module, moduleResolution (+8 more)

### Community 106 - "OnboardingOverlay.tsx"
Cohesion: 0.12
Nodes (16): bodyStyle, btnGhostStyle, btnPrimaryStyle, btnRowStyle, btnStyle, cardStyle, dotProgressStyle, dotStyle (+8 more)

### Community 107 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, declaration, declarationMap, esModuleInterop, forceConsistentCasingInFileNames, lib, module, moduleResolution (+8 more)

### Community 109 - "getDateFromFilename"
Cohesion: 0.19
Nodes (16): appHasMonthlyNotesPluginLoaded(), appHasWeeklyNotesPluginLoaded(), basename(), getAllDailyNotes(), getAllMonthlyNotes(), getAllWeeklyNotes(), getDailyNoteSettings(), getDateFromFile() (+8 more)

### Community 110 - "wiki-lock.sh"
Cohesion: 0.25
Nodes (11): _cmd_acquire(), _cmd_clear_stale(), _cmd_list(), _cmd_peek(), _cmd_release(), die(), ensure_dirs(), is_alive() (+3 more)

### Community 111 - "normalize-graph.ts"
Cohesion: 0.20
Nodes (13): COMPLEXITY_STRING_MAP, DroppedEdge, inferTypeFromId(), NormalizationStats, normalizeBatchOutput(), NormalizeBatchResult, normalizeComplexity(), normalizeNodeId() (+5 more)

### Community 112 - "schedule"
Cohesion: 0.27
Nodes (15): addToQueue(), availableWorker(), buildTagTree(), calculateStats(), calculateStatsBanner(), filterMemos(), finish(), getNextTask() (+7 more)

### Community 113 - "ignore-generator.ts"
Cohesion: 0.23
Nodes (10): createIgnoreFilter(), DEFAULT_IGNORE_PATTERNS, IgnoreFilter, detectDirectories(), EXACT_DIR_NAMES, generateStarterIgnoreFile(), isCoveredByDefaults(), parseGitignorePatterns() (+2 more)

### Community 114 - "run_all$1"
Cohesion: 0.16
Nodes (11): action_destroyer$1(), add_render_callback$1(), check_outros$1(), destroy_component$1(), is_empty$1(), is_function$1(), mount_component$1(), run$1() (+3 more)

### Community 115 - "bm25-index.py"
Cohesion: 0.33
Nodes (13): acquire_lock(), build_index(), discover_chunks(), load_index(), log(), main(), query(), Yield (chunk_id, path, contextualized_text) for every chunk on disk.      The yi (+5 more)

### Community 116 - "PythonExtractor"
Cohesion: 0.21
Nodes (5): extractParams(), extractReturnType(), PythonExtractor, unwrapDecorated(), require

### Community 117 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, lib, module, moduleResolution, noEmit, resolveJsonModule (+5 more)

### Community 118 - "wiki-mode.py"
Cohesion: 0.24
Nodes (12): load_config(), main(), mint_zettel_id(), Filesystem-safe slug; matches the convention used by the existing skills.     An, Sanitize a name that intentionally preserves case + spaces (entity/concept)., YYYYMMDDHHMMSSffffff in UTC (microsecond resolution).     Stable across timezone, Return the suggested vault-relative path for new content under `mode`., Return parsed mode.json, or DEFAULT_CONFIG with mode='generic' if absent. (+4 more)

### Community 119 - "package.json"
Cohesion: 0.15
Nodes (12): dependencies, graphology, graphology-communities-louvain, @understand-anything/core, main, name, scripts, build (+4 more)

### Community 120 - "language-lesson.ts"
Cohesion: 0.26
Nodes (11): BASE_CONCEPT_PATTERNS, buildConceptPatterns(), buildLanguageLessonPrompt(), detectLanguageConcepts(), extractJson(), getLanguageDisplayName(), LanguageLessonResult, parseLanguageLessonResponse() (+3 more)

### Community 121 - "layer-detector.ts"
Cohesion: 0.26
Nodes (9): applyLLMLayers(), buildLayerDetectionPrompt(), detectLayers(), LAYER_PATTERNS, LLMLayerResponse, matchFileToLayer(), parseLayerDetectionResponse(), toLayerId() (+1 more)

### Community 122 - "compute-batches.mjs"
Cohesion: 0.24
Nodes (11): buildBatchOfMap(), buildNonCodeBatches(), countBasedAssignment(), extractExports(), __filename, main(), mergeSmallBatches(), normalizeRelativePathForMatch() (+3 more)

### Community 123 - "test_contextual_prefix.py"
Cohesion: 0.36
Nodes (11): assert_eq(), assert_true(), Fail, main(), SystemExit, Mock the network. Assert the API payload attaches cache_control to the     page, test_above_floor_returns_ephemeral(), test_at_floor_returns_ephemeral() (+3 more)

### Community 124 - "test_tiling_check.py"
Cohesion: 0.36
Nodes (11): assert_eq(), assert_true(), Fail, SystemExit, test_body_hash_model_scoped(), test_cache_schema(), test_cosine(), test_frontmatter() (+3 more)

### Community 125 - "vite.config.ts"
Cohesion: 0.33
Nodes (10): configureServer(), detectLanguage(), findGraphFile(), graphFileCandidates(), graphFilePathSet(), normalizeGraphPath(), projectRootFromGraphFile(), readSourceFile() (+2 more)

### Community 126 - "build"
Cohesion: 0.17
Nodes (12): build, appId, asar, copyright, dmg, electronLanguages, electronVersion, extraResources (+4 more)

### Community 127 - "manifest.json"
Cohesion: 0.18
Nodes (10): author, authorUrl, description, fundingUrl, helpUrl, id, isDesktopOnly, minAppVersion (+2 more)

### Community 128 - "containers.ts"
Cohesion: 0.31
Nodes (7): commonPrefix(), deriveContainers(), DeriveResult, firstSegment(), groupByFolder(), shouldFallbackToCommunity(), detectCommunities()

### Community 129 - "plugins.ts"
Cohesion: 0.36
Nodes (10): assertSafeId(), fetchText(), fileExists(), getPluginAsset(), InstalledPlugin, installFromGithub(), listInstalled(), PluginManifest (+2 more)

### Community 131 - "marketplace.json"
Cohesion: 0.20
Nodes (9): metadata, description, version, name, owner, name, url, plugins (+1 more)

### Community 132 - "eq"
Cohesion: 0.22
Nodes (10): createHeader(), D(), display(), eq(), F(), g(), h(), m() (+2 more)

### Community 133 - "main"
Cohesion: 0.29
Nodes (9): main(), parse_corpus(), Returns (top1_success, top5_success) per the scoring rules., Parse the ### <id> blocks into a list of query dicts., Returns ordered list of page_paths from v1.7 retrieve.py., Returns ordered list of page_paths from v1.6 baseline-v16.py., run_v16(), run_v17() (+1 more)

### Community 134 - "load_graph"
Cohesion: 0.33
Nodes (9): load_graph(), main(), merge_graphs(), _num(), Any, Path, Coerce a value to float for safe comparison (handles string weights)., Load and minimally validate a knowledge graph JSON file. (+1 more)

### Community 135 - "manifest.json"
Cohesion: 0.22
Nodes (8): author, authorUrl, description, id, isDesktopOnly, minAppVersion, name, version

### Community 136 - "constructor"
Cohesion: 0.25
Nodes (7): constructor(), decorate(), getBannerData(), getBannerDataFromFile(), parseBannerPos(), refreshViews(), update()

### Community 137 - "manifest.json"
Cohesion: 0.22
Nodes (8): author, authorUrl, description, id, isDesktopOnly, minAppVersion, name, version

### Community 138 - "kc"
Cohesion: 0.36
Nodes (9): componentDidMount(), componentDidUpdate(), configureIntroJs(), jc(), kc(), reCalculateColumnCount(), reCalculateColumnCountDebounce(), renderHints() (+1 more)

### Community 139 - "manifest.json"
Cohesion: 0.22
Nodes (8): author, authorUrl, description, id, isDesktopOnly, minAppVersion, name, version

### Community 140 - "package.json"
Cohesion: 0.22
Nodes (8): author, description, homepage, license, main, name, private, version

### Community 141 - "RightSidebar.tsx"
Cohesion: 0.31
Nodes (7): BacklinksPanel(), name(), OutgoingPanel(), OutlinePanel(), RightSidebar(), TABS, outline()

### Community 142 - "onload"
Cohesion: 0.25
Nodes (8): getSettingValue(), lintBannerSource(), loadExtension(), loadListeners(), loadPrecheck(), loadProcessor(), loadStyles(), onload()

### Community 143 - "baseline_query"
Cohesion: 0.39
Nodes (7): baseline_query(), main(), page_paths(), Return list of {path, score, distinct, total} for top-K pages., Score by distinct-query-term-presence + boost if cited in hot/index.      Return, score_page(), tokenize()

### Community 144 - "CodeViewer.tsx"
Cohesion: 0.36
Nodes (7): CodeViewer(), CodeViewerProps, fallbackLanguage(), fileContentUrl(), formatBytes(), SourceFile, SourceState

### Community 145 - "layerStats.ts"
Cohesion: 0.29
Nodes (5): Complexity, computeLayerStats(), LayerStats, indexById(), layer()

### Community 146 - "package.json"
Cohesion: 0.25
Nodes (7): description, files, license, main, name, type, version

### Community 147 - "package.json"
Cohesion: 0.25
Nodes (7): description, files, license, main, name, type, version

### Community 148 - "generate-ignore.mjs"
Cohesion: 0.25
Nodes (6): __dirname, outDir, outPath, pluginRoot, projectRoot, require

### Community 149 - "merge"
Cohesion: 0.43
Nodes (7): main(), merge(), normalize_edge_type(), normalize_entity_name(), normalize_node_type(), Path, Normalize entity names for deduplication.

### Community 150 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, dev, dist, dist:dir, dist:publish, start, typecheck

### Community 151 - "CalendarSettingsTab"
Cohesion: 0.29
Nodes (3): CalendarSettingsTab, getSavedSourceSettings(), SourceSettingsModal

### Community 153 - "linux"
Cohesion: 0.29
Nodes (7): linux, artifactName, category, icon, maintainer, synopsis, target

### Community 154 - "build.mjs"
Cohesion: 0.29
Nodes (6): desktopDir, genServer, here, repoDir, serverDistEntry, serverPublic

### Community 155 - "HtmlBlockWidget"
Cohesion: 0.29
Nodes (3): HTML_DROP_TAGS, HtmlBlockWidget, sanitizeHtml()

### Community 156 - "import_sibling"
Cohesion: 0.60
Nodes (5): chunk_snippet(), import_sibling(), log(), main(), Import a hyphenated sibling .py file as a Python module.      Wrapped in try/exc

### Community 157 - "test_wiki_lock.sh"
Cohesion: 0.47
Nodes (4): assert_eq(), test_wiki_lock.sh script, WIKI_LOCK_VAULT, wl()

### Community 158 - "benchmark-layout.mjs"
Cohesion: 0.53
Nodes (5): applyElkLayout(), bench(), elk, fillDims(), makeGraph()

### Community 159 - "mac"
Cohesion: 0.33
Nodes (6): mac, artifactName, category, darkModeSupport, icon, target

### Community 163 - "loadCommands"
Cohesion: 0.40
Nodes (5): loadCommands(), pasteBanner(), removeBanner(), removeIcon(), toggleBannerLock()

### Community 164 - "detect-transport.sh"
Cohesion: 0.60
Nodes (3): log(), detect-transport.sh script, snapshot()

### Community 165 - "assert_eq"
Cohesion: 0.70
Nodes (4): assert_eq(), fail(), pass(), test_allocate_address.sh script

### Community 166 - "test_concurrent_write.sh"
Cohesion: 0.60
Nodes (4): assert_eq(), test_concurrent_write.sh script, WIKI_LOCK_VAULT, worker()

### Community 167 - "bench"
Cohesion: 0.70
Nodes (4): aggregateAfter(), aggregateBefore(), bench(), makeGraph()

### Community 168 - "nsis"
Cohesion: 0.40
Nodes (5): nsis, allowToChangeInstallationDirectory, deleteAppDataOnUninstall, oneClick, perMachine

### Community 171 - "setup-mode.sh"
Cohesion: 0.83
Nodes (3): say(), setup-mode.sh script, warn()

### Community 172 - "setup-retrieve.sh"
Cohesion: 0.83
Nodes (3): say(), setup-retrieve.sh script, warn()

### Community 173 - "onunload"
Cohesion: 0.50
Nodes (4): onunload(), unloadBanners(), unloadListeners(), unloadStyles()

### Community 175 - "win"
Cohesion: 0.50
Nodes (4): win, artifactName, icon, target

### Community 176 - "devDependencies"
Cohesion: 0.50
Nodes (4): devDependencies, electron, electron-builder, esbuild

### Community 181 - "Hu"
Cohesion: 0.67
Nodes (3): Ci(), Ei(), Hu()

### Community 182 - "upsertBannerData"
Cohesion: 0.67
Nodes (3): formatYamlFields(), getFileByPath(), upsertBannerData()

### Community 185 - "directories"
Cohesion: 0.67
Nodes (3): directories, buildResources, output

## Knowledge Gaps
- **688 isolated node(s):** `$schema`, `name`, `name`, `url`, `description` (+683 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `i()` connect `n` to `main.js`, `Community 1`, `r`, `eq`, `error`, `f`, `init$1`, `get`, `main.js`, `kc`, `init`, `useStore`, `livePreview.ts`, `useDashboardStore`, `CanvasView.tsx`, `py`, `CalendarSettingsTab`, `index.ts`, `StructuralAnalysis`, `DomainGraphView.tsx`, `GraphView.tsx`, `onOpen`, `start`, `Tn`, `TreeSitterNode`, `fn`, `GraphView.tsx`, `dart-extractor.ts`, `next_state`, `findChild`, `G3`, `java-extractor.ts`, `kotlin-extractor.ts`, `findChildren`, `cpp-extractor.ts`, `KnowledgeGraphView.tsx`, `GoExtractor`, `PythonExtractor`?**
  _High betweenness centrality (0.197) - this node is a cross-community bridge._
- **Why does `c()` connect `n` to `main.js`, `r`, `eq`, `f`, `error`, `main.js`, `useStore`, `extract-import-map.mjs`, `CanvasView.tsx`, `py`, `DomainGraphView.tsx`, `handleDrop`, `format`, `display`, `Tn`, `fn`, `dart-extractor.ts`, `FileTree.tsx`, `next_state`, `downloadWasm`, `suggest.ts`, `main.ts`, `KnowledgeGraphView.tsx`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Why does `n()` connect `n` to `main.js`, `r`, `eq`, `f`, `error`, `constructor`, `main.js`, `kc`, `get`, `search.ts`, `useDashboardStore`, `layerStats.ts`, `CanvasView.tsx`, `py`, `GraphView.tsx`, `onOpen`, `start`, `bench`, `Editor.tsx`, `rendercanvas.ts`, `display`, `Tn`, `fn`, `GraphView.tsx`, `next_state`, `downloadWasm`, `getImagesInFolder`, `G3`, `KnowledgeGraph`, `index.ts`, `Dv`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 167 inferred relationships involving `n()` (e.g. with `constructor()` and `getImagesInFolder()`) actually correct?**
  _`n()` has 167 INFERRED edges - model-reasoned connections that need verification._
- **Are the 140 inferred relationships involving `r()` (e.g. with `constructor()` and `.isDragModHeld()`) actually correct?**
  _`r()` has 140 INFERRED edges - model-reasoned connections that need verification._
- **Are the 146 inferred relationships involving `i()` (e.g. with `.saveAllSourceSettings()` and `create_if_block_1$1()`) actually correct?**
  _`i()` has 146 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `name`, `name` to the rest of the system?**
  _791 weakly-connected nodes found - possible documentation gaps or missing edges._