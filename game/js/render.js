// render.js — every screen of GALESEED as HTML strings.
// main.js owns behaviour; this file only decides what things look like:
// the branching map, the arena with telegraphed intents, the fanned hand,
// reward choices, the shop, the campfire and the run summary.

import { cardStats } from './data-cards.js';
import { RELIC_LIBRARY, EVENT_LIBRARY } from './data-relics.js';
import { playerArt, enemyArt, cardArt, NODE_ICONS, NODE_LABELS } from './art.js';
import { intentOf, canPlay } from './combat.js';
import { availableNodes, MAP_ROWS } from './state.js';
import { seedLabel } from './rng.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function cardHtml(entry, opts = {}) {
  const card = cardStats(entry);
  const classes = ['card', card.type, entry.upgraded ? 'upgraded' : '', opts.classes || ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const data = opts.data ? ` ${opts.data}` : '';
  const key = opts.keyHint ? `<span class="key-hint">${opts.keyHint}</span>` : '';
  return `<div class="${classes}"${style}${data} role="button" aria-label="${esc(card.name)}">
    <span class="cost">${card.cost}</span>${key}
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-type">${card.type}</div>
    <div class="card-art">${cardArt(card.icon)}</div>
    <div class="card-text">${card.text}</div>
    <span class="rarity-gem rarity-${card.rarity}"></span>
  </div>`;
}

export function renderTopBar(run) {
  document.getElementById('stat-hp').innerHTML = `❤️ <b>${run.hp}</b>/${run.maxHp}`;
  document.getElementById('stat-gold').innerHTML = `☀️ <b>${run.gold}</b>`;
  document.getElementById('stat-floor').innerHTML = run.row
    ? `🌱 Row <b>${run.row}</b>/${MAP_ROWS}` : '🌱 The Garden';
  document.getElementById('stat-deck').innerHTML = `🂠 Deck <b>${run.deck.length}</b>`;
  document.getElementById('relic-row').innerHTML = run.relics.map((id) => {
    const relic = RELIC_LIBRARY[id];
    return `<span class="relic-chip" title="${esc(relic.name)} — ${esc(relic.text)}">${relic.icon}</span>`;
  }).join('');
}

export function titleHtml(run, showcase) {
  return `
  <h1 class="game-title">GALESEED</h1>
  <div class="subtitle">Deck of the Sky Garden</div>
  <p class="title-blurb">The Withering Gale is tearing the sky garden apart, row by row.
    Climb <b>13 garden rows</b>, draft a deck from the cards you win, gather relics,
    read every pest's intent — and prune the storm itself.</p>
  <div class="title-cards">${showcase.map((e) => cardHtml(e)).join('')}</div>
  <div class="menu-col">
    <button class="big-btn" id="btn-new-run">🌱 Start a New Run</button>
    <button class="skip-btn" id="btn-how">How to Play</button>
    <div class="seed-line">Seed ${seedLabel(run.seed)} · Keyboard + mouse · Every run is different</div>
  </div>`;
}

export function mapHtml(run) {
  const available = new Set(availableNodes(run));
  const edges = [];
  const nodes = [];
  for (const row of run.map) {
    for (const node of row) {
      for (const nextId of node.next) {
        const target = run.map.flat().find((n) => n.id === nextId);
        const active = run.visited.includes(node.id) && run.visited.includes(nextId);
        const reachable = node.id === run.position && available.has(nextId);
        edges.push(`<line x1="${node.x * 100}" y1="${node.y * 100}" x2="${target.x * 100}" y2="${target.y * 100}"
          stroke="${active ? '#f2b33d' : reachable ? '#fff3c4' : 'rgba(255,248,231,.45)'}"
          stroke-width="${active || reachable ? 1.1 : 0.55}" stroke-dasharray="${active ? '0' : '1.6 1.4'}" stroke-linecap="round"/>`);
      }
      const state = run.visited.includes(node.id) ? 'done'
        : available.has(node.id) ? 'available' : 'locked';
      // Labels only where the choice is: reachable nodes and the boss.
      // Everywhere else the icon plus the legend below says enough, and
      // 40 labels would bury the roads between the rows.
      const label = state === 'available' || node.type === 'boss'
        ? `<span class="node-label">${NODE_LABELS[node.type]}</span>` : '';
      nodes.push(`<div class="map-node ${node.type} ${state}" data-node="${node.id}"
        style="left:${node.x * 100}%;top:${node.y * 100}%"
        title="Row ${node.row}: ${NODE_LABELS[node.type]}">
        ${NODE_ICONS[node.type]}${label}</div>`);
    }
  }
  const where = run.position
    ? `Row ${run.row} of ${MAP_ROWS} — choose the next garden row.`
    : 'Choose where the climb begins.';
  return `
  <div class="map-head"><h2>🗺️ The Sky Garden</h2><p>${where} Every road ends at the Withering Gale.</p></div>
  <div id="map-board">
    <svg id="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges.join('')}</svg>
    ${nodes.join('')}
  </div>
  <div class="map-legend">
    <span>⚔️ Battle — win a card</span><span>👹 Elite — win a relic</span>
    <span>❓ Event</span><span>🔥 Rest — heal or upgrade</span>
    <span>🛒 Shop</span><span>🎁 Treasure</span><span>🌪️ Boss</span>
  </div>`;
}

