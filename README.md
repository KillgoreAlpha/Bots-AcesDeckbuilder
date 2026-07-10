# Bots and Aces Deckbuilder

A deckbuilding platform for the **Bots and Aces** tabletop card game. Build, validate, and share decks with full enforcement of game rules.

## Stack

- **Next.js 15** / TypeScript 5
- **Tailwind CSS 4**
- **MySQL** (MariaDB) + **Prisma 6**
- **NextAuth** (JWT, credentials)
- **Docker** (single-container standalone build with embedded MariaDB)

## Features

- **6 card types**: Weapons, Attacks, Sub-Systems, Skills, Terrain, Extras (tokens/reference cards)
- **Deck validation**: build points, pilot rank, format rules, card copy limits
- **Deck cover art**: upload custom JPG/PNG per deck
- **Profile photos**: upload and crop a personal avatar
- **Social**: likes, comments, view tracking, activity feed
- **Search**: full-text search across cards and decks, filterable by type
- **Analytics**: card popularity and deck performance stats
- **Export**: PDF (with smart extras selection), ZIP image pack, JSON, CSV, plain text
- **Import**: deck import from JSON file or URL clone
- **Precon decks**: starter decks auto-imported on container startup from `public/precons/*.json`
- **Admin**: card and deck management for admin users
- **Accounts**: unique usernames enforced; email private except on own account page

## Local Development

```bash
npm install
npm run dev        # dev server at http://localhost:3000
npm test           # run test suite
npm run build      # production build
```

Requires a MySQL database. Copy `.env.example` to `.env` and fill in your values before starting.

## Docker Deployment

The production image is published to GitHub Container Registry automatically on every push to `main`.

### Pull and run (standard deploy)

```bash
# Copy and edit the env file
cp .env.example .env
# edit .env — set real values; generate secrets with: openssl rand -base64 32

# Start
docker compose pull
docker compose up -d
```

The container handles everything on first boot: database initialization, schema migration, card seeding, and precon deck import. No manual seeding steps needed.

**Subsequent deploys:**

```bash
docker compose pull
docker compose up -d
```

### Build the image locally (no cache)

Use this when you need to test a clean build or verify the Dockerfile from scratch:

```bash
docker build --no-cache \
  --build-arg CARD_IMAGES_URL="" \
  -t botsandacesdeckbuilder:local .
```

Omit `--build-arg CARD_IMAGES_URL=""` if you want the build to download card images from the release (requires the GitHub token to be available in the build environment).

To run the locally built image:

```bash
docker run -d --name bots-and-aces -p 3333:3000 \
  --env-file .env \
  -v ./data/mysql:/var/lib/mysql \
  -v ./data/uploads:/app/public/uploads \
  botsandacesdeckbuilder:local
```

---

## Environment Variables

All configuration is passed via environment variables (or `.env` when using docker compose).

| Variable | Required | Auto-generated | Description |
|---|---|---|---|
| `NEXTAUTH_URL` | Yes | No | Public URL of the app, e.g. `http://192.168.1.10:3333` |
| `NEXTAUTH_SECRET` | Yes | Yes | Random secret for JWT signing — generate with `openssl rand -base64 32` |
| `MYSQL_DATABASE` | Yes | No | Name of the MySQL database, e.g. `botsandaces` |
| `MYSQL_USER` | Yes | No | MySQL app user, e.g. `dbuser` |
| `MYSQL_PASSWORD` | Yes | Yes | Password for the app MySQL user |
| `MYSQL_ROOT_PASSWORD` | Yes | Yes | MySQL root password |
| `CRON_SECRET` | Yes | Yes | Bearer token used to authenticate the analytics cron endpoint |
| `ADMIN_SECRET` | No | Yes | Password for the auto-created `CBG-Admin` account; skipped if not set |
| `RESEND_API_KEY` | No | No | API key for transactional email via Resend; email features disabled if omitted |
| `RUN_MIGRATIONS` | No | No | Set to `true` to run `prisma db push` on startup (default: off) |
| `SEED_DATABASE` | No | No | `true` forces a full card seed; `false` skips it; omit to auto-seed only when no cards exist |
| `DATA_PATH` | No | No | Host path for persistent MySQL data and uploads (used in docker compose) |
| `APP_PORT` | No | No | Host port to expose the web UI on (docker compose only, default: `3333`) |

**Auto-generated** secrets are written to `secrets.env` on first boot (path set by `SECRETS_FILE`, default `/app/secrets.env`). Mount a persistent volume at that path to preserve secrets across container restarts. Secrets already set via `-e` flags always take priority.

---

## Card Images

Card images (~560 MB) are not stored in git. They are downloaded automatically from the `card-images-v1` GitHub release during the Docker image build — no manual steps needed for normal deploys.

### Updating card images

