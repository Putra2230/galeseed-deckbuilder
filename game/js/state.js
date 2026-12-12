// state.js — one run of GALESEED: the gardener, her deck, her relics,
// and the branching map of garden rows that ends at the Withering Gale.

import { makeRng, rngInt, rngPick, rngWeighted, hashSeed } from './rng.js';
import { starterDeck } from './data-cards.js';
import { RELIC_POOL } from './data-relics.js';

export const MAP_ROWS = 13; // row 13 is the boss
export const START_HP = 80;
export const START_GOLD = 99;

export function newRun(seed) {
  const rng = makeRng(seed ^ hashSeed('galeseed-map'));
  return {
    seed,
    rng: makeRng(seed),
    screen: 'title',
    hp: START_HP,
    maxHp: START_HP,
    gold: START_GOLD,
    deck: starterDeck(),
    relics: [],
    map: generateMap(rng),
    position: null, // node id the gardener stands on
    visited: [],
    row: 0,
    combat: null,
    pendingReward: null,
    shop: null,
    event: null,
    stats: { battlesWon: 0, elitesSlain: 0, cardsTaken: 0, damageDealt: 0, turnsTaken: 0, startedAt: Date.now() },
    over: false,
    won: false,
  };
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function gainRelic(run, id) {
  if (hasRelic(run, id)) return false;
  run.relics.push(id);
  if (id === 'heartwood_idol') {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
  return true;
}

export function randomRelic(run) {
  const left = RELIC_POOL.filter((id) => !hasRelic(run, id));
  if (!left.length) return null;
  return rngPick(run.rng, left);
}

export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

// ---- the map -----------------------------------------------------------
// 12 garden rows of 3-4 nodes, then the boss alone on row 13. Edges run
// from each node to one or two nodes in the next row, so every run is a
// different road and every road ends at the Gale.

function nodeTypeFor(rng, row, colCount) {
  if (row === 1) return 'battle';
  if (row === 6) return 'treasure';
  if (row === 12) return 'rest';
  return rngWeighted(rng, [
    ['battle', row < 4 ? 62 : 46],
    ['elite', row < 4 ? 0 : 14],
    ['event', 16],
    ['rest', 10],
    ['shop', 10],
    ['treasure', 3],
  ]);
}

export function generateMap(rng) {
  const rows = [];
  for (let row = 1; row <= MAP_ROWS; row++) {
    const count = row === MAP_ROWS ? 1 : rngInt(rng, 3, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      const spread = count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1);
      nodes.push({
        id: `r${row}n${i}`,
        row,
        col: i,
        x: spread + (rng() - 0.5) * 0.05,
        y: 1 - (row - 1) / (MAP_ROWS - 1),
        type: row === MAP_ROWS ? 'boss' : nodeTypeFor(rng, row, count),
        next: [],
      });
    }
    rows.push(nodes);
  }
  // Guarantee a shop and a rest somewhere in the middle rows.
  ensureType(rows, rng, 'shop', 4, 10);
  ensureType(rows, rng, 'rest', 5, 11);
  ensureType(rows, rng, 'elite', 5, 11);
  // Wire edges: each node reaches the nearest node(s) above it, and every
  // node above is reachable from at least one below.
  for (let r = 0; r < rows.length - 1; r++) {
    const here = rows[r];
    const above = rows[r + 1];
    for (const node of here) {
      const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55) node.next.push(sorted[1].id);
    }
    for (const target of above) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = [...here].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return rows;
}

function ensureType(rows, rng, type, fromRow, toRow) {
  const slice = rows.slice(fromRow - 1, toRow).flat();
  if (slice.some((n) => n.type === type)) return;
  const candidates = slice.filter((n) => n.type === 'battle');
  if (candidates.length) rngPick(rng, candidates).type = type;
}

export function nodeById(run, id) {
  for (const row of run.map) {
    const found = row.find((n) => n.id === id);
    if (found) return found;
  }
  return null;
}

// Nodes the gardener may step to next: row 1 at the start, then whatever
// the current node connects to.
export function availableNodes(run) {
  if (!run.position) return run.map[0].map((n) => n.id);
  const current = nodeById(run, run.position);
  return current ? current.next : [];
}

export function enterNode(run, node) {
  run.position = node.id;
  run.row = node.row;
  if (!run.visited.includes(node.id)) run.visited.push(node.id);
}
