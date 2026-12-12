// data-relics.js — passive relics and garden events.
// Relic hooks are read by state.js / combat.js by id.

export const RELIC_LIBRARY = {
  kite_charm: {
    name: 'Kite Charm', icon: '🪁',
    text: 'Gain 1 extra Energy on the first turn of each combat.',
  },
  brass_can: {
    name: 'Brass Watering Can', icon: '🫖',
    text: 'Heal 3 HP after each combat you win.',
  },
  lucky_acorn: {
    name: 'Lucky Acorn', icon: '🌰',
    text: 'Gain 25% more Suncoins from battles.',
  },
  thorn_circlet: {
    name: 'Thorn Circlet', icon: '👑',
    text: 'Start each combat with 2 Thorns.',
  },
  sun_lens: {
    name: 'Sun Lens', icon: '🔎',
    text: 'Your Attacks deal 1 extra damage.',
  },
  rain_boots: {
    name: 'Rain Boots', icon: '🥾',
    text: 'Draw 2 extra cards on the first turn of each combat.',
  },
  seed_pouch: {
    name: 'Seed Pouch', icon: '👝',
    text: 'Start each combat by applying 2 Blight to all enemies.',
  },
  golden_trowel: {
    name: 'Golden Trowel', icon: '🪏',
    text: 'Everything in the shop costs 25% less.',
  },
  heartwood_idol: {
    name: 'Heartwood Idol', icon: '🗿',
    text: 'Gain 12 Max HP and heal 12.',
  },
  storm_bell: {
    name: 'Storm Bell', icon: '🔔',
    text: 'Start each combat with 1 Strength.',
  },
  dew_pearl: {
    name: 'Dew Pearl', icon: '🦪',
    text: 'Gain 6 Block at the start of each combat.',
  },
  ember_seed: {
    name: 'Ember Seed', icon: '🌱',
    text: 'At the start of your turn, deal 2 damage to all enemies.',
  },
};

export const RELIC_POOL = Object.keys(RELIC_LIBRARY);

// Events: each option names an outcome the engine applies.
// Outcome fields: heal, hurt, gold, maxHp, card (random reward choice),
// relic (random), upgrade (random card), remove (choose a card to remove).
export const EVENT_LIBRARY = [
  {
    id: 'wishing_well', icon: '⛲', title: 'The Wishing Well',
    text: 'A stone well floats on its own little island, humming. '
      + 'Coins glint far below the water. Something down there is listening.',
    options: [
      { label: 'Toss in 30 Suncoins', detail: 'Lose 30 Suncoins. Gain a random relic.',
        outcome: { gold: -30, relic: true }, needsGold: 30 },
      { label: 'Drink deeply', detail: 'Heal 14 HP.', outcome: { heal: 14 } },
      { label: 'Shout into the well', detail: 'Lose 5 HP. Upgrade a random card.',
        outcome: { hurt: 5, upgrade: true } },
    ],
  },
  {
    id: 'sleeping_gardener', icon: '🧑‍🌾', title: 'The Sleeping Gardener',
    text: 'An old gardener naps under a parasol leaf, tools laid out in a '
      + 'neat row. A sign reads: "Wake me only for pruning."',
    options: [
      { label: 'Ask for pruning', detail: 'Remove a card from your deck.',
        outcome: { remove: true } },
      { label: 'Trade seeds', detail: 'Gain a random card.', outcome: { card: true } },
      { label: 'Let them sleep', detail: 'Heal 8 HP in the shade.', outcome: { heal: 8 } },
    ],
  },
  {
    id: 'storm_shrine', icon: '⛈️', title: 'Shrine of the First Storm',
    text: 'Lightning bottles clink in the wind. The shrine offers power '
      + 'to gardeners brave enough to hold a bottle while it opens.',
    options: [
      { label: 'Open a bottle', detail: 'Lose 8 HP. Gain 6 Max HP.',
        outcome: { hurt: 8, maxHp: 6 } },
      { label: 'Offer 40 Suncoins', detail: 'Lose 40 Suncoins. Upgrade 2 random cards.',
        outcome: { gold: -40, upgrade: true, upgrade2: true }, needsGold: 40 },
      { label: 'Bow and leave', detail: 'Nothing happens.', outcome: {} },
    ],
  },
  {
    id: 'lost_kite', icon: '🪁', title: 'A Lost Kite',
    text: 'A bright kite is tangled in a thorn tree, tugging toward the '
      + 'upper winds. Its string is tied to something heavy below.',
    options: [
      { label: 'Climb and free it', detail: 'Lose 6 HP. Gain 70 Suncoins.',
        outcome: { hurt: 6, gold: 70 } },
      { label: 'Cut the string', detail: 'Gain a random card.', outcome: { card: true } },
      { label: 'Follow the string down', detail: 'Gain a random relic. Lose 10 HP.',
        outcome: { relic: true, hurt: 10 } },
    ],
  },
  {
    id: 'mushroom_ring', icon: '🍄', title: 'The Mushroom Ring',
    text: 'A perfect ring of pale mushrooms. The air inside smells of '
      + 'rain and cinnamon. Old gardeners say: step in, but never twice.',
    options: [
      { label: 'Step inside', detail: 'Heal 18 HP. Lose 4 Max HP.',
        outcome: { heal: 18, maxHp: -4 } },
      { label: 'Gather mushrooms', detail: 'Gain 45 Suncoins.', outcome: { gold: 45 } },
      { label: 'Dance a little', detail: 'Upgrade a random card.', outcome: { upgrade: true } },
    ],
  },
  {
    id: 'broken_aqueduct', icon: '🌊', title: 'The Broken Aqueduct',
    text: 'A sky-aqueduct has cracked, spilling a waterfall into the '
      + 'clouds. Your tools could patch it — or you could ride the spill.',
    options: [
      { label: 'Patch the crack', detail: 'Gain 60 Suncoins from grateful clouds.',
        outcome: { gold: 60 } },
      { label: 'Ride the waterfall', detail: 'Lose 7 HP. Gain a random relic.',
        outcome: { hurt: 7, relic: true } },
      { label: 'Fill your canteen', detail: 'Heal 10 HP.', outcome: { heal: 10 } },
    ],
  },
];