1. Download fresh images:
   ```bash
   bash scripts/download-cards.sh
   ```
   This downloads all images into `card-photos/` and creates a dated zip archive.

2. Copy images into the public directory:
   ```bash
   cp -r card-photos/attacks card-photos/extras card-photos/skills \
         card-photos/sub-systems card-photos/terrain card-photos/weapons \
         public/card-images/
   ```

3. Create a proper tar archive:
   ```bash
   tar -czf /tmp/card-images.tar.gz -C public/ card-images
   ```

4. Replace the asset on the GitHub release:
   ```bash
   gh release delete-asset card-images-v1 card-images.tar.gz --yes
   gh release upload card-images-v1 /tmp/card-images.tar.gz
   ```

The CI build will automatically use the updated asset on the next push to `main`.

---

## Precon Decks

Place JSON files in `public/precons/` to have them automatically imported as public decks owned by `CBG-Admin` on container startup. The import is idempotent — existing decks are skipped by title.

**Precon JSON format:**

```json
{
  "title": "Starter Loadout",
  "description": "A beginner-friendly deck.",
  "pilotRank": 1,
  "buildPoints": 50,
  "isPublic": true,
  "isLegal": true,
  "coverImage": null,
  "weaponSystems": [],
  "cards": [
    { "cardType": "weapon",  "cardNumber": "W001", "quantity": 1 },
    { "cardType": "attack",  "cardNumber": "A001", "quantity": 3 },
    { "cardType": "terrain", "cardNumber": "T001", "quantity": 1 }
  ]
}
```

Valid `cardType` values: `weapon`, `attack`, `sub_system`, `skill`, `terrain`, `extra`.

---

## Database

The card database is maintained in `database.xlsx` (source of truth). To regenerate `prisma/seeds.json` from the spreadsheet:

```bash
node scripts/database-to-json.js
```

Then commit both files together.

## Testing

```bash
npm test
npm run test:watch
```

Test suites cover deck validation, card rendering, API endpoints, UI components, search, analytics, and account management.

## Knowledge Graph

