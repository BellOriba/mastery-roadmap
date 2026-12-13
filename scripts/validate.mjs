#!/usr/bin/env node
/**
 * Validates a mastery-roadmap workspace directory:
 * - Checks registry.js syntax and entries
 * - Checks engine.js syntax
 * - Parses each roadmap HTML's #roadmap-data JSON
 * - Verifies unique node IDs, valid internal prereqs, and acyclicity (no circular prereqs)
 * - Verifies all crossLinks resolve to existing roadmaps and node IDs
 *
 * Usage: node scripts/validate.mjs [workspace-dir]
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const rootDir = path.resolve(process.argv[2] || process.cwd());
const roadmapsDir = path.join(rootDir, 'roadmaps');
const registryPath = path.join(roadmapsDir, 'registry.js');
const enginePath = path.join(roadmapsDir, 'engine.js');

const errors = [];

function fail(msg) {
  errors.push(msg);
}

if (!fs.existsSync(registryPath)) {
  console.error(`ERROR: Missing ${registryPath}`);
  process.exit(1);
}

// Validate engine.js syntax if present
if (fs.existsSync(enginePath)) {
  try {
    new vm.Script(fs.readFileSync(enginePath, 'utf8'), { filename: 'engine.js' });
  } catch (err) {
    fail(`Syntax error in roadmaps/engine.js: ${err.message}`);
  }
}

// Load registry.js
let registry = [];
try {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(registryPath, 'utf8'), ctx, { filename: 'registry.js' });
  registry = ctx.window.ROADMAP_REGISTRY;
  if (!Array.isArray(registry)) fail('window.ROADMAP_REGISTRY must be an array');
} catch (err) {
  fail(`Failed to load roadmaps/registry.js: ${err.message}`);
}

const roadmaps = new Map();

for (const entry of registry || []) {
  if (!entry.id || !entry.file) {
    fail(`Invalid registry entry (missing id or file): ${JSON.stringify(entry)}`);
    continue;
  }
  const filePath = path.join(roadmapsDir, entry.file);
  if (!fs.existsSync(filePath)) {
    fail(`Registry entry "${entry.id}" points to missing file: roadmaps/${entry.file}`);
    continue;
  }

  const html = fs.readFileSync(filePath, 'utf8');
  const match = html.match(/<script type="application\/json" id="roadmap-data">([\s\S]*?)<\/script>/);
  if (!match) {
    fail(`Missing <script type="application/json" id="roadmap-data"> in roadmaps/${entry.file}`);
    continue;
  }

  let data;
  try {
    data = JSON.parse(match[1]);
  } catch (err) {
    fail(`Invalid JSON in roadmaps/${entry.file}: ${err.message}`);
    continue;
  }

  if (!data.meta || data.meta.id !== entry.id) {
    fail(`meta.id ("${data.meta?.id}") does not match registry id ("${entry.id}") in ${entry.file}`);
  }

  const nodeIds = new Set();
  const nodes = [];
  const adj = new Map();

  for (const tier of data.tiers || []) {
    for (const row of tier.rows || []) {
      const list = row.type === 'tracks'
        ? (row.tracks || []).flatMap((t) => t.nodes || [])
        : (row.nodes || []);
      for (const node of list) {
        if (!node.id) {
          fail(`Node missing "id" in ${entry.file}`);
          continue;
        }
        if (nodeIds.has(node.id)) {
          fail(`Duplicate node id "${node.id}" in ${entry.file}`);
        }
        nodeIds.add(node.id);
        nodes.push(node);
        adj.set(node.id, node.prereqs || []);
      }
    }
  }

  // Validate internal prerequisites
  for (const node of nodes) {
    for (const pid of node.prereqs || []) {
      if (!nodeIds.has(pid)) {
        fail(`Broken prereq "${pid}" in ${entry.id}:${node.id}`);
      }
    }
  }

  // Detect cycles in prerequisites (DFS)
  const visitState = new Map(); // 0/undef=unvisited, 1=visiting, 2=visited
  function dfs(id) {
    visitState.set(id, 1);
    for (const pid of adj.get(id) || []) {
      if (!nodeIds.has(pid)) continue;
      const st = visitState.get(pid);
      if (st === 1) fail(`Circular prerequisite detected involving "${id}" -> "${pid}" in ${entry.id}`);
      else if (!st) dfs(pid);
    }
    visitState.set(id, 2);
  }
  for (const id of nodeIds) {
    if (!visitState.get(id)) dfs(id);
  }

  roadmaps.set(entry.id, { nodeIds, nodes });
}

// Validate cross-roadmap links
let crossCount = 0;
for (const [rmId, { nodes }] of roadmaps.entries()) {
  for (const node of nodes) {
    for (const link of node.crossLinks || []) {
      const target = roadmaps.get(link.roadmapId);
      if (!target) {
        fail(`Unknown cross-link roadmap "${link.roadmapId}" in ${rmId}:${node.id}`);
      } else if (!target.nodeIds.has(link.nodeId)) {
        fail(`Unknown cross-link node "${link.roadmapId}:${link.nodeId}" referenced from ${rmId}:${node.id}`);
      } else {
        crossCount++;
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`VALIDATION FAILED (${errors.length} error(s)):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

const summary = [...roadmaps.entries()].map(([id, v]) => `${id} (${v.nodes.length} nodes)`).join(', ');
console.log(`VALIDATION PASSED: ${roadmaps.size} roadmap(s) [${summary}] | ${crossCount} cross-link(s) verified.`);
