// combat.js — turn-based card combat: hand, draw pile, discard pile, energy,
// block, statuses, and enemy intents that resolve when the keeper ends the turn.
// The engine is pure state plus an event list; render.js turns events into
// floating damage numbers and flashes, so rules and presentation stay separate.

import { cardDef } from './cards.js';
import { nextIntent } from './enemies.js';

export function startCombat(run, enemies, rng) {
  const combat = {
    enemies,
    drawPile: rng.shuffle(run.deck.slice()),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 0,
    maxEnergy: 3,
    turn: 0,
    over: false,
    won: false,
    powers: { draw: 0, energy: 0, block: 0 },
    energyNext: 0,
    firstTurnDiscount: run.relics.includes('gullFeather'),
    log: [],
  };
  run.block = run.relics.includes('ironKeel') ? 8 : 0;
  run.bright = run.relics.includes('emberHeart') ? 1 : 0;
  run.soaked = 0;
  run.dimmed = 0;
  for (const enemy of enemies) {
    if (run.relics.includes('fogBell')) enemy.dimmed += 1;
    nextIntent(enemy, rng);
  }
  beginPlayerTurn(run, combat, rng, []);
  if (run.relics.includes('stormLantern')) combat.energy += 1;
  if (run.relics.includes('brassCompass')) drawCards(run, combat, rng, 1, []);
  return combat;
}

export function cardCost(run, combat, instance) {
  const def = cardDef(instance);
  let cost = def.cost;
  if (combat.turn === 1 && combat.firstTurnDiscount) cost = Math.max(0, cost - 1);
  return cost;
}

export function drawCards(run, combat, rng, count, events) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      events.push({ type: 'shuffle' });
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