Both graphs are published as [release assets](https://github.com/J3fwt/Bots-AcesDeckbuilder/releases/tag/v1.0.0) via `.github/workflows/release.yml` rather than linked as raw repo files — GitHub always serves raw `.html` from the repo as `text/plain`, but release assets keep their real content type and filename on download. The workflow runs automatically on push to `main` whenever `dashboard.html`, `vault-dashboard.html`, or `vault-viewer.html` changes, and can still be triggered manually via `workflow_dispatch` (defaults to the `v1.0.0` tag).

### Understand-Anything

An [Understand-Anything](https://github.com/Egonex-AI/Understand-Anything) knowledge graph of this codebase (`pages/`, `components/`, `lib/`, `prisma/`) lives at `.understand-anything/knowledge-graph.json` — 431 nodes, 617 edges, 14 layers, and a 28-step guided tour. Regenerate it with `/understand` after significant changes.

Interactive dashboard: [Download dashboard.html](https://github.com/J3fwt/Bots-AcesDeckbuilder/releases/download/v1.0.0/dashboard.html) — the real `understand-dashboard` app. Since the repo is private, it prompts for a GitHub personal access token on open and fetches the graph, config, and source files live from the repo; the token is kept only in that tab's sessionStorage.

### Graphify

A [graphify](https://github.com/Graphify-Labs/graphify) code graph lives at `graphify-out/graph.json` (1342 nodes, 2151 edges), with a report at `graphify-out/GRAPH_REPORT.md`. Regenerate with `graphify update .`. A `.graphifyignore` at the repo root excludes `.claude/` and `CLAUDE.md` — Claude Code's own config, skills, and vendored plugins aren't project source, so they're kept out of the graph and the vault below.

A **separate** graph over those excluded vendored viewer plugins (understand-anything-plugin, webobsidian, claude-obsidian) lives at `graphify-viewers-out/graphify-out/graph.json` (5163 nodes, 13883 edges) — for questions about the viewers' own source, not the deckbuilder app. Regenerate with `bash scripts/build-viewers-graph.sh`; see `graphify-viewers-out/README.md`. This graph also gets its own Obsidian vault (`graphify-viewers-out/graphify-out/obsidian/`) and `vault-index.json`, selectable as "Viewers Graph" in both live viewers below.

Both graphs rebuild automatically on commit/checkout once hooks are installed (one-time per clone, since git never tracks `.git/hooks/`): `graphify hook install && bash scripts/install-viewers-graph-hook.sh`.

### Obsidian

`graphify export obsidian` turns the graphify graph into a browsable Obsidian vault at `graphify-out/obsidian/` — one note per node (1342 notes), each with a working link back to its real source file (`**Source:** [path:line](../../path)`, verified against the repo so nothing points at a stale/renamed path) and a `## Connections` section linking related notes. Open the folder as a vault in Obsidian, or open any `.md` file directly.

The `vault-index.json` each live viewer reads (tree, graph edges, backlinks, tags, community coloring) is built with `python3 scripts/build_vault_index.py --vault-dir <vault> --graph <graph.json> --out <vault>/vault-index.json` — the same generalized script builds it for both the main graph's vault and the viewers graph's vault.

Both viewers below read live from this repo via the GitHub API at open time — nothing is embedded in the HTML file — and can browse **any of three** vaults: the graphify code graph, the [claude-obsidian wiki vault](#wiki-vault-claude-obsidian) below, or the [viewers graph](#viewers-graph) over the vendored viewer plugins — picked from the connect screen (defaults to the wiki vault). Since the repo is private, each one shows a small connect screen on load asking for a GitHub personal access token; the token is kept only in that browser tab's sessionStorage, never written to disk or sent anywhere but the GitHub API. Read-only browsing needs `repo:read`; editing the Wiki Vault in Vault Viewer & Editor (below) needs a token with Contents write access instead.

Interactive dashboard: [Download vault-dashboard.html](https://github.com/J3fwt/Bots-AcesDeckbuilder/releases/download/v1.0.0/vault-dashboard.html) — fetches the selected vault's graph live and aggregates it client-side. Search/filter notes by name, source path, community, or type, and switch to Graph view for a force-directed local-neighborhood graph of the selected note, or a whole-vault overview aggregated to communities, each colored distinctly.

Vault Viewer & Editor: [Download vault-viewer.html](https://github.com/J3fwt/Bots-AcesDeckbuilder/releases/download/v1.0.0/vault-viewer.html) — the real [WebObsidian](https://github.com/xnohat/webobsidian) app (file tree, live/reading views, Properties, tags, backlinks, full graph, search) as a single HTML file. Tree and graph metadata come from the selected vault's `vault-index.json`; each note's content is fetched live when you open it, and search queries GitHub's code search API. Graph view auto-colors every community/folder distinctly (seeded via WebObsidian's own Groups mechanism — no plugin changes needed); clicking a file in the sidebar while graph view is open flies to/highlights that note's node instead of opening it. **Editing is live for the Wiki Vault only** — Code Graph and Viewers Graph stay read-only since they're `graphify`-generated and would just get overwritten on the next regen. Edit, create, or delete Wiki Vault notes normally; a floating "Changes" panel lists everything pending, and "Push & open PR" commits them to a new branch and opens a pull request — never a direct commit to the connected branch.

### Wiki Vault (claude-obsidian)

A second, separate Obsidian vault at `wiki-vault/` is a general-purpose, self-organizing PKM vault — research notes, entities, and concepts, not code — powered by the vendored [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian) plugin (`.claude/vendor/claude-obsidian/`). Open `wiki-vault/` as its own vault in Obsidian; it's independent of `graphify-out/obsidian/` above, and it's the default vault in both live viewers.

In Claude Code: `/wiki` to scaffold it, `/autoresearch "topic"` for an autonomous web research loop that files results as wiki pages, `/canvas` for the visual layer, `/think` for the 10-principle reasoning loop, `/save` to file the current conversation. Wiki edits auto-commit (`wiki-vault/wiki/`, `.raw/`, `.vault-meta/` only) — this is scoped to the vault and doesn't apply to app source. See the root `CLAUDE.md` for the full integration notes.

### Open Knowledge Format (OKF)

`wiki-vault/wiki/` is also a conformant [Open Knowledge Format](https://github.com/GoogleCloudPlatform/knowledge-catalog/tree/main/okf) bundle — a minimal, vendor-neutral standard (markdown + YAML frontmatter, Apache-2.0) via the vendored [okf-skills](https://github.com/scaccogatto/okf-skills) toolkit (`.claude/vendor/okf-skills/`). This is additive, not a replacement: every claude-obsidian `wiki-*` skill above keeps working exactly as before. OKF's one hard rule (spec §9) is that every non-reserved `.md` file has YAML frontmatter with a non-empty `type` — already true of every note in this vault. `index.md` (per directory) and `log.md` are reserved filenames that carry no frontmatter of their own (the bundle-root `index.md` is the one exception, allowed only `okf_version`).

In Claude Code: `/okf` to produce, maintain, or consume an OKF bundle, `/validate <bundle-dir> --strict` to run the deterministic conformance checker (`uv run .claude/skills/validate/scripts/okf_validate.py wiki-vault/wiki --strict`), `/visualize <bundle-dir>` to render it as a self-contained interactive HTML graph. Only `wiki-vault/wiki/` is adopted as an OKF bundle here — `graphify-out/obsidian/` and the other knowledge graphs above are `graphify`-generated and out of scope.
