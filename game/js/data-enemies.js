// data-enemies.js — the storm-pests of the sky garden: 8 regulars,
// 2 elites and the Withering Gale. Each enemy cycles a move pattern;
// the next move is always shown as its intent before it happens.
//
// Move fields: kind (attack/defend/buff/debuff), dmg, hits, block,
// strength, weak, vuln, poison, heal, label.

export const ENEMY_LIBRARY = {
  sprout_gnawer: {
    name: 'Sprout Gnawer', hp: [24, 30], art: 'gnawer',
    moves: [
      { kind: 'attack', dmg: 6, label: 'Gnaw' },
      { kind: 'defend', block: 6, label: 'Curl Up' },
      { kind: 'attack', dmg: 8, label: 'Chomp' },
    ],
  },
  gust_imp: {
    name: 'Gust Imp', hp: [20, 26], art: 'imp',
    moves: [
      { kind: 'attack', dmg: 5, label: 'Slap' },
      { kind: 'debuff', weak: 1, label: 'Headwind' },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Double Slap' },
    ],
  },
  thornback_beetle: {
    name: 'Thornback Beetle', hp: [34, 42], art: 'beetle',
    moves: [
      { kind: 'defend', block: 8, thorns: 2, label: 'Bristle' },
      { kind: 'attack', dmg: 9, label: 'Ram' },
      { kind: 'attack', dmg: 7, label: 'Ram' },
    ],
  },
  pollen_puffer: {
    name: 'Pollen Puffer', hp: [26, 32], art: 'puffer',
    moves: [
      { kind: 'debuff', poison: 2, label: 'Spore Cloud' },
      { kind: 'attack', dmg: 6, label: 'Bonk' },
      { kind: 'defend', block: 7, label: 'Puff Up' },
    ],
  },
  rain_wraith: {
    name: 'Rain Wraith', hp: [30, 38], art: 'wraith',
    moves: [
      { kind: 'attack', dmg: 3, hits: 3, label: 'Downpour' },
      { kind: 'debuff', vuln: 1, label: 'Chill' },
      { kind: 'attack', dmg: 10, label: 'Hailstone' },
    ],
  },
  cinder_moth: {
    name: 'Cinder Moth', hp: [28, 34], art: 'moth',
    moves: [
      { kind: 'buff', strength: 2, label: 'Ignite' },
      { kind: 'attack', dmg: 7, label: 'Ember Bite' },
      { kind: 'attack', dmg: 5, hits: 2, label: 'Wing Buffet' },
    ],
  },
  bramble_wolf: {
    name: 'Bramble Wolf', hp: [38, 46], art: 'wolf',
    moves: [
      { kind: 'attack', dmg: 11, label: 'Pounce' },
      { kind: 'buff', strength: 2, label: 'Howl' },
      { kind: 'attack', dmg: 6, hits: 2, label: 'Snap Snap' },
    ],
  },
  stone_gardener: {
    name: 'Stone Gardener', hp: [48, 56], art: 'golem',
    moves: [
      { kind: 'attack', dmg: 13, label: 'Slam' },
      { kind: 'defend', block: 10, heal: 4, label: 'Mend' },
      { kind: 'attack', dmg: 9, vuln: 1, label: 'Uproot' },
    ],
  },

  // ---- elites ----
  tempest_roc: {
    name: 'Tempest Roc', hp: [74, 84], art: 'roc', elite: true,
    moves: [
      { kind: 'attack', dmg: 6, hits: 3, label: 'Talon Rake' },
      { kind: 'debuff', weak: 2, label: 'Screech' },
      { kind: 'attack', dmg: 16, label: 'Sky Dive' }, // the elite's big telegraphed hit
      { kind: 'buff', strength: 3, label: 'Ride the Storm' },
    ],
  },
  elder_brambleheart: {
    name: 'Elder Brambleheart', hp: [86, 96], art: 'elder', elite: true,
    moves: [
      { kind: 'attack', dmg: 12, poison: 2, label: 'Thorn Lash' },
      { kind: 'defend', block: 14, thorns: 3, label: 'Barkskin' },
      { kind: 'attack', dmg: 8, hits: 2, label: 'Root Slam' },
      { kind: 'buff', strength: 2, heal: 6, label: 'Deep Roots' },
    ],
  },

  // ---- boss ----
  withering_gale: {
    name: 'The Withering Gale', hp: [150, 150], art: 'gale', boss: true,
    moves: [
      { kind: 'attack', dmg: 12, label: 'Dry Gust' },
      { kind: 'debuff', weak: 2, vuln: 1, label: 'Wither' },
      { kind: 'attack', dmg: 6, hits: 3, label: 'Shredding Winds' },
      { kind: 'buff', strength: 3, label: 'Gather Storm' },
      { kind: 'attack', dmg: 20, label: 'Season\'s End' }, // block this or lose the run
    ],
  },
};

// Encounter tables by garden row (1 = first row, 13 = boss).
export function encounterFor(rng, row, kind) {
  const pick = (list) => list[Math.floor(rng() * list.length)];
  if (kind === 'boss') return ['withering_gale'];
  if (kind === 'elite') return [pick(['tempest_roc', 'elder_brambleheart'])];
  if (row <= 2) return [pick(['sprout_gnawer', 'gust_imp', 'pollen_puffer'])];
  if (row <= 5) {
    return pick([
      ['sprout_gnawer', 'gust_imp'],
      ['thornback_beetle'],
      ['pollen_puffer', 'pollen_puffer'],
      ['cinder_moth'],
      ['rain_wraith'],
      ['gust_imp', 'gust_imp'],
    ]);
  }
  if (row <= 9) {
    return pick([
      ['bramble_wolf'],
      ['rain_wraith', 'gust_imp'],
      ['stone_gardener'],
      ['cinder_moth', 'pollen_puffer'],
      ['thornback_beetle', 'sprout_gnawer'],
      ['bramble_wolf', 'gust_imp'],
    ]);
  }
  return pick([
    ['stone_gardener', 'rain_wraith'],
    ['bramble_wolf', 'cinder_moth'],
    ['rain_wraith', 'rain_wraith'],
    ['stone_gardener', 'pollen_puffer'],
    ['bramble_wolf', 'bramble_wolf'],
  ]);
}

// Scale enemy health a little as the garden rows climb.
export function enemyHp(rng, def, row) {
  const [lo, hi] = def.hp;
  const base = lo + Math.floor(rng() * (hi - lo + 1));
  return Math.round(base * (1 + Math.max(0, row - 5) * 0.02));
}
