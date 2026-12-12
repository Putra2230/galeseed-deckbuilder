// combat.js — turn-based card combat: energy, hand, draw and discard
// piles, Block, Blight, Weak, Vulnerable, Strength, Thorns and Regen.
// Enemies telegraph their next move as an intent; planning around it
// is the whole game. Mutations append to combat.events for animation.

import { rngInt, rngPick, rngShuffle, rngWeighted } from './rng.js';
import { cardStats, needsTarget, REWARD_POOL, CARD_LIBRARY } from './data-cards.js';
import { ENEMY_LIBRARY, encounterFor, enemyHp } from './data-enemies.js';
import { hasRelic } from './state.js';

let uidCounter = 1;
const freshStatus = () => ({ strength: 0, weak: 0, vuln: 0, poison: 0, thorns: 0, regen: 0 });

export function startCombat(run, kind) {
  const ids = encounterFor(run.rng, run.row, kind);
  const enemies = ids.map((id) => {
    const def = ENEMY_LIBRARY[id];
    const hp = enemyHp(run.rng, def, run.row);
    return {
      defId: id, name: def.name, art: def.art, elite: !!def.elite, boss: !!def.boss,
      hp, maxHp: hp, block: 0, status: freshStatus(),
      moveIdx: rngInt(run.rng, 0, def.moves.length - 1),
    };
  });
  const combat = {
    kind, enemies,
    drawPile: rngShuffle(run.rng, run.deck.map((c) => ({ ...c, uid: uidCounter++ }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, turn: 0,
    playerBlock: 0, retainBlock: false,
    playerStatus: { ...freshStatus(), ward: 0, energyPerTurn: 0 },
    phase: 'player', selected: -1, events: [], log: '',
  };
  // Relic openers.
  if (hasRelic(run, 'thorn_circlet')) combat.playerStatus.thorns += 2;
  if (hasRelic(run, 'storm_bell')) combat.playerStatus.strength += 1;
  if (hasRelic(run, 'dew_pearl')) combat.playerBlock += 6;
  if (hasRelic(run, 'seed_pouch')) {
    for (const e of enemies) e.status.poison += 2;
  }
  run.combat = combat;
  beginPlayerTurn(run, combat, true);
  combat.log = kind === 'boss'
    ? 'The Withering Gale tears at the garden. End this season!'
    : `${enemies.map((e) => e.name).join(' and ')} block${enemies.length > 1 ? '' : 's'} the path!`;
  return combat;
}

export function intentOf(enemy) {
  const move = ENEMY_LIBRARY[enemy.defId].moves[enemy.moveIdx];
  const intent = { ...move };
  if (move.kind === 'attack') {
    intent.shownDmg = attackDamage(move.dmg, enemy.status, null);
  }
  return intent;
}

// Damage after Strength, Weak (attacker) and Vulnerable (defender).
export function attackDamage(base, attackerStatus, defenderStatus) {
  let dmg = base + (attackerStatus ? attackerStatus.strength : 0);
  if (attackerStatus && attackerStatus.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defenderStatus && defenderStatus.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function drawCards(run, combat, count) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = rngShuffle(run.rng, combat.discardPile);
      combat.discardPile = [];
      combat.events.push({ kind: 'shuffle' });
    }
    combat.hand.push(combat.drawPile.pop());
    combat.events.push({ kind: 'draw' });
  }
}

function beginPlayerTurn(run, combat, first = false) {
  combat.turn += 1;
  run.stats.turnsTaken += 1;
  combat.phase = 'player';
  combat.selected = -1;
  if (!combat.retainBlock) combat.playerBlock = 0;
  combat.retainBlock = false;
  const ps = combat.playerStatus;
  if (ps.poison > 0) {
    run.hp -= ps.poison;
    combat.events.push({ kind: 'poison', target: 'player', amount: ps.poison });
    ps.poison -= 1;
  }
  if (ps.regen > 0 && run.hp > 0) {
    const healed = Math.min(ps.regen, run.maxHp - run.hp);
    run.hp += healed;
    if (healed > 0) combat.events.push({ kind: 'heal', target: 'player', amount: healed });
  }
  if (hasRelic(run, 'ember_seed')) {
    for (let i = 0; i < combat.enemies.length; i++) {
      damageEnemy(run, combat, i, 2, { ignoreBlock: true, source: 'relic' });
    }
  }
  combat.energy = combat.maxEnergy + ps.energyPerTurn
    + (first && hasRelic(run, 'kite_charm') ? 1 : 0);
  const draws = 5 + ps.ward + (first && hasRelic(run, 'rain_boots') ? 2 : 0);
  drawCards(run, combat, draws);
  checkCombatEnd(run, combat);
}

export function canPlay(combat, handIdx) {
  const entry = combat.hand[handIdx];
  if (!entry || combat.phase !== 'player') return false;
  return cardStats(entry).cost <= combat.energy;
}

// Play a card. targetIdx is required when needsTarget(card); returns
// true when the card was played.
export function playCard(run, combat, handIdx, targetIdx = -1) {
  const entry = combat.hand[handIdx];
  if (!entry || !canPlay(combat, handIdx)) return false;
  const card = cardStats(entry);
  const fx = card.fx;
  if (needsTarget(card) && (targetIdx < 0 || !combat.enemies[targetIdx] || combat.enemies[targetIdx].hp <= 0)) {
    return false;
  }
  combat.energy -= card.cost;
  combat.hand.splice(handIdx, 1);
  combat.selected = -1;
  const ps = combat.playerStatus;
  const living = () => combat.enemies.map((e, i) => i).filter((i) => combat.enemies[i].hp > 0);

  if (fx.block) {
    combat.playerBlock += fx.block;
    combat.events.push({ kind: 'block', target: 'player', amount: fx.block });
  }
  if (fx.retainBlock) combat.retainBlock = true;
  if (fx.heal) {
    const healed = Math.min(fx.heal, run.maxHp - run.hp);
    run.hp += healed;
    if (healed > 0) combat.events.push({ kind: 'heal', target: 'player', amount: healed });
  }
  if (fx.energy) combat.energy += fx.energy;
  if (fx.strength) ps.strength += fx.strength;
  if (fx.thorns) ps.thorns += fx.thorns;
  if (fx.regen) ps.regen += fx.regen;
  if (fx.ward) ps.ward += fx.ward;
  if (fx.energyPerTurn) ps.energyPerTurn += fx.energyPerTurn;

  const targets = fx.aoe ? living() : (targetIdx >= 0 ? [targetIdx] : []);
  for (const i of targets) {
    const enemy = combat.enemies[i];
    if (fx.doublePoison) enemy.status.poison *= 2;
    if (fx.poison) {
      enemy.status.poison += fx.poison;
      combat.events.push({ kind: 'poisonApply', target: i, amount: fx.poison });
    }
    if (fx.weak) enemy.status.weak += fx.weak;
    if (fx.vuln) enemy.status.vuln += fx.vuln;
  }
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      const pool = fx.aoe ? living() : fx.randomTarget
        ? [rngPick(run.rng, living())] : [targetIdx];
      for (const i of pool) {
        if (i === undefined || combat.enemies[i].hp <= 0) continue;
        let dmg = attackDamage(fx.dmg, ps, combat.enemies[i].status);
        if (hasRelic(run, 'sun_lens')) dmg += 1;
        damageEnemy(run, combat, i, dmg, { source: 'card' });
      }
    }
  }
  if (fx.draw) drawCards(run, combat, fx.draw);

  if (card.type === 'power' || fx.exhaust) combat.exhaustPile.push(entry);
  else combat.discardPile.push(entry);
  combat.log = `You play ${card.name}.`;
  checkCombatEnd(run, combat);
  return true;
}

