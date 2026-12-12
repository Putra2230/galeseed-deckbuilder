// main.js — GALESEED boot and flow: title, map, combat, rewards, shop,
// rest, events and the end of the run. Mouse and keyboard both play.
// Query parameters: ?seed=12345 replays a run; ?shot=combat|map|reward|boss
// stages a deterministic scene for screenshots.

import { hashSeed, randomSeed, rngPick, rngInt } from './rng.js';
import { cardStats, needsTarget } from './data-cards.js';
import { RELIC_LIBRARY, EVENT_LIBRARY } from './data-relics.js';
import {
  newRun, nodeById, availableNodes, enterNode, gainRelic, randomRelic, heal, hasRelic,
} from './state.js';
import {
  startCombat, playCard, endPlayerTurn, canPlay, goldReward, cardChoices, shopPrice,
} from './combat.js';
import {
  renderTopBar, titleHtml, mapHtml, combatHtml, rewardHtml, shopHtml,
  restHtml, eventHtml, endHtml, deckGridHtml, helpHtml,
} from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
let run = newRun(seedParam ? hashSeed(seedParam) : randomSeed());
let overlayMode = null; // 'deck' | 'map' | 'help' | 'pick-upgrade' | 'pick-remove'
let busy = false; // true while combat animations settle

const $ = (id) => document.getElementById(id);
const SCREENS = ['title', 'map', 'combat', 'reward', 'shop', 'rest', 'event', 'end'];

function show(screen) {
  run.screen = screen;
  for (const name of SCREENS) {
    $(`screen-${name}`).classList.toggle('hidden', name !== screen);
  }
  renderTopBar(run);
}

function toast(message, ms = 2600) {
  const el = $('toast');
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.add('hidden'), ms);
}

function leafBurst(x, y, count = 14) {
  const layer = $('fx-layer');
  const colors = ['#58b368', '#7cc98a', '#f2b33d', '#ff9d8a'];
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('div');
    bit.className = 'leaf-bit';
    bit.style.left = `${x}px`;
    bit.style.top = `${y}px`;
    bit.style.background = colors[i % colors.length];
    bit.style.setProperty('--dx', `${(Math.random() - 0.5) * 260}px`);
    bit.style.setProperty('--dy', `${60 + Math.random() * 190}px`);
    bit.style.animationDuration = `${0.8 + Math.random() * 0.7}s`;
    layer.appendChild(bit);
    setTimeout(() => bit.remove(), 1700);
  }
}

// ---- screens ------------------------------------------------------------

function showTitle() {
  const showcase = [
    { id: 'skyfall_blade', upgraded: false },
    { id: 'everbloom', upgraded: false },
    { id: 'cyclone_edge', upgraded: true },
  ];
  $('screen-title').innerHTML = titleHtml(run, showcase);
  show('title');
  $('btn-new-run').addEventListener('click', () => { sfx.power(); showMap(); });
  $('btn-how').addEventListener('click', () => openOverlay('help'));
}

function showMap() {
  $('screen-map').innerHTML = mapHtml(run);
  $('screen-map').classList.add('choice-screen');
  show('map');
}

function showCombat() {
  $('screen-combat').innerHTML = combatHtml(run);
  show('combat');
  markTargets();
}

function markTargets() {
  const combat = run.combat;
  if (!combat || combat.selected < 0) return;
  combat.enemies.forEach((enemy, i) => {
    if (enemy.hp > 0) $(`fighter-${i}`)?.classList.add('targetable');
  });
}

function showReward() {
  $('screen-reward').innerHTML = rewardHtml(run);
  $('screen-reward').classList.add('choice-screen');
  show('reward');
}

function showShop() {
  $('screen-shop').innerHTML = shopHtml(run);
  $('screen-shop').classList.add('choice-screen');
  show('shop');
}

function showRest() {
  $('screen-rest').innerHTML = restHtml(run);
  $('screen-rest').classList.add('choice-screen');
  show('rest');
}

function showEvent() {
  $('screen-event').innerHTML = eventHtml(run);
  $('screen-event').classList.add('choice-screen');
  show('event');
}

function showEnd() {
  $('screen-end').innerHTML = endHtml(run);
  show('end');
  if (run.won) sfx.victory(); else sfx.defeat();
  $('btn-again').addEventListener('click', () => {
    run = newRun(randomSeed());
    showTitle();
  });
}

// ---- map flow -------------------------------------------------------------