function statusChips(status) {
  const chips = [];
  const add = (cls, icon, label, value) => {
    if (value > 0) chips.push(`<span class="status-chip ${cls}">${icon} ${label} ${value}</span>`);
  };
  add('poison', '☠️', 'Blight', status.poison);
  add('strength', '💪', 'Strength', status.strength);
  add('weak', '🌀', 'Weak', status.weak);
  add('vuln', '🎯', 'Vulnerable', status.vuln);
  add('thorns', '🌵', 'Thorns', status.thorns);
  add('regen', '🌿', 'Regen', status.regen);
  if (status.ward) add('ward', '🂠', 'Draw+', status.ward);
  if (status.energyPerTurn) add('ward', '⚡', 'Energy+', status.energyPerTurn);
  return chips.join('');
}

function intentHtml(enemy) {
  if (enemy.hp <= 0) return '';
  const intent = intentOf(enemy);
  let face;
  if (intent.kind === 'attack') {
    face = `⚔️ ${intent.shownDmg}${intent.hits ? `×${intent.hits}` : ''}`;
    if (intent.vuln) face += ' 🎯';
    if (intent.poison) face += ' ☠️';
  } else if (intent.kind === 'defend') face = `🛡️ ${intent.block || ''}`;
  else if (intent.kind === 'buff') face = `⬆️ ${intent.label}`;
  else face = `🌀 ${intent.label}`;
  return `<div class="intent ${intent.kind}" title="Next move: ${esc(intent.label)}">${face}</div>`;
}

function fighterHtml(run, combat) {
  const ps = combat.playerStatus;
  const player = `
  <div class="fighter player" id="fighter-player" style="left:6%">
    ${combat.playerBlock > 0 ? `<div class="block-badge">🛡️ ${combat.playerBlock}</div>` : ''}
    <div class="art">${playerArt()}</div>
    <span class="name">Wren, Sky Gardener</span>
    <div class="hpbar"><div class="fill" style="width:${(run.hp / run.maxHp) * 100}%"></div>
      <span class="hptext">❤️ ${run.hp} / ${run.maxHp}</span></div>
    <div class="status-row">${statusChips(ps)}</div>
  </div>`;
  const spots = combat.enemies.length === 1 ? [62]
    : combat.enemies.length === 2 ? [52, 74] : [44, 62, 80];
  const foes = combat.enemies.map((enemy, i) => `
  <div class="fighter enemy ${enemy.boss ? 'boss' : ''} ${enemy.hp <= 0 ? 'dying' : ''}"
       id="fighter-${i}" data-enemy="${i}" style="left:${spots[i]}%">
    ${intentHtml(enemy)}
    ${enemy.block > 0 ? `<div class="block-badge">🛡️ ${enemy.block}</div>` : ''}
    <div class="art">${enemyArt(enemy.art)}</div>
    <span class="name">${esc(enemy.name)}${enemy.elite ? ' 👑' : ''}</span>
    <div class="hpbar"><div class="fill" style="width:${(enemy.hp / enemy.maxHp) * 100}%"></div>
      <span class="hptext">❤️ ${enemy.hp} / ${enemy.maxHp}</span></div>
    <div class="status-row">${statusChips(enemy.status)}</div>
  </div>`).join('');
  return player + foes;
}

export function combatHtml(run) {
  const combat = run.combat;
  const mid = (combat.hand.length - 1) / 2;
  const hand = combat.hand.map((entry, i) => {
    const tilt = (i - mid) * 4.5;
    const lift = Math.abs(i - mid) * 7;
    const playable = canPlay(combat, i);
    return cardHtml(entry, {
      keyHint: i + 1,
      classes: `${playable ? '' : 'unplayable'} ${combat.selected === i ? 'selected' : ''}`,
      style: `transform:rotate(${tilt}deg) translateY(${lift}px);z-index:${10 + i}`,
      data: `data-hand="${i}"`,
    });
  }).join('');
  const targeting = combat.selected >= 0;
  return `
  <div id="arena">
    <div id="arena-ground"></div>
    <div id="combat-log">${esc(targeting ? 'Choose a target — or press Esc to cancel.' : combat.log)}</div>
    <div id="turn-banner"></div>
    ${fighterHtml(run, combat)}
  </div>
  <div id="hand-zone">
    <div id="energy-orb"><div><div class="energy-num">${combat.energy}/${Math.max(combat.energy, combat.maxEnergy)}</div>
      <div class="energy-label">ENERGY</div></div></div>
    <div class="pile" id="draw-pile" title="Draw pile"><div><div class="pile-count">${combat.drawPile.length}</div>
      <div class="pile-label">Draw</div></div></div>
    <div id="hand">${hand}</div>
    <div class="pile" id="discard-pile" title="Discard pile"><div><div class="pile-count">${combat.discardPile.length}</div>
      <div class="pile-label">Discard</div></div></div>
    <div class="pile" id="exhaust-pile" title="Exhausted cards"><div><div class="pile-count">${combat.exhaustPile.length}</div>
      <div class="pile-label">Exhaust</div></div></div>
    <button id="end-turn" ${combat.phase !== 'player' ? 'disabled' : ''}>End Turn<small>Enter ⏎</small></button>
  </div>`;
}