function damageEnemy(run, combat, idx, amount, { ignoreBlock = false, source = 'card' } = {}) {
  const enemy = combat.enemies[idx];
  if (!enemy || enemy.hp <= 0 || amount <= 0) return;
  let left = amount;
  if (!ignoreBlock && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, left);
    enemy.block -= absorbed;
    left -= absorbed;
    if (absorbed > 0) combat.events.push({ kind: 'blocked', target: idx, amount: absorbed });
  }
  if (left > 0) {
    enemy.hp -= left;
    run.stats.damageDealt += left;
    combat.events.push({ kind: 'hit', target: idx, amount: left, big: left >= 14 });
  }
  if (source === 'card' && enemy.hp > 0 && enemy.status.thorns > 0) {
    run.hp -= enemy.status.thorns;
    combat.events.push({ kind: 'thorns', target: 'player', amount: enemy.status.thorns });
  }
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    combat.events.push({ kind: 'die', target: idx });
  }
}

function damagePlayer(run, combat, amount, sourceEnemy = null) {
  if (amount <= 0 || run.hp <= 0) return;
  let left = amount;
  if (combat.playerBlock > 0) {
    const absorbed = Math.min(combat.playerBlock, left);
    combat.playerBlock -= absorbed;
    left -= absorbed;
    if (absorbed > 0) combat.events.push({ kind: 'blocked', target: 'player', amount: absorbed });
  }
  if (left > 0) {
    run.hp -= left;
    combat.events.push({ kind: 'hurt', target: 'player', amount: left, big: left >= 14 });
  }
  if (sourceEnemy && combat.playerStatus.thorns > 0 && sourceEnemy.hp > 0) {
    const idx = combat.enemies.indexOf(sourceEnemy);
    damageEnemy(run, combat, idx, combat.playerStatus.thorns, { ignoreBlock: true, source: 'thorns' });
  }
}