function chooseNode(nodeId) {
  if (run.screen !== 'map' || busy) return;
  if (!availableNodes(run).includes(nodeId)) return;
  const node = nodeById(run, nodeId);
  enterNode(run, node);
  sfx.select();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
    showCombat();
    playEvents();
    banner(node.type === 'boss' ? 'THE WITHERING GALE' : node.type === 'elite' ? 'ELITE!' : 'BATTLE!');
  } else if (node.type === 'treasure') {
    const relic = randomRelic(run);
    const gold = rngInt(run.rng, 30, 55);
    run.gold += gold;
    if (relic) gainRelic(run, relic);
    run.pendingReward = {
      title: '🎁 A Buried Seed Vault',
      subtitle: 'Choose a card to add to your deck.',
      gold, relic, cards: cardChoices(run, 'elite'), after: 'map',
    };
    sfx.coin();
    showReward();
  } else if (node.type === 'shop') {
    openShop();
  } else if (node.type === 'rest') {
    showRest();
  } else if (node.type === 'event') {
    run.event = rngPick(run.rng, EVENT_LIBRARY);
    showEvent();
  }
}

function openShop() {
  const cardIds = cardChoices(run, 'elite', 4);
  const relicIds = [];
  let guard = 0;
  while (relicIds.length < 2 && guard++ < 60) {
    const id = randomRelic(run);
    if (id && !relicIds.includes(id)) relicIds.push(id);
  }
  run.shop = {
    cards: cardIds.map((id) => ({ id, price: shopPrice(run, cardStats({ id, upgraded: false }).rarity), sold: false })),
    relics: relicIds.map((id) => ({ id, price: hasRelic(run, 'golden_trowel') ? 120 : 160, sold: false })),
    removePrice: hasRelic(run, 'golden_trowel') ? 56 : 75,
    removed: false,
  };
  showShop();
}

// ---- combat flow ----------------------------------------------------------

function banner(text) {
  const el = $('turn-banner');
  if (!el) return;
  el.textContent = text;
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
}

function fighterCenter(target) {
  const el = target === 'player' ? $('fighter-player') : $(`fighter-${target}`);
  if (!el) return { x: innerWidth / 2, y: innerHeight / 3 };
  const rect = el.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height * 0.34 };
}

function floatNum(target, text, cls, delay = 0) {
  setTimeout(() => {
    const { x, y } = fighterCenter(target);
    const el = document.createElement('div');
    el.className = `float-num ${cls}`;
    el.textContent = text;
    el.style.left = `${x + (Math.random() - 0.5) * 44}px`;
    el.style.top = `${y}px`;
    $('fx-layer').appendChild(el);
    setTimeout(() => el.remove(), 1150);
  }, delay);
}

// Replay the combat event queue as floating numbers, shakes and sounds.
function playEvents() {
  const combat = run.combat;
  if (!combat) return;
  const events = combat.events.splice(0);
  events.forEach((ev, i) => {
    const delay = i * 150;
    if (ev.kind === 'hit') {
      floatNum(ev.target, `-${ev.amount}`, ev.big ? 'big-damage' : 'damage', delay);
      setTimeout(() => { $(`fighter-${ev.target}`)?.classList.add('hit'); ev.big ? sfx.bigHit() : sfx.hit(); }, delay);
      setTimeout(() => $(`fighter-${ev.target}`)?.classList.remove('hit'), delay + 340);
    } else if (ev.kind === 'hurt' || ev.kind === 'thorns') {
      floatNum('player', `-${ev.amount}`, ev.big ? 'big-damage' : 'damage', delay);
      setTimeout(() => { $('fighter-player')?.classList.add('hit'); sfx.hurt(); }, delay);
      setTimeout(() => $('fighter-player')?.classList.remove('hit'), delay + 340);
    } else if (ev.kind === 'blocked') {
      floatNum(ev.target, `🛡️ ${ev.amount}`, 'block', delay);
      setTimeout(() => sfx.block(), delay);
    } else if (ev.kind === 'block' && ev.amount > 0) {
      floatNum(ev.target, `+${ev.amount} 🛡️`, 'block', delay);
    } else if (ev.kind === 'heal') {
      floatNum(ev.target, `+${ev.amount} ❤️`, 'heal', delay);
      setTimeout(() => sfx.heal(), delay);
    } else if (ev.kind === 'poison' || ev.kind === 'poisonTick') {
      floatNum(ev.target, `☠️ -${ev.amount}`, 'poison', delay);
      setTimeout(() => sfx.poison(), delay);
    } else if (ev.kind === 'poisonApply') {
      floatNum(ev.target, `☠️ +${ev.amount}`, 'poison', delay);
    } else if (ev.kind === 'die') {
      const { x, y } = fighterCenter(ev.target);
      setTimeout(() => { leafBurst(x, y, 18); sfx.enemyDie(); }, delay);
    } else if (ev.kind === 'enemyAct') {
      setTimeout(() => {
        const el = $(`fighter-${ev.target}`);
        el?.classList.add('enemy-lunge');
        setTimeout(() => el?.classList.remove('enemy-lunge'), 300);
      }, delay);
    } else if (ev.kind === 'draw') {
      setTimeout(() => sfx.draw(), delay);
    }
  });
  return events.length * 150;
}

