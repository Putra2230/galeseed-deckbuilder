// data-cards.js — the GALESEED card library: 30 original cards.
// Effects are declarative; combat.js interprets them. Every card can be
// upgraded once (the `up` block overrides numbers, name gains a "+").
//
// Effect fields: dmg, hits, aoe, block, draw, energy, heal, poison, weak,
// vuln, strength, thorns, regen, ward, exhaust, retainBlock, discardDraw.

export const CARD_LIBRARY = {
  // ---- starter deck ----
  gust_slash: {
    name: 'Gust Slash', type: 'attack', cost: 1, rarity: 'starter', icon: 'gust',
    text: 'Deal <b>6</b> damage.', fx: { dmg: 6 }, up: { dmg: 9 },
  },
  briar_guard: {
    name: 'Briar Guard', type: 'skill', cost: 1, rarity: 'starter', icon: 'briar',
    text: 'Gain <b>5</b> Block.', fx: { block: 5 }, up: { block: 8 },
  },
  seedbomb: {
    name: 'Seedbomb', type: 'attack', cost: 1, rarity: 'starter', icon: 'seed',
    text: 'Deal <b>4</b> damage. Apply <b>2</b> Blight.',
    fx: { dmg: 4, poison: 2 }, up: { dmg: 6, poison: 3 },
  },

  // ---- common ----
  thorn_jab: {
    name: 'Thorn Jab', type: 'attack', cost: 0, rarity: 'common', icon: 'thorn',
    text: 'Deal <b>4</b> damage.', fx: { dmg: 4 }, up: { dmg: 6 },
  },
  petal_flurry: {
    name: 'Petal Flurry', type: 'attack', cost: 1, rarity: 'common', icon: 'petal',
    text: 'Deal <b>3</b> damage <b>2</b> times.', fx: { dmg: 3, hits: 2 }, up: { dmg: 4 },
  },
  vine_lash: {
    name: 'Vine Lash', type: 'attack', cost: 1, rarity: 'common', icon: 'vine',
    text: 'Deal <b>7</b> damage. Apply <b>1</b> Weak.',
    fx: { dmg: 7, weak: 1 }, up: { dmg: 9, weak: 2 },
  },
  dewdrop_dart: {
    name: 'Dewdrop Dart', type: 'attack', cost: 0, rarity: 'common', icon: 'dew',
    text: 'Deal <b>3</b> damage. Draw <b>1</b> card.',
    fx: { dmg: 3, draw: 1 }, up: { dmg: 5 },
  },
  canopy_veil: {
    name: 'Canopy Veil', type: 'skill', cost: 1, rarity: 'common', icon: 'canopy',
    text: 'Gain <b>8</b> Block.', fx: { block: 8 }, up: { block: 11 },
  },
  rootbind: {
    name: 'Rootbind', type: 'skill', cost: 1, rarity: 'common', icon: 'root',
    text: 'Apply <b>2</b> Weak and <b>1</b> Vulnerable.',
    fx: { weak: 2, vuln: 1 }, up: { weak: 3, vuln: 2 },
  },
  pollen_puff: {
    name: 'Pollen Puff', type: 'skill', cost: 1, rarity: 'common', icon: 'pollen',
    text: 'Apply <b>3</b> Blight to ALL enemies.',
    fx: { poison: 3, aoe: true }, up: { poison: 4 },
  },
  rain_blessing: {
    name: 'Rain Blessing', type: 'skill', cost: 1, rarity: 'common', icon: 'rain',
    text: 'Heal <b>4</b>. Draw <b>1</b> card.', fx: { heal: 4, draw: 1 }, up: { heal: 7 },
  },
  compost: {
    name: 'Compost', type: 'skill', cost: 1, rarity: 'common', icon: 'compost',
    text: 'Draw <b>2</b> cards.', fx: { draw: 2 }, up: { draw: 3 },
  },
  sunspike: {
    name: 'Sunspike', type: 'attack', cost: 2, rarity: 'common', icon: 'sun',
    text: 'Deal <b>13</b> damage.', fx: { dmg: 13 }, up: { dmg: 17 },
  },

  // ---- uncommon ----
  cyclone_edge: {
    name: 'Cyclone Edge', type: 'attack', cost: 2, rarity: 'uncommon', icon: 'cyclone',
    text: 'Deal <b>8</b> damage to ALL enemies.',
    fx: { dmg: 8, aoe: true }, up: { dmg: 11 },
  },
  thornstorm: {
    name: 'Thornstorm', type: 'attack', cost: 1, rarity: 'uncommon', icon: 'storm',
    text: 'Deal <b>2</b> damage <b>3</b> times. Apply <b>1</b> Blight.',
    fx: { dmg: 2, hits: 3, poison: 1 }, up: { dmg: 3 },
  },
  harvest_moon: {
    name: 'Harvest Moon', type: 'attack', cost: 2, rarity: 'uncommon', icon: 'moon',
    text: 'Deal <b>10</b> damage. Heal <b>3</b>.',
    fx: { dmg: 10, heal: 3 }, up: { dmg: 13, heal: 5 },
  },
  stonebark: {
    name: 'Stonebark', type: 'skill', cost: 2, rarity: 'uncommon', icon: 'bark',
    text: 'Gain <b>14</b> Block. Your Block does not fade next turn.',
    fx: { block: 14, retainBlock: true }, up: { block: 18 },
  },
  tailwind: {
    name: 'Tailwind', type: 'skill', cost: 0, rarity: 'uncommon', icon: 'tailwind',
    text: 'Gain <b>1</b> Energy. Draw <b>1</b> card. Exhaust.',
    fx: { energy: 1, draw: 1, exhaust: true }, up: { energy: 2 },
  },
  mirror_dew: {
    name: 'Mirror Dew', type: 'skill', cost: 1, rarity: 'uncommon', icon: 'mirror',
    text: 'Gain <b>6</b> Block and <b>3</b> Thorns this combat.',
    fx: { block: 6, thorns: 3 }, up: { block: 9, thorns: 4 },
  },
  sap_tap: {
    name: 'Sap Tap', type: 'attack', cost: 1, rarity: 'uncommon', icon: 'sap',
    text: 'Deal <b>5</b> damage. Gain <b>1</b> Energy.',
    fx: { dmg: 5, energy: 1 }, up: { dmg: 8 },
  },
  photosynthesis: {
    name: 'Photosynthesis', type: 'power', cost: 1, rarity: 'uncommon', icon: 'photo',
    text: 'Gain <b>2</b> Regen.', fx: { regen: 2 }, up: { regen: 3 },
  },
  briar_coat: {
    name: 'Briar Coat', type: 'power', cost: 1, rarity: 'uncommon', icon: 'coat',
    text: 'Gain <b>3</b> Thorns.', fx: { thorns: 3 }, up: { thorns: 5 },
  },
  stormheart: {
    name: 'Stormheart', type: 'power', cost: 1, rarity: 'uncommon', icon: 'heart',
    text: 'Gain <b>2</b> Strength.', fx: { strength: 2 }, up: { strength: 3 },
  },
  second_spring: {
    name: 'Second Spring', type: 'power', cost: 2, rarity: 'uncommon', icon: 'spring',
    text: 'Draw <b>1</b> extra card each turn.', fx: { ward: 1 }, up: { cost: 1 },
  },

  // ---- rare ----
  skyfall_blade: {
    name: 'Skyfall Blade', type: 'attack', cost: 3, rarity: 'rare', icon: 'skyfall',
    text: 'Deal <b>24</b> damage. Apply <b>2</b> Vulnerable.',
    fx: { dmg: 24, vuln: 2 }, up: { dmg: 30, vuln: 3 },
  },
  thousand_petals: {
    name: 'Thousand Petals', type: 'attack', cost: 2, rarity: 'rare', icon: 'petals',
    text: 'Deal <b>4</b> damage <b>4</b> times to a random enemy.',
    fx: { dmg: 4, hits: 4, randomTarget: true }, up: { dmg: 5 },
  },
  worldtree_root: {
    name: 'Worldtree Root', type: 'skill', cost: 2, rarity: 'rare', icon: 'worldtree',
    text: 'Gain <b>12</b> Block. Heal <b>6</b>. Draw <b>1</b> card.',
    fx: { block: 12, heal: 6, draw: 1 }, up: { block: 16, heal: 9 },
  },
  blight_bloom: {
    name: 'Blight Bloom', type: 'skill', cost: 2, rarity: 'rare', icon: 'bloom',
    text: 'Double an enemy\'s Blight. Apply <b>4</b> Blight.',
    fx: { poison: 4, doublePoison: true }, up: { poison: 6 },
  },
  galeforce: {
    name: 'Galeforce', type: 'power', cost: 2, rarity: 'rare', icon: 'gale',
    text: 'Gain <b>3</b> Strength and <b>1</b> Energy each turn.',
    fx: { strength: 3, energyPerTurn: 1 }, up: { strength: 4 },
  },
  everbloom: {
    name: 'Everbloom', type: 'power', cost: 3, rarity: 'rare', icon: 'everbloom',
    text: 'Gain <b>4</b> Regen and <b>4</b> Thorns.',
    fx: { regen: 4, thorns: 4 }, up: { cost: 2 },
  },
};

