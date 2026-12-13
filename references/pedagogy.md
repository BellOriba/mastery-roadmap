# Curriculum & Pedagogical Design Guidelines

A mastery roadmap is **not** a flat list of links. Follow these principles so every generated roadmap genuinely takes a learner from zero to expert.

## 1. The 5-Tier Progression Model
Structure most comprehensive subjects into **5 tiers** (or 4 for narrower tools/skills):
1. **Tier 1 — Beginner (Foundations)**: Core vocabulary, tools, mental models, and eliminating base gaps. Keep prerequisites linear or gently branching (1–2 nodes per row).
2. **Tier 2 — Intermediate (Bridging & Fluency)**: Connecting foundational ideas, building independence, and introducing the discipline's core formalism or workflow.
3. **Tier 3 — Practitioner (Core Mastery)**: The heavy-lifting pillars used in real-world projects or university core curricula.
4. **Tier 4 — Advanced (Depth & Architecture/Rigor)**: Deep understanding of internals, proofs, theory, or production-grade pipelines.
5. **Tier 5 — Expert (Specialization Branches)**: Nobody becomes an expert in *everything*. Always use `"type": "tracks"` with 3–4 distinct parallel specialization tracks so learners choose a direction.

## 2. Graph & Visual Path Hygiene
Because the engine draws dynamic SVG Bézier curves between `prereqs` and dependent nodes:
- **Flow strictly top-to-bottom**: A node's `prereqs` should always live in an **earlier row** (or earlier in the same track column). Never create cycles or same-row prerequisites.
- **Avoid spaghetti graphs**: Give each node only its **direct** prerequisites (usually 1–2, at most 3). Transitive prerequisites are already implied by the path.
- **Balanced rows**: Place 1–3 nodes per standard row so cards stay readable and bifurcation curves look graceful.
- **Node count**: Aim for **14–24 well-crafted nodes** per full-subject roadmap — deep enough to cover Beginner → Expert without overwhelming the canvas.

## 3. High-Signal Node Content
- **`why`**: Connect the topic to what it unlocks. Avoid tautologies like *"Important to learn X"*.
- **`checklist`**: Write concrete, observable skills (3–5 items), not vague chapter titles.
- **`pitfalls`**: Call out real misconceptions that trip up learners (1–2 sharp items).
- **`completionCriterion`**: State a tangible test of mastery (a problem solved, a small project built, a proof written, or a piece performed).
- **`resources`**: Prioritize **real, well-known, high-signal resources** (official docs, MIT OCW, Khan Academy, classic textbooks, reputable free courses). Never invent broken URLs. If the user provides personal e-books or a Google Drive folder, place those first with `"drive": true`.

## 4. Phase Milestones
End every tier with a **Milestone** containing 2–3 verifiable criteria. Adapt the vocabulary to the domain:
- Programming / Engineering → working systems, architectures, debugging challenges
- Mathematics / Physics → derivations, proofs, modeling physical systems
- Creative / 3D / Music → portfolio pieces, finished renders, performed studies

## 5. Cross-Roadmap Bridges
Whenever the user has multiple roadmaps in the same hub:
- Inspect existing roadmaps in `roadmaps/registry.js` and their node IDs.
- Add **bidirectional `crossLinks`** where subjects genuinely reinforce each other (e.g., *Linear Algebra* ↔ *Quantum Mechanics* / *Geometry Nodes* / *Machine Learning*; *Number Theory* ↔ *Applied Cryptography*).
- Keep `crossLinks` selective (high signal, not noisy) and always include a concise `note` explaining *how* the two topics connect.