function afterCombatAction() {
  const wait = playEvents();
  showCombat();
  const combat = run.combat;
  if (combat.phase === 'won' || combat.phase === 'lost') {
    busy = true;
    setTimeout(() => {
      busy = false;
      if (combat.phase === 'lost') {
        run.over = true;
        run.won = false;
        showEnd();
      } else {
        winCombat();
      }
    }, Math.max(650, wait + 350));
  }
}

function winCombat() {
  const kind = run.combat.kind;
  run.stats.battlesWon += 1;
  if (kind === 'elite') run.stats.elitesSlain += 1;
  const gold = goldReward(run, kind);
  run.gold += gold;
  let relic = null;
  if (kind === 'elite' || kind === 'boss') {
    relic = randomRelic(run);
    if (relic) gainRelic(run, relic);
  }
  // The garden air mends a little after every fight; the Brass Can more.
  let healed = heal(run, 2);
  if (hasRelic(run, 'brass_can')) healed += heal(run, 3);
  if (kind === 'boss') {
    run.over = true;
    run.won = true;
    showEnd();
    leafBurst(innerWidth / 2, innerHeight / 3, 40);
    return;
  }
  run.pendingReward = {
    title: kind === 'elite' ? '👑 Elite Pruned!' : '⚔️ Victory!',
    subtitle: 'Choose a card to add to your deck.',
    gold, relic, healed, cards: cardChoices(run, kind), after: 'map',
  };
  sfx.coin();
  showReward();
}

function clickHandCard(index) {
  const combat = run.combat;
  if (!combat || combat.phase !== 'player' || busy) return;
  const entry = combat.hand[index];
  if (!entry) return;
  if (!canPlay(combat, index)) {
    toast('Not enough Energy ⚡');
    return;
  }
  const card = cardStats(entry);
  const living = combat.enemies.map((e, i) => i).filter((i) => combat.enemies[i].hp > 0);
  if (needsTarget(card) && living.length > 1) {
    combat.selected = combat.selected === index ? -1 : index;
    sfx.select();
    showCombat();
    return;
  }
  sfx.playCard();
  if (card.type === 'power') sfx.power();
  playCard(run, combat, index, living[0] ?? -1);
  afterCombatAction();
}

function clickEnemy(index) {
  const combat = run.combat;
  if (!combat || combat.selected < 0 || busy) return;
  const entry = combat.hand[combat.selected];
  if (!entry) return;
  sfx.playCard();
  if (cardStats(entry).type === 'power') sfx.power();
  playCard(run, combat, combat.selected, index);
  afterCombatAction();
}

function clickEndTurn() {
  const combat = run.combat;
  if (!combat || combat.phase !== 'player' || busy) return;
  busy = true;
  banner('PEST TURN');
  endPlayerTurn(run, combat);
  const wait = playEvents();
  showCombat();
  setTimeout(() => {
    busy = false;
    if (combat.phase === 'lost' || combat.phase === 'won') {
      afterCombatAction();
    } else {
      banner('YOUR TURN');
      sfx.turnStart();
      showCombat();
    }
  }, Math.max(600, wait + 300));
}

// ---- reward / shop / rest / event -----------------------------------------

function takeReward(index) {
  const reward = run.pendingReward;
  if (index >= 0 && reward.cards[index]) {
    run.deck.push({ id: reward.cards[index], upgraded: false });
    run.stats.cardsTaken += 1;
    toast(`Added ${cardStats({ id: reward.cards[index], upgraded: false }).name} to your deck 🂠`);
  }
  run.pendingReward = null;
  sfx.select();
  showMap();
}

function buyShopCard(index) {
  const item = run.shop.cards[index];
  if (!item || item.sold) return;
  if (run.gold < item.price) { toast('Not enough Suncoins ☀️'); return; }
  run.gold -= item.price;
  item.sold = true;
  run.deck.push({ id: item.id, upgraded: false });
  run.stats.cardsTaken += 1;
  sfx.coin();
  showShop();
}