function beginPlayerTurn(run, combat, rng, events) {
  combat.turn += 1;
  if (combat.turn > 1) run.block = 0;
  combat.energy = combat.maxEnergy + combat.powers.energy + combat.energyNext;
  combat.energyNext = 0;
  drawCards(run, combat, rng, 5 + combat.powers.draw, events);
  events.push({ type: 'turn', turn: combat.turn });
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

export function canPlay(run, combat, instance) {
  return !combat.over && combat.energy >= cardCost(run, combat, instance);
}

function dealDamageToEnemy(run, combat, enemy, base, events, source) {
  let amount = base + (run.bright || 0);
  if (run.dimmed > 0) amount = Math.floor(amount * 0.75);
  if (enemy.soaked > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const through = amount - blocked;
  enemy.hp -= through;
  enemy.flash = 1;
  events.push({ type: 'hitEnemy', enemy, amount: through, blocked, source });
  if (enemy.hp <= 0) events.push({ type: 'enemyDown', enemy });
  return through;
}

function dealDamageToPlayer(run, combat, base, enemy, events) {
  let amount = base + (enemy ? enemy.bright : 0);
  if (enemy && enemy.dimmed > 0) amount = Math.floor(amount * 0.75);
  if (run.soaked > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(run.block, amount);
  run.block -= blocked;
  const through = amount - blocked;
  run.hp -= through;
  events.push({ type: 'hitPlayer', amount: through, blocked, enemy });
  return through;
}

export function playCard(run, combat, rng, instance, target) {
  const events = [];
  const def = cardDef(instance);
  const cost = cardCost(run, combat, instance);
  if (combat.over || combat.energy < cost) return events;
  combat.energy -= cost;
  combat.hand = combat.hand.filter((c) => c.uid !== instance.uid);
  const targets = def.target === 'all'
    ? livingEnemies(combat)
    : def.target === 'enemy' && target
      ? [target]
      : [];
  events.push({ type: 'play', card: instance, def });
  for (const op of def.ops) {
    applyOp(run, combat, rng, op, targets, events, def);
  }
  if (def.kind === 'power') {
    events.push({ type: 'powerPlayed', def });
  } else if (def.exhaust) {
    combat.exhaustPile.push(instance);
  } else {
    combat.discardPile.push(instance);
  }
  checkCombatEnd(run, combat, events);
  return events;
}

function applyOp(run, combat, rng, op, targets, events, def) {
  switch (op.k) {
    case 'dmg':
      for (const enemy of targets) {
        const hits = op.hits || 1;
        for (let h = 0; h < hits && enemy.hp > 0; h++) {
          dealDamageToEnemy(run, combat, enemy, op.n, events, def.name);
        }
      }
      break;
    case 'block':
      run.block += op.n;
      events.push({ type: 'block', amount: op.n });
      break;
    case 'draw':
      drawCards(run, combat, rng, op.n, events);
      events.push({ type: 'draw', amount: op.n });
      break;
    case 'energy':
      combat.energy += op.n;
      events.push({ type: 'energy', amount: op.n });
      break;
    case 'energyNext':
      combat.energyNext += op.n;
      break;
    case 'heal':
      run.hp = Math.min(run.maxHp, run.hp + op.n);
      events.push({ type: 'heal', amount: op.n });
      break;
    case 'bright':
      run.bright += op.n;
      events.push({ type: 'buff', what: `+${op.n} Bright` });
      break;
    case 'soaked':
      for (const enemy of targets) enemy.soaked += op.n;
      break;
    case 'dimmed':
      for (const enemy of targets) enemy.dimmed += op.n;
      break;
    case 'smolder':
      for (const enemy of targets) enemy.smolder += op.n;
      break;
    case 'soakedAll':
      for (const enemy of livingEnemies(combat)) enemy.soaked += op.n;
      break;
    case 'discardRandom':
      for (let i = 0; i < op.n && combat.hand.length; i++) {
        const idx = Math.floor(rng.next() * combat.hand.length);
        combat.discardPile.push(combat.hand.splice(idx, 1)[0]);
      }
      break;
    case 'powerDraw':
      combat.powers.draw += op.n;
      break;
    case 'powerEnergy':
      combat.powers.energy += op.n;
      break;
    case 'powerBlock':
      combat.powers.block += op.n;
      break;
    default:
      break;
  }
}

export function endTurn(run, combat, rng) {
  const events = [];
  if (combat.over) return events;
  if (combat.powers.block > 0) {
    run.block += combat.powers.block;
    events.push({ type: 'block', amount: combat.powers.block });
  }
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  events.push({ type: 'enemyPhase' });
  for (const enemy of livingEnemies(combat)) {
    resolveIntent(run, combat, enemy, events);
    if (run.hp <= 0) break;
  }
  tickStatuses(run, combat, events);
  checkCombatEnd(run, combat, events);
  if (!combat.over) {
    for (const enemy of livingEnemies(combat)) nextIntent(enemy, rng);
    beginPlayerTurn(run, combat, rng, events);
  }
  return events;
}

function resolveIntent(run, combat, enemy, events) {
  const intent = enemy.intent;
  if (!intent) return;
  enemy.flash = 1;
  switch (intent.kind) {
    case 'attack':
      dealDamageToPlayer(run, combat, intent.n, enemy, events);
      break;
    case 'multi':
      for (let h = 0; h < intent.hits && run.hp > 0; h++) {
        dealDamageToPlayer(run, combat, intent.n, enemy, events);
      }
      break;
    case 'guard':
      enemy.block += intent.n;
      events.push({ type: 'enemyGuard', enemy, amount: intent.n });
      break;
    case 'grow':
      enemy.bright += intent.n;
      events.push({ type: 'enemyGrow', enemy, amount: intent.n });
      break;
    case 'curse':
      run[intent.status] = (run[intent.status] || 0) + intent.n;
      if (intent.also) run[intent.also[0]] = (run[intent.also[0]] || 0) + intent.also[1];
      events.push({ type: 'curse', enemy, what: intent.what });
      break;
    case 'charge':
      events.push({ type: 'charge', enemy });
      break;
    default:
      break;
  }
}

function tickStatuses(run, combat, events) {
  for (const enemy of livingEnemies(combat)) {
    if (enemy.smolder > 0) {
      enemy.hp -= enemy.smolder;
      events.push({ type: 'smolder', enemy, amount: enemy.smolder });
      enemy.smolder = Math.max(0, enemy.smolder - 1);
      if (enemy.hp <= 0) events.push({ type: 'enemyDown', enemy });
    }
    enemy.soaked = Math.max(0, enemy.soaked - 1);
    enemy.dimmed = Math.max(0, enemy.dimmed - 1);
    enemy.block = 0;
  }
  run.soaked = Math.max(0, (run.soaked || 0) - 1);
  run.dimmed = Math.max(0, (run.dimmed || 0) - 1);
}

function checkCombatEnd(run, combat, events) {
  if (combat.over) return;
  if (run.hp <= 0 && run.relics.includes('phoenixWick') && !run.phoenixUsed) {
    run.phoenixUsed = true;
    run.hp = 12;
    events.push({ type: 'phoenix' });
  }
  if (run.hp <= 0) {
    combat.over = true;
    combat.won = false;
    events.push({ type: 'defeat' });
  } else if (!livingEnemies(combat).length) {
    combat.over = true;
    combat.won = true;
    events.push({ type: 'victory' });
  }
}