export function rewardHtml(run) {
  const reward = run.pendingReward;
  const loot = [`<span class="loot-chip">☀️ +${reward.gold} Suncoins</span>`];
  if (reward.relic) {
    const relic = RELIC_LIBRARY[reward.relic];
    loot.push(`<span class="loot-chip">${relic.icon} ${esc(relic.name)} — ${esc(relic.text)}</span>`);
  }
  if (reward.healed) loot.push(`<span class="loot-chip">❤️ Healed ${reward.healed}</span>`);
  return `
  <div class="choice-head"><h2>${reward.title}</h2><p>${reward.subtitle}</p></div>
  <div class="reward-loot">${loot.join('')}</div>
  <div class="card-row">${reward.cards.map((id, i) =>
    cardHtml({ id, upgraded: false }, { data: `data-reward="${i}"` })).join('')}</div>
  <button class="skip-btn" id="btn-skip-reward">Skip — keep the deck lean</button>`;
}

export function shopHtml(run) {
  const shop = run.shop;
  const cards = shop.cards.map((item, i) => `
    <div class="shop-item ${item.sold ? 'sold' : ''}">
      ${cardHtml({ id: item.id, upgraded: false }, { data: `data-shop-card="${i}"` })}
      <span class="price-tag ${run.gold < item.price ? 'cant' : ''}">☀️ ${item.price}</span>
    </div>`).join('');
  const relics = shop.relics.map((item, i) => {
    const relic = RELIC_LIBRARY[item.id];
    return `<div class="shop-item ${item.sold ? 'sold' : ''}">
      <div class="relic-offer" data-shop-relic="${i}">
        <div class="relic-icon">${relic.icon}</div><h4>${esc(relic.name)}</h4><p>${esc(relic.text)}</p>
      </div>
      <span class="price-tag ${run.gold < item.price ? 'cant' : ''}">☀️ ${item.price}</span>
    </div>`;
  }).join('');
  return `
  <div class="choice-head"><h2>🛒 The Cloud Market</h2>
    <p>A tortoise with a stall of wonders. You carry ☀️ ${run.gold} Suncoins.</p></div>
  <div class="shop-grid">
    <div class="shop-row">${cards}</div>
    <div class="shop-row">${relics}
      <div class="shop-item ${shop.removed ? 'sold' : ''}">
        <div class="relic-offer" data-shop-remove="1">
          <div class="relic-icon">✂️</div><h4>Pruning Shears</h4>
          <p>Remove one card from your deck, forever.</p>
        </div>
        <span class="price-tag ${run.gold < shop.removePrice ? 'cant' : ''}">☀️ ${shop.removePrice}</span>
      </div>
    </div>
  </div>
  <button class="skip-btn" id="btn-leave-shop">Leave the market →</button>`;
}

export function restHtml(run) {
  const healAmount = Math.floor(run.maxHp * 0.3);
  return `
  <div class="event-art">🔥</div>
  <div class="choice-head"><h2>A Quiet Campfire</h2>
    <p>Row ${run.row} of ${MAP_ROWS}. The Gale is close now. Breathe.</p></div>
  <div class="option-cards">
    <div class="option-card" data-rest="heal">
      <div class="option-icon">🛌</div><h3>Rest</h3>
      <p>Sleep under the leaves. Heal <b>${healAmount} HP</b> (30% of max).</p>
    </div>
    <div class="option-card" data-rest="upgrade">
      <div class="option-icon">🔨</div><h3>Sharpen</h3>
      <p>Upgrade one card in your deck. Upgraded cards hit harder, block more, or cost less.</p>
    </div>
  </div>`;
}