function buyShopRelic(index) {
  const item = run.shop.relics[index];
  if (!item || item.sold) return;
  if (run.gold < item.price) { toast('Not enough Suncoins ☀️'); return; }
  run.gold -= item.price;
  item.sold = true;
  gainRelic(run, item.id);
  toast(`${RELIC_LIBRARY[item.id].icon} ${RELIC_LIBRARY[item.id].name} gained!`);
  sfx.power();
  showShop();
}

function applyEventOption(index) {
  const event = EVENT_LIBRARY.find((e) => e.id === run.event.id);
  const opt = event.options[index];
  if (!opt) return;
  const o = opt.outcome;
  const notes = [];
  if (o.gold) { run.gold = Math.max(0, run.gold + o.gold); notes.push(`${o.gold > 0 ? '+' : ''}${o.gold} ☀️`); }
  if (o.heal) notes.push(`healed ${heal(run, o.heal)} ❤️`);
  if (o.hurt) { run.hp -= o.hurt; notes.push(`-${o.hurt} ❤️`); }
  if (o.maxHp) {
    run.maxHp += o.maxHp;
    if (o.maxHp > 0) run.hp += o.maxHp;
    run.hp = Math.min(run.hp, run.maxHp);
    notes.push(`${o.maxHp > 0 ? '+' : ''}${o.maxHp} Max HP`);
  }
  if (o.upgrade) upgradeRandomCard(notes);
  if (o.upgrade2) upgradeRandomCard(notes);
  if (o.relic) {
    const relic = randomRelic(run);
    if (relic) { gainRelic(run, relic); notes.push(`${RELIC_LIBRARY[relic].icon} ${RELIC_LIBRARY[relic].name}`); }
  }
  if (run.hp <= 0) {
    run.hp = 0;
    run.over = true;
    run.won = false;
    showEnd();
    return;
  }
  if (notes.length) toast(notes.join(' · '));
  sfx.select();
  if (o.card) {
    run.pendingReward = {
      title: `${event.icon} A Gift of Seeds`,
      subtitle: 'Choose a card to add to your deck.',
      gold: 0, relic: null, cards: cardChoices(run, 'battle'), after: 'map',
    };
    showReward();
  } else if (o.remove) {
    openOverlay('pick-remove-event');
  } else {
    showMap();
  }
}

function upgradeRandomCard(notes) {
  const candidates = run.deck.filter((c) => !c.upgraded);
  if (!candidates.length) return;
  const card = rngPick(run.rng, candidates);
  card.upgraded = true;
  notes.push(`${cardStats(card).name} upgraded`);
}

// ---- overlay ---------------------------------------------------------------

function openOverlay(mode) {
  overlayMode = mode;
  const title = $('overlay-title');
  const body = $('overlay-body');
  if (mode === 'deck') {
    title.textContent = `🂠 Your Deck (${run.deck.length} cards)`;
    body.innerHTML = deckGridHtml(run.deck);
  } else if (mode === 'map') {
    title.textContent = '🗺️ The Sky Garden';
    body.innerHTML = `<div style="position:relative;height:62vh">${mapHtml(run).split('<div id="map-board">')[1].replace(/<div class="map-legend">[\s\S]*$/, '')}`;
    body.innerHTML = `<div id="map-board" style="width:100%;height:62vh">${body.innerHTML}</div>`;
  } else if (mode === 'help') {
    title.textContent = '🌱 How to Play GALESEED';
    body.innerHTML = helpHtml();
  } else if (mode === 'pick-upgrade') {
    title.textContent = '🔨 Choose a card to upgrade';
    body.innerHTML = deckGridHtml(run.deck.filter((c) => !c.upgraded), true);
  } else if (mode === 'pick-remove' || mode === 'pick-remove-event') {
    title.textContent = '✂️ Choose a card to remove forever';
    body.innerHTML = deckGridHtml(run.deck, true);
  }
  $('overlay').classList.remove('hidden');
}

function closeOverlay() {
  overlayMode = null;
  $('overlay').classList.add('hidden');
}

