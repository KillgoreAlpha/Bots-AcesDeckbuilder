# graphify
- **graphify** (`.claude/skills/graphify/SKILL.md`) - any input to knowledge graph. Trigger: `/graphify`
When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

# claude-obsidian
- **wiki** (`.claude/skills/wiki/SKILL.md`) - setup/scaffold the PKM wiki vault. Trigger: `/wiki`
- **autoresearch** (`.claude/skills/autoresearch/SKILL.md`) - autonomous research loop that files results into the vault. Trigger: `/autoresearch`
- **canvas** (`.claude/skills/canvas/SKILL.md`) - visual canvas layer. Trigger: `/canvas`
- **think** (`.claude/skills/think/SKILL.md`) - 10-principle thinking loop. Trigger: `/think`
- **save** (`.claude/skills/save/SKILL.md`) - file the current conversation into the vault. Trigger: `/save`
The vault root is `wiki-vault/`, not the repo root — see the root `CLAUDE.md` "claude-obsidian wiki vault" section before using any of these.

# mattpocock/skills

Vendored from https://github.com/mattpocock/skills (`.claude/vendor/mattpocock-skills/`) into `.claude/skills/`, same copy-in pattern as claude-obsidian above. Engineering discipline skills — alignment, TDD, architecture, triage — usable standalone or chained together.

**Run `/setup-matt-pocock-skills` once** before using the others below — it configures the issue tracker (GitHub/Linear/local files), triage labels, and doc locations for this repo.

- **ask-matt** — router: "which skill fits my situation?" Trigger: `/ask-matt`
- **grill-with-docs** — alignment interview that also updates `CONTEXT.md`/ADRs. Trigger: `/grill-with-docs`
- **triage** — move issues through a triage state machine. Trigger: `/triage`
- **improve-codebase-architecture** — scan for deepening opportunities, present as an HTML report. Trigger: `/improve-codebase-architecture`
- **to-spec** — turn the current conversation into a spec, publish to the issue tracker. Trigger: `/to-spec`
- **to-tickets** — break a plan/spec into tracer-bullet tickets with blocking edges. Trigger: `/to-tickets`
- **implement** — build from a spec/tickets, driving `/tdd` and closing with `/code-review`. Trigger: `/implement`
- **wayfinder** — plan work too large for one session as investigation tickets. Trigger: `/wayfinder`
- **grill-me** — relentless interview about a plan until every branch resolves. Trigger: `/grill-me`
- **handoff** — compact the conversation into a handoff doc for another agent. Trigger: `/handoff`
- **teach** — teach a concept over multiple sessions using the cwd as a stateful workspace. Trigger: `/teach`
- **writing-great-skills** — reference for writing/editing skills well. Trigger: `/writing-great-skills`

Model-invoked (reachable automatically, no slash trigger needed): **prototype**, **diagnosing-bugs**, **research**, **tdd**, **domain-modeling**, **codebase-design**, **code-review**, **grilling**.

Only `engineering/` and `productivity/` skills were vendored (per the upstream `.claude-plugin/plugin.json`) — `misc/`, `personal/`, `in-progress/`, and `deprecated/` skills were intentionally left out.

# okf-skills (Open Knowledge Format)

Vendored from https://github.com/scaccogatto/okf-skills (`.claude/vendor/okf-skills/`) into `.claude/skills/`, same copy-in pattern as above. OKF represents knowledge as a directory of markdown files with YAML frontmatter — minimal by design, no schema registry, no runtime. The one hard conformance rule (spec §9): every non-reserved `.md` file has parseable frontmatter with a non-empty `type`. `index.md` and `log.md` are reserved names (directory listing / dated change log) and exempt from the `type` requirement.

- **okf** — produce, maintain, or consume an OKF bundle. Modes: `produce <dir>` (create/extend), `maintain` (sync after a change), `consume` (read as context). Trigger: `/okf`
- **validate** — deterministic conformance checker (`uv run .claude/skills/validate/scripts/okf_validate.py <bundle-dir> --strict`). Run before committing bundle changes. Trigger: `/validate`
- **visualize** — render a bundle as a single self-contained interactive HTML graph (`uv run .claude/skills/visualize/scripts/okf_visualize.py <bundle-dir>`). Trigger: `/visualize`

Default bundle location is `.okf/` at a repo root — not used by this repo yet. See the root `CLAUDE.md` if/when a bundle is adopted here.