export function eventHtml(run) {
  const event = EVENT_LIBRARY.find((e) => e.id === run.event.id);
  const options = event.options.map((opt, i) => {
    const blocked = opt.needsGold && run.gold < opt.needsGold;
    return `<div class="option-card" data-event="${i}" ${blocked ? 'style="opacity:.45;pointer-events:none"' : ''}>
      <h3>${esc(opt.label)}</h3><p>${esc(opt.detail)}</p></div>`;
  }).join('');
  return `
  <div class="event-art">${event.icon}</div>
  <div class="choice-head"><h2>${esc(event.title)}</h2></div>
  <div class="event-text">${esc(event.text)}</div>
  <div class="option-cards">${options}</div>`;
}

export function endHtml(run) {
  const minutes = Math.max(1, Math.round((Date.now() - run.stats.startedAt) / 60000));
  const title = run.won ? '🌻 THE GARDEN BLOOMS' : '🍂 THE GALE PREVAILS';
  const sub = run.won
    ? 'The Withering Gale unravels into a warm breeze. Every row of the sky garden flowers at once.'
    : `Wren falls on row ${run.row} of ${MAP_ROWS}. The seeds she carried drift down, waiting for the next gardener.`;
  return `
  <div class="panel end-panel">
    <h2>${title}</h2>
    <p class="end-sub">${sub}</p>
    <div class="run-summary">
      <div class="sum-cell"><div class="sum-num">${run.row}/${MAP_ROWS}</div><div class="sum-label">Rows climbed</div></div>
      <div class="sum-cell"><div class="sum-num">${run.stats.battlesWon}</div><div class="sum-label">Battles won</div></div>
      <div class="sum-cell"><div class="sum-num">${run.deck.length}</div><div class="sum-label">Cards in deck</div></div>
      <div class="sum-cell"><div class="sum-num">${run.relics.length}</div><div class="sum-label">Relics found</div></div>
      <div class="sum-cell"><div class="sum-num">${run.stats.elitesSlain}</div><div class="sum-label">Elites slain</div></div>
      <div class="sum-cell"><div class="sum-num">${run.stats.damageDealt}</div><div class="sum-label">Damage dealt</div></div>
      <div class="sum-cell"><div class="sum-num">${run.stats.turnsTaken}</div><div class="sum-label">Turns taken</div></div>
      <div class="sum-cell"><div class="sum-num">${minutes}m</div><div class="sum-label">Run time</div></div>
    </div>
    <p class="seed-line" style="color:var(--ink-soft)">Seed ${seedLabel(run.seed)}</p>
    <div class="menu-col">
      <button class="big-btn" id="btn-again">🌱 Grow a New Run</button>
    </div>
  </div>`;
}

export function deckGridHtml(deck, pickable = false) {
  const sorted = [...deck].sort((a, b) => a.id.localeCompare(b.id));
  return `<div class="deck-grid">${sorted.map((entry) => {
    const idx = deck.indexOf(entry);
    return cardHtml(entry, {
      classes: pickable ? 'pickable' : '',
      data: pickable ? `data-pick="${idx}"` : '',
    });
  }).join('')}</div>`;
}

export function helpHtml() {
  return `<div class="help-cols">
    <div>
      <h3>🌱 The climb</h3>
      <p>Pick a glowing node on the map. Battles pay Suncoins and offer a
      choice of <b>3 cards</b> — take one or skip to keep the deck lean.
      Elites also drop a <b>relic</b>. Row 13 is the Withering Gale.
      Die, and the run ends; win, and the garden blooms.</p>
      <h3>⚔️ Combat</h3>
      <p>Each turn you draw <b>5 cards</b> and gain <b>3 Energy</b> (the gold orb).
      Click a card, then click its target. Cards that hit everyone or help
      you play at once. <b>Block</b> absorbs damage, then fades next turn.</p>
      <h3>👀 Intents</h3>
      <p>The bubble over each pest is its <b>next move</b>: ⚔️ attack damage,
      🛡️ it will block, ⬆️ it buffs itself, 🌀 it weakens you. Plan around it.</p>
    </div>
    <div>
      <h3>☠️ Statuses</h3>
      <p><b>Blight</b> deals damage at the start of the victim's turn, ignoring Block.
      <b>Weak</b> cuts attack damage by 25%. <b>Vulnerable</b> makes attacks hit 50% harder.
      <b>Strength</b> adds damage to every hit. <b>Thorns</b> punishes attackers.
      <b>Regen</b> heals each turn.</p>
      <h3>⌨️ Keyboard</h3>
      <p><kbd>1</kbd>–<kbd>9</kbd> select / play a card · <kbd>Enter</kbd> end turn ·
      <kbd>Esc</kbd> cancel or close · <kbd>M</kbd> map · <kbd>D</kbd> deck · <kbd>H</kbd> help</p>
      <h3>🔥 Between battles</h3>
      <p>Rest sites heal or <b>upgrade</b> a card (+). Shops sell cards, relics and
      pruning (remove a card). Events are gambles — read the fine print.</p>
    </div>
  </div>`;
}