function pickFromOverlay(deckIndex, entry) {
  if (overlayMode === 'pick-upgrade') {
    const target = run.deck.find((c) => !c.upgraded && c.id === entry.id)
      || run.deck[deckIndex];
    if (target) target.upgraded = true;
    toast(`${cardStats(target).name} — upgraded! 🔨`);
    sfx.power();
    closeOverlay();
    showMap();
  } else if (overlayMode === 'pick-remove' || overlayMode === 'pick-remove-event') {
    const wasShop = overlayMode === 'pick-remove';
    const idx = run.deck.findIndex((c) => c.id === entry.id && c.upgraded === entry.upgraded);
    if (idx >= 0) {
      const [removed] = run.deck.splice(idx, 1);
      toast(`Pruned ${cardStats(removed).name} ✂️`);
    }
    closeOverlay();
    if (wasShop) showShop(); else showMap();
  }
}

// ---- input -------------------------------------------------------------------

document.addEventListener('click', (event) => {
  const node = event.target.closest('[data-node]');
  if (node && run.screen === 'map' && !overlayMode) { chooseNode(node.dataset.node); return; }
  const hand = event.target.closest('[data-hand]');
  if (hand) { clickHandCard(Number(hand.dataset.hand)); return; }
  const enemy = event.target.closest('[data-enemy]');
  if (enemy) { clickEnemy(Number(enemy.dataset.enemy)); return; }
  if (event.target.id === 'end-turn') { clickEndTurn(); return; }
  const reward = event.target.closest('[data-reward]');
  if (reward) { takeReward(Number(reward.dataset.reward)); return; }
  if (event.target.id === 'btn-skip-reward') { takeReward(-1); return; }
  const shopCard = event.target.closest('[data-shop-card]');
  if (shopCard) { buyShopCard(Number(shopCard.dataset.shopCard)); return; }
  const shopRelic = event.target.closest('[data-shop-relic]');
  if (shopRelic) { buyShopRelic(Number(shopRelic.dataset.shopRelic)); return; }
  if (event.target.closest('[data-shop-remove]')) {
    if (run.shop.removed) return;
    if (run.gold < run.shop.removePrice) { toast('Not enough Suncoins ☀️'); return; }
    run.gold -= run.shop.removePrice;
    run.shop.removed = true;
    openOverlay('pick-remove');
    return;
  }
  if (event.target.id === 'btn-leave-shop') { sfx.select(); showMap(); return; }
  const rest = event.target.closest('[data-rest]');
  if (rest) {
    if (rest.dataset.rest === 'heal') {
      const healed = heal(run, Math.floor(run.maxHp * 0.3));
      toast(`Rested under the leaves: +${healed} ❤️`);
      sfx.heal();
      showMap();
    } else {
      openOverlay('pick-upgrade');
    }
    return;
  }
  const eventOpt = event.target.closest('[data-event]');
  if (eventOpt) { applyEventOption(Number(eventOpt.dataset.event)); return; }
  const pick = event.target.closest('[data-pick]');
  if (pick && overlayMode) {
    const pool = overlayMode === 'pick-upgrade' ? run.deck.filter((c) => !c.upgraded) : run.deck;
    const sorted = [...pool].sort((a, b) => a.id.localeCompare(b.id));
    const entry = sorted[Number(pick.dataset.pick)] || pool[Number(pick.dataset.pick)];
    pickFromOverlay(Number(pick.dataset.pick), entry);
    return;
  }
  if (event.target.id === 'overlay' || event.target.id === 'overlay-close') closeOverlay();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (overlayMode) { closeOverlay(); return; }
    if (run.combat && run.combat.selected >= 0) {
      run.combat.selected = -1;
      showCombat();
    }
    return;
  }
  if (overlayMode) return;
  const key = event.key.toLowerCase();
  if (key === 'm') { openOverlay('map'); return; }
  if (key === 'd') { openOverlay('deck'); return; }
  if (key === 'h') { openOverlay('help'); return; }
  if (run.screen === 'combat') {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      clickEndTurn();
    } else if (/^[1-9]$/.test(event.key)) {
      clickHandCard(Number(event.key) - 1);
    }
  } else if (run.screen === 'title' && event.key === 'Enter') {
    showMap();
  }
});

$('btn-map').addEventListener('click', () => openOverlay('map'));
$('btn-deck').addEventListener('click', () => openOverlay('deck'));
$('btn-help').addEventListener('click', () => openOverlay('help'));
$('btn-sound').addEventListener('click', (event) => {
  setMuted(!isMuted());
  event.target.textContent = isMuted() ? 'Sound off' : 'Sound on';
});

// ---- screenshot scenes -----------------------------------------------------
// Deterministic staged states, rendered by the same code as real play.

