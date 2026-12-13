---
name: mastery-roadmap
description: >-
  Design, create, update, and interconnect interactive Beginner-to-Expert web
  learning roadmaps and curricula for any subject. Use when the user asks to
  create a study roadmap, curriculum, learning path, add a new subject to an
  existing roadmap hub, link related topics across roadmaps, or integrate their
  personal e-books (local or Google Drive) into a roadmap.
---

# Mastery Roadmap

Build and maintain zero-build, interactive **Beginner → Expert** web roadmaps with dynamic SVG path graphs, specialization branches, progress persistence (`localStorage`), a multi-roadmap Hub + sticky menu switcher, and cross-roadmap topic bridges.

Read these companion references when designing or editing data:
- [Schema Reference](./references/schema.md) — exact JSON contract for `#roadmap-data` and `registry.js`.
- [Pedagogical Guidelines](./references/pedagogy.md) — 5-tier progression, graph hygiene, milestones, and cross-links.

## Target Workspace Architecture

Every roadmap hub created with this skill uses this static layout (opens directly via `file://` or GitHub Pages):

```text
<workspace>/
├── index.html                  # Hub listing all roadmaps with live progress
└── roadmaps/
    ├── engine.css              # Shared design system, SVG paths, sticky menu & drawer
    ├── engine.js               # Interactive graph renderer, cross-links & state
    ├── registry.js             # Central catalog of roadmaps
    └── <subject-slug>.html     # One lightweight HTML data file per roadmap
```

Never duplicate `engine.css` or `engine.js` into individual roadmap pages — keep each roadmap focused strictly on its JSON payload.

---

## Workflow 1: Create a New Roadmap (First Time or Adding to a Hub)

1. **Check the target workspace**:
   - If `index.html`, `roadmaps/engine.css`, `roadmaps/engine.js`, or `roadmaps/registry.js` do **not** exist yet, copy the clean starter files from this skill's [`resources/`](./resources/) directory into the target workspace.
   - If the hub already exists, inspect `roadmaps/registry.js` and existing `roadmaps/*.html` files so you can preserve all existing roadmaps and discover cross-roadmap connection opportunities.

2. **Match the user's language & scope**:
   - Write all roadmap content (`title`, `subtitle`, `why`, `checklist`, `pitfalls`, `completionCriterion`, `milestone`) in the **same language** the user is using.
   - Unless the user requests a compact guide, structure the curriculum into **5 progressive tiers** (*Beginner → Intermediate → Practitioner → Advanced → Expert*) with **14–24 nodes**, ending Tier 5 with a `"type": "tracks"` bifurcation row containing 3–4 specialization tracks.

3. **Create `roadmaps/<subject-slug>.html`**:
   - Start from [`resources/roadmaps/roadmap-template.html`](./resources/roadmaps/roadmap-template.html).
   - Follow [references/schema.md](./references/schema.md) and [references/pedagogy.md](./references/pedagogy.md).
   - Ensure every node has:
     - Unique kebab-case `id`, realistic `estimatedHours`, and `priority` (`"core"`, `"recommended"`, or `"optional"`).
     - Strict top-to-bottom `prereqs` (only direct prerequisites from earlier rows; never circular).
     - High-signal `why`, 3–5 concrete `checklist` items, 1–2 `pitfalls`, an actionable `completionCriterion`, and real curated `resources`.

4. **Register the roadmap in `roadmaps/registry.js`**:
   - Add one entry to `window.ROADMAP_REGISTRY` with matching `id`, `title`, `subtitle`, `icon`, `color`, and `file`.
   - Do not remove existing entries.

5. **Add Cross-Roadmap Connections (when multiple roadmaps exist)**:
   - Look for genuine conceptual or prerequisite bridges between the new roadmap and existing ones in the hub.
   - Add `crossLinks` (`{ roadmapId, nodeId, relation, label, note }`) on the new roadmap's nodes and, when appropriate, add the reciprocal `crossLinks` on the existing roadmap's nodes (`relation: "applies_to"` ↔ `"prereq"`).

6. **Validate before finishing**:
   - Run the bundled validator script against the target workspace:
     ```bash
     node <path-to-this-skill>/scripts/validate.mjs <target-workspace>
     ```
   - Fix every reported issue (invalid JSON, duplicate IDs, broken `prereqs`, circular dependencies, or unresolved `crossLinks`) until validation passes cleanly.

---

## Workflow 2: Update or Expand an Existing Roadmap

When the user asks to modify an existing roadmap (e.g., add topics, add a specialization track, refine prerequisites, or reorganize tiers):
1. Read `roadmaps/<subject-slug>.html` and locate `<script type="application/json" id="roadmap-data">`.
2. **Preserve existing node `id` values** whenever possible — changing an `id` resets the user's saved `localStorage` progress for that node and can break incoming `crossLinks` from other roadmaps.
3. If you must rename or remove a node, grep all `roadmaps/*.html` files and update any `prereqs` or `crossLinks` referencing it.
4. Re-run `scripts/validate.mjs` to confirm zero broken references.

---

## Workflow 3: Integrate User's Personal Library (Google Drive or Local Books)

When the user shares a Google Drive folder URL (or local list of e-books/notes) to attach to a roadmap:
1. List all files in the folder (using the `gdrive` skill/CLI if it is a Drive URL, or filesystem tools if local). Check for any study-order notes file inside the folder.
2. Map each relevant book/document to the most appropriate topic node(s) in `roadmaps/<subject-slug>.html`.
3. Insert Drive files at the **top** of each node's `resources` array with:
   ```json
   {
     "title": "Clean Book Title — Author",
     "url": "https://drive.google.com/file/d/<FILE_ID>/view",
     "type": "livro",
     "free": true,
     "drive": true,
     "level": "essencial"
   }
   ```
   Setting `"drive": true` displays the **`☁ Meu Drive`** badge in the UI. Keep existing high-value web resources below the Drive books.
4. Re-run `scripts/validate.mjs` to verify JSON integrity.

---

## Workflow 4: Upgrade the Shared Engine

Only edit `roadmaps/engine.css` or `roadmaps/engine.js` when the user explicitly requests a UI, layout, or feature change. Keep the engine 100% static (no bundler, no external runtime CDN dependencies) so every roadmap continues to work offline via `file://`.