// End the player's turn: discard the hand, then every living enemy acts
// on the intent it showed. Returns when the next player turn begins
// (or the combat is over).
export function endPlayerTurn(run, combat) {
  if (combat.phase !== 'player') return;
  combat.phase = 'enemy';
  combat.selected = -1;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  const ps = combat.playerStatus;
  if (ps.weak > 0) ps.weak -= 1;
  if (ps.vuln > 0) ps.vuln -= 1;

  for (const enemy of combat.enemies) {
    if (run.hp <= 0) break;
    if (enemy.hp <= 0) continue;
    enemy.block = 0;
    if (enemy.status.poison > 0) {
      damageEnemy(run, combat, combat.enemies.indexOf(enemy), enemy.status.poison,
        { ignoreBlock: true, source: 'poison' });
      combat.events.push({ kind: 'poisonTick', target: combat.enemies.indexOf(enemy), amount: enemy.status.poison });
      enemy.status.poison -= 1;
      if (enemy.hp <= 0) continue;
    }
    if (enemy.status.regen > 0) enemy.hp = Math.min(enemy.maxHp, enemy.hp + enemy.status.regen);
    const move = intentOf(enemy);
    combat.events.push({ kind: 'enemyAct', target: combat.enemies.indexOf(enemy), label: move.label });
    if (move.kind === 'attack') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        damagePlayer(run, combat, attackDamage(move.dmg, enemy.status, ps), enemy);
        if (run.hp <= 0) break;
      }
      if (move.vuln) ps.vuln += move.vuln;
      if (move.poison) ps.poison += move.poison;
    } else if (move.kind === 'defend') {
      enemy.block += move.block || 0;
      if (move.thorns) enemy.status.thorns += move.thorns;
      if (move.heal) enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.heal);
      combat.events.push({ kind: 'block', target: combat.enemies.indexOf(enemy), amount: move.block || 0 });
    } else if (move.kind === 'buff') {
      if (move.strength) enemy.status.strength += move.strength;
      if (move.heal) enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.heal);
      combat.events.push({ kind: 'buff', target: combat.enemies.indexOf(enemy) });
    } else if (move.kind === 'debuff') {
      if (move.weak) ps.weak += move.weak;
      if (move.vuln) ps.vuln += move.vuln;
      if (move.poison) ps.poison += move.poison;
      combat.events.push({ kind: 'debuff', target: 'player' });
    }
    if (enemy.status.weak > 0) enemy.status.weak -= 1;
    if (enemy.status.vuln > 0) enemy.status.vuln -= 1;
    enemy.moveIdx = (enemy.moveIdx + 1) % ENEMY_LIBRARY[enemy.defId].moves.length;
  }

  if (!checkCombatEnd(run, combat)) {
    beginPlayerTurn(run, combat);
    combat.log = `Turn ${combat.turn} — your move, gardener.`;
  }
}

export function checkCombatEnd(run, combat) {
  if (run.hp <= 0) {
    run.hp = 0;
    combat.phase = 'lost';
    return true;
  }
  if (combat.enemies.every((e) => e.hp <= 0)) {
    combat.phase = 'won';
    return true;
  }
  return false;
}

// ---- rewards ------------------------------------------------------------

export function goldReward(run, kind) {
  let gold = kind === 'boss' ? 120 : kind === 'elite' ? rngInt(run.rng, 38, 55) : rngInt(run.rng, 14, 26);
  if (hasRelic(run, 'lucky_acorn')) gold = Math.round(gold * 1.25);
  return gold;
}

export function cardChoices(run, kind, count = 3) {
  const rareChance = kind === 'boss' ? 100 : kind === 'elite' ? 34 : 10;
  const uncommonChance = kind === 'elite' ? 55 : 34;
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const rarity = rngWeighted(run.rng, [
      ['rare', rareChance], ['uncommon', uncommonChance], ['common', 100],
    ]);
    const pool = REWARD_POOL.filter((id) => CARD_LIBRARY[id].rarity === rarity && !chosen.includes(id));
    if (pool.length) chosen.push(rngPick(run.rng, pool));
  }
  return chosen;
}

export function shopPrice(run, rarity) {
  const base = rarity === 'rare' ? 150 : rarity === 'uncommon' ? 95 : 55;
  const jitter = rngInt(run.rng, -8, 12);
  const price = base + jitter;
  return hasRelic(run, 'golden_trowel') ? Math.round(price * 0.75) : price;
}