function stageRun() {
  run.hp = 58;
  run.gold = 164;
  run.deck.push(
    { id: 'cyclone_edge', upgraded: false },
    { id: 'stormheart', upgraded: false },
    { id: 'canopy_veil', upgraded: true },
    { id: 'thornstorm', upgraded: false },
    { id: 'tailwind', upgraded: false },
  );
  gainRelic(run, 'kite_charm');
  gainRelic(run, 'sun_lens');
  gainRelic(run, 'thorn_circlet');
}

function stageCombatScene() {
  stageRun();
  run.row = 5;
  run.position = run.map[4][1].id;
  run.visited = [run.map[0][1].id, run.map[1][1].id, run.map[2][1].id, run.map[3][1].id, run.map[4][1].id];
  startCombat(run, 'battle');
  const combat = run.combat;
  combat.enemies = [
    { defId: 'bramble_wolf', name: 'Bramble Wolf', art: 'wolf', elite: false, boss: false, hp: 27, maxHp: 44, block: 0, status: { strength: 2, weak: 0, vuln: 1, poison: 3, thorns: 0, regen: 0 }, moveIdx: 2 },
    { defId: 'cinder_moth', name: 'Cinder Moth', art: 'moth', elite: false, boss: false, hp: 31, maxHp: 31, block: 0, status: { strength: 0, weak: 0, vuln: 0, poison: 0, thorns: 0, regen: 0 }, moveIdx: 1 },
  ];
  combat.hand = [
    { id: 'gust_slash', upgraded: false }, { id: 'cyclone_edge', upgraded: false },
    { id: 'canopy_veil', upgraded: true }, { id: 'seedbomb', upgraded: false },
    { id: 'stormheart', upgraded: false },
  ].map((c, i) => ({ ...c, uid: 900 + i }));
  combat.energy = 3;
  combat.playerBlock = 5;
  combat.playerStatus.thorns = 2;
  combat.log = 'Turn 3 — the Wolf is Blighted and Vulnerable. Strike now!';
  combat.events = [];
  showCombat();
}

function stageMapScene() {
  stageRun();
  // Walk real edges up six rows so the golden road on the map is a road
  // a player could actually have taken.
  let node = run.map[0][1];
  run.visited = [node.id];
  for (let r = 0; r < 5; r++) {
    const nextId = node.next[node.next.length - 1];
    node = nodeById(run, nextId);
    run.visited.push(node.id);
  }
  run.position = node.id;
  run.row = node.row;
  showMap();
}

function stageRewardScene() {
  stageRun();
  run.row = 7;
  run.pendingReward = {
    title: '👑 Elite Pruned!',
    subtitle: 'The Tempest Roc drops its hoard. Choose a card to add to your deck.',
    gold: 47, relic: 'ember_seed', healed: 3,
    cards: ['skyfall_blade', 'blight_bloom', 'second_spring'], after: 'map',
  };
  gainRelic(run, 'ember_seed');
  showReward();
}

function stageBossScene() {
  stageRun();
  run.hp = 49;
  run.row = 13;
  gainRelic(run, 'dew_pearl');
  gainRelic(run, 'storm_bell');
  run.deck.push({ id: 'skyfall_blade', upgraded: true }, { id: 'everbloom', upgraded: false });
  startCombat(run, 'boss');
  const combat = run.combat;
  combat.enemies[0].maxHp = 150;
  combat.enemies[0].hp = 108;
  combat.enemies[0].status.poison = 5;
  combat.enemies[0].status.vuln = 2;
  combat.enemies[0].status.strength = 3;
  combat.enemies[0].moveIdx = 4;
  combat.hand = [
    { id: 'skyfall_blade', upgraded: true }, { id: 'canopy_veil', upgraded: true },
    { id: 'tailwind', upgraded: false }, { id: 'thornstorm', upgraded: false },
    { id: 'briar_guard', upgraded: false },
  ].map((c, i) => ({ ...c, uid: 950 + i }));
  combat.energy = 4;
  combat.playerBlock = 8;
  combat.playerStatus.strength = 2;
  combat.playerStatus.thorns = 2;
  combat.log = 'Season\'s End is coming — 27 damage. Block, or finish it first!';
  combat.events = [];
  showCombat();
}

const shot = params.get('shot');
if (shot === 'combat') stageCombatScene();
else if (shot === 'map') stageMapScene();
else if (shot === 'reward') stageRewardScene();
else if (shot === 'boss') stageBossScene();
else showTitle();

window.__game = { get run() { return run; } };
requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
