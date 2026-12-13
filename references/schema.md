# Roadmap Data & Registry Schema

Every roadmap page is a lightweight HTML file (copied from `resources/roadmaps/roadmap-template.html`) containing a single `<script type="application/json" id="roadmap-data">` block. The shared `engine.css` and `engine.js` handle all rendering, SVG path curves, filters, persistence, and cross-roadmap deep-linking.

## 1. Registry (`roadmaps/registry.js`)

Defines `window.ROADMAP_REGISTRY`, an array of roadmap entries used by:
- The Hub (`index.html`)
- The topbar switcher and sticky hamburger menu
- Cross-roadmap link resolution (`crossLinks`)

```js
window.ROADMAP_REGISTRY = [
  {
    id: 'mathematics',               // Must match meta.id in the HTML file
    title: 'Mathematics',            // Display name in menus and Hub
    subtitle: 'From Basics to Advanced',
    icon: '∑',                       // Single emoji or Unicode glyph
    color: '#2563eb',                // Hex accent color for Hub & sticky menu icon
    file: 'mathematics.html'         // Filename inside roadmaps/
  }
];
```

## 2. Roadmap JSON (`#roadmap-data`)

### `meta` (required)
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Kebab-case unique identifier (must match `registry.js` `id` and `localStorage` key). |
| `shortTitle` | `string` | Compact label shown in the sticky hamburger button. |
| `icon` | `string` | Single glyph/emoji displayed in the brand mark. |
| `domain` | `string` | Eyebrow text (e.g., `"Physics · Beginner → Expert"`). |
| `title` | `string` | Main H1 title of the roadmap. |
| `subtitle` | `string` | 1–2 sentence overview of the journey. |
| `language` | `string` | BCP-47 tag (e.g., `"en"`, `"pt-BR"`). Match the user's language. |

### `tiers` (array, 4–5 tiers recommended)
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Unique tier anchor (e.g., `"tier-1"` ... `"tier-5"`). |
| `number` | `number` | 1-indexed phase number. |
| `level` | `string` | Skill level label (e.g., `"Beginner"`, `"Intermediate"`, `"Practitioner"`, `"Advanced"`, `"Expert"`). |
| `name` | `string` | Phase title. |
| `tagline` | `string` | Short description of what the learner achieves in this tier. |
| `colorVar` | `string` | CSS variable: `"--tier-1"` through `"--tier-5"`. |
| `softVar` | `string` | CSS variable: `"--tier-1-soft"` through `"--tier-5-soft"`. |
| `milestone` | `object` | Optional (strongly recommended) phase checkpoint: `{ id, title, description, criteria: string[] }`. |
| `rows` | `array` | Ordered top-to-bottom layers of nodes or specialization tracks. |

### `rows` items (2 types)

1. **Standard Row** (1 to 3 nodes centered horizontally):
```json
{
  "label": "Optional Layer Label",
  "nodes": [ /* Node[] */ ]
}
```

2. **Specialization Tracks Row** (parallel vertical branches — ideal for Tier 5):
```json
{
  "type": "tracks",
  "label": "Choose Your Specialization Track",
  "tracks": [
    {
      "id": "track-unique-id",
      "title": "Track Name",
      "nodes": [ /* Node[] stacked vertically in this branch */ ]
    }
  ]
}
```

### `Node` object
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | Unique kebab-case ID within the roadmap. |
| `title` | `string` | Yes | Clear topic name. |
| `priority` | `"core" \| "recommended" \| "optional"` | Yes | `"core"` = essential path; `"recommended"` = strong companion; `"optional"` = specialization/elective (dashed SVG line). |
| `estimatedHours` | `number` | Yes | Realistic study + practice hours. |
| `prereqs` | `string[]` | Yes | Array of `node.id` values within the **same** roadmap. The engine draws SVG Bézier curves from each prereq to this node. |
| `why` | `string` | Yes | 1–2 sentences explaining why this topic matters. |
| `checklist` | `string[]` | Yes | 3–6 concrete sub-skills or concepts to master. |
| `pitfalls` | `string[]` | Recommended | 1–3 common mistakes learners make on this topic. |
| `completionCriterion` | `string` | Yes | Actionable statement: *"You have mastered this topic when..."* |
| `resources` | `Resource[]` | Yes | Curated learning materials. |
| `crossLinks` | `CrossLink[]` | Optional | Links to related nodes in **other** roadmaps in the hub. |

### `Resource` object
```json
{
  "title": "Resource Title — Author / Platform",
  "url": "https://...",
  "type": "curso | livro | video | pratica",
  "free": true,
  "drive": false,
  "level": "essencial | aprofundamento"
}
```
- Set `"drive": true` when linking to a file in the user's personal Google Drive (`https://drive.google.com/file/d/<FILE_ID>/view`) so the UI displays the **`☁ Meu Drive`** badge.

### `CrossLink` object
```json
{
  "roadmapId": "mathematics",
  "nodeId": "linear-algebra",
  "relation": "prereq",
  "label": "Linear Algebra",
  "note": "Quantum states are vectors and observables are Hermitian operators."
}
```
- `relation`: `"prereq"` (foundation in the other roadmap), `"applies_to"` (applied in the other roadmap), or `"related"` (conceptual bridge).
- Both `roadmapId` and `nodeId` **must exist** in the target roadmap. Deep-linking (`<file>#node=<nodeId>`) and live completion sync (`✓`) work automatically.