export const REWARD_POOL = Object.keys(CARD_LIBRARY)
  .filter((id) => CARD_LIBRARY[id].rarity !== 'starter');

export function starterDeck() {
  return [
    'gust_slash', 'gust_slash', 'gust_slash', 'gust_slash', 'gust_slash',
    'briar_guard', 'briar_guard', 'briar_guard', 'briar_guard',
    'seedbomb',
  ].map((id) => ({ id, upgraded: false }));
}

// Resolve a deck entry {id, upgraded} into the numbers combat uses.
export function cardStats(entry) {
  const base = CARD_LIBRARY[entry.id];
  const fx = { ...base.fx };
  let cost = base.cost;
  let text = base.text;
  if (entry.upgraded && base.up) {
    for (const [k, v] of Object.entries(base.up)) {
      if (k === 'cost') cost = v;
      else fx[k] = v;
    }
    text = upgradedText(base);
  }
  return {
    id: entry.id, upgraded: entry.upgraded, name: base.name + (entry.upgraded ? '+' : ''),
    type: base.type, rarity: base.rarity, icon: base.icon, cost, fx, text,
  };
}

// Rebuild the rules text with upgraded numbers swapped in, in order.
function upgradedText(base) {
  const order = ['dmg', 'hits', 'poison', 'weak', 'vuln', 'block', 'heal', 'draw', 'energy', 'regen', 'thorns', 'strength'];
  const swaps = [];
  for (const key of order) {
    if (base.up && base.up[key] !== undefined && base.fx[key] !== undefined && base.up[key] !== base.fx[key]) {
      swaps.push([String(base.fx[key]), String(base.up[key])]);
    }
  }
  let text = base.text;
  // Replace from the last number backwards so earlier offsets stay valid.
  const nums = [...text.matchAll(/<b>(\d+)<\/b>/g)];
  const used = new Array(swaps.length).fill(false);
  const replaced = nums.map((m) => {
    const idx = swaps.findIndex(([from], i) => !used[i] && from === m[1]);
    if (idx === -1) return m[0];
    used[idx] = true;
    return `<b>${swaps[idx][1]}</b>`;
  });
  let i = 0;
  text = text.replace(/<b>\d+<\/b>/g, () => replaced[i++]);
  return text;
}

export function needsTarget(card) {
  if (card.fx.aoe || card.fx.randomTarget) return false;
  return card.type === 'attack' || card.fx.weak || card.fx.vuln || card.fx.poison;
}
