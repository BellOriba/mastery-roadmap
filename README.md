# mastery-roadmap

An AI Agent **Skill** (`SKILL.md`) that directs coding and research agents to design, build, interconnect, and maintain rich **Beginner → Expert** interactive web roadmaps and curricula for **any subject** (from Mathematics and Physics to Cybersecurity, 3D Modeling, Music, or Finance).

## What This Skill Does

When activated, an AI agent using `mastery-roadmap` will:

1. **Scaffold a zero-build static roadmap workspace** (runs directly via `file://` or GitHub Pages — no bundler or server required).
2. **Design a rigorous 5-tier mastery curriculum** (*Beginner → Intermediate → Practitioner → Advanced → Expert*) with explicit prerequisites, realistic hour estimates, mastery checklists, completion criteria, common pitfalls, curated resources, and phase milestones.
3. **Render an interactive visual path graph**:
   - Dynamic **SVG Bézier curves** connecting prerequisites, convergences, and parallel specialization branches.
   - Hover highlighting (prerequisites in amber, unlocked topics in blue) and completed-path lighting (green).
   - Slide-over detail drawer (`<dialog>`) with 4-state status selector, interactive checklists, and personal notes saved in `localStorage`.
   - Search, status/priority filters, light/dark theme, JSON progress export/import, and a dynamic **"Recommended Next Step"** guide.
4. **Support multiple roadmaps in one Hub**:
   - Central `index.html` hub + topbar switcher + sticky hamburger dropdown menu when scrolling.
   - Adding a new subject only requires creating one lightweight HTML data file and registering one entry in `roadmaps/registry.js`.
5. **Create Cross-Roadmap Connections**:
   - Link related topics across different disciplines (e.g., *Linear Algebra* in Mathematics ↔ *Quantum Mechanics* in Physics) with deep-linking (`#node=<id>`) and live completion badges synced through `localStorage`.
6. **Integrate Personal Libraries (Optional)**:
   - When the user shares local folders or Google Drive book folders, map their e-books directly into topic resources with a `☁ Meu Drive` badge.
7. **Validate Everything Automatically**:
   - Run `scripts/validate.mjs` to verify JSON syntax, unique IDs, internal prerequisites, and cross-roadmap links before finishing.

## Repository Structure

```text
mastery-roadmap/
├── SKILL.md                           # Main agent skill instructions & workflow
├── README.md                          # Project overview & installation guide
├── LICENSE                            # MIT License
├── references/
│   ├── schema.md                      # Complete JSON schema for roadmap data & registry
│   └── pedagogy.md                    # Curriculum design guidelines (Beginner → Expert)
├── resources/                         # Clean reusable web engine & templates (no personal content)
│   ├── index.html                     # Multi-roadmap Hub template
│   └── roadmaps/
│       ├── engine.css                 # Shared design system, SVG graph, sticky menu & drawer
│       ├── engine.js                  # Interactive renderer, state, cross-links & deep-linking
│       ├── registry.js                # Clean starter registry
│       └── roadmap-template.html      # Minimal starter HTML for any new roadmap
└── scripts/
    └── validate.mjs                   # Automated integrity validator for roadmaps & cross-links
```

## Installation

Clone this repository into your agent's skills directory:

### Antigravity (Global)
```bash
git clone https://github.com/<your-username>/mastery-roadmap.git ~/.gemini/config/skills/mastery-roadmap
```

### Project-Local (Antigravity / Compatible Agents)
```bash
git clone https://github.com/<your-username>/mastery-roadmap.git .agents/skills/mastery-roadmap
```

## Example Prompts

- *"Create a mastery roadmap for Rust from beginner to expert."*
- *"Add a Machine Learning roadmap to my hub and connect its math prerequisites to my Mathematics roadmap."*
- *"Here is my Google Drive folder of Physics e-books — link them into the corresponding topics of my Physics roadmap."*
- *"Add a new specialization track for Embedded Systems in my Rust roadmap."*

## License

MIT — see [LICENSE](LICENSE).
