// main.js — Tidebound Lanterns: the run state machine and player input.
// A keeper crosses a drowned archipelago by lantern-light: chart a branching
// tide-map, fight turn-based card battles against foes whose intents are shown
// before they strike, draft a stronger deck room by room, gather relics, and
// relight the dark lighthouse — or watch the last flame go out.
// Screens: title, map, combat, reward, rest, shop, event, treasure, run end.
// Keyboard and mouse both play every screen; ?shot= builds fixed showcase states.

import { makeRng, seedFromText } from './rng.js';
import {
  CARDS, STARTER_DECK, RELICS, makeCardInstance, cardDef,
  rollRewardCards, rollRelic,
} from './cards.js';
import { rollEncounter, spawnEnemy } from './enemies.js';
import { generateMap, nodeById, reachableNodes, NODE_KINDS } from './map.js';
import { startCombat, playCard, endTurn, canPlay, cardCost, livingEnemies } from './combat.js';
import { keeperSvg, enemySvg, lighthouseSvg, glyphSvg } from './art.js';
import {
  el, escapeHtml, cardElement, statusChips, hpLine, intentBanner,
  renderTopbar, floatText, toast, buildBackdrop,
} from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const screen = document.getElementById('screen');
const overlay = document.getElementById('overlay');

let run = null;
let combat = null;
let selectedUid = null;
let targetIndex = 0;
let mapFocus = 0;
let overlayMode = null; // 'deck' | 'help' | 'upgrade' | 'remove'
let pendingChoice = null;

function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);

function newRun(seed) {
  const rng = makeRng(seed);
  run = {
    seed,
    rng,
    hp: 72,
    maxHp: 72,
    gold: 60,
    deck: STARTER_DECK.map((id) => makeCardInstance(id)),
    relics: [],
    map: generateMap(rng),
    currentNodeId: null,
    floor: 0,
    block: 0,
    bright: 0,
    soaked: 0,
    dimmed: 0,
    phoenixUsed: false,
    stats: { combatsWon: 0, cardsDrafted: 0, goldEarned: 0, turns: 0, rooms: 0 },
    over: false,
    won: false,
  };
  combat = null;
  selectedUid = null;
  return run;
}

function refreshTopbar() {
  renderTopbar(run, {
    muted: isMuted(),
    onDeck: () => showOverlay('deck'),
    onHelp: () => showOverlay('help'),
    onMute: toggleMute,
  });
}

function toggleMute() {
  setMuted(!isMuted());
  refreshTopbar();
  toast(isMuted() ? 'Sound off' : 'Sound on');
}

/* ---------------- title ---------------- */

function showTitle() {
  combat = null;
  screen.innerHTML = '';
  const wrap = el('div', 'title-layout');
  wrap.innerHTML = `
    <div>
      <div style="font-size:19px;font-weight:900;letter-spacing:3px;color:#4cc9f0">A ROGUELIKE DECKBUILDER</div>
      <h1 class="game-title">Tidebound<br>Lanterns</h1>
      <p class="subtitle" style="margin-top:14px;max-width:640px">
        The lighthouse has gone dark and the tide-road home is drowning.
        Chart a branching map of flooded rooms, draft a deck of lantern-cards,
        read each foe's intent before it strikes — and relight the light.
      </p>
      <div class="title-feats">
        <span class="feat">🗺 Branching tide-map · 11 floors</span>
        <span class="feat">🂠 Draft &amp; upgrade your deck</span>
        <span class="feat">⚔ Enemy intents, always shown</span>
        <span class="feat">◆ Relics, shops &amp; strange tides</span>
      </div>
      <button class="bigbtn" id="btn-start" type="button">🏮 Begin the crossing</button>
      <button class="ghostbtn" id="btn-how" type="button" style="margin-left:12px">How to play (H)</button>
      <div class="controls-line">
        Mouse: click a card, then click its target · <kbd>1</kbd>–<kbd>9</kbd> play cards ·
        <kbd>Enter</kbd> end turn · <kbd>D</kbd> deck · <kbd>M</kbd> mute
      </div>
    </div>
    <div class="title-art">${lighthouseSvg(330, true)}</div>`;
  screen.appendChild(wrap);
  wrap.querySelector('#btn-start').addEventListener('click', () => {
    sfx.chime();
    newRun((Math.random() * 1e9) >>> 0);
    refreshTopbar();
    showMap();
  });
  wrap.querySelector('#btn-how').addEventListener('click', () => showOverlay('help'));
}

/* ---------------- map ---------------- */

function nodePosition(node) {
  const x = 150 + node.col * 245;
  const y = node.kind === 'boss' ? 38 : 552 - node.floor * 52;
  return { x, y };
}

function showMap() {
  combat = null;
  selectedUid = null;
  refreshTopbar();
  const reachable = reachableNodes(run.map, run.currentNodeId);
  mapFocus = Math.min(mapFocus, Math.max(0, reachable.length - 1));
  screen.innerHTML = '';
  const pad = el('div', 'screen-pad');
  pad.style.padding = '14px 30px 8px';
  const floorLabel = run.currentNodeId
    ? `Floor ${run.floor + 1} cleared — choose the next room`
    : 'The tide-road begins — choose your first room';
  pad.innerHTML = `
    <div style="display:flex;align-items:baseline;gap:18px">
      <h2 class="screen-title">🗺 The Tide-Road</h2>
      <span class="subtitle">${floorLabel}. Every road ends at the Dark Lighthouse.</span>
    </div>`;
  const wrap = el('div', 'map-wrap');
  let lines = '';
  for (const node of run.map.nodes) {
    const from = nodePosition(node);
    for (const nextId of node.next) {
      const toNode = nodeById(run.map, nextId);
      const to = nodePosition(toNode);
      const onPath = node.visited && toNode.visited;
      const open = reachable.includes(toNode) && (node.id === run.currentNodeId || !run.currentNodeId);
      lines += `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}"
        stroke="${onPath ? '#ffb703' : open ? '#ffd166' : 'rgba(142,202,230,0.4)'}"
        stroke-width="${onPath || open ? 4.5 : 2.5}" stroke-dasharray="${onPath ? '0' : '8 7'}" stroke-linecap="round"/>`;
    }
  }
  wrap.innerHTML = `<svg class="map-svg" viewBox="0 0 1220 620" preserveAspectRatio="none">${lines}</svg>`;
  for (const node of run.map.nodes) {
    const pos = nodePosition(node);
    const kind = NODE_KINDS[node.kind];
    const isReachable = reachable.includes(node);
    const nodeEl = el('div',
      `map-node${node.visited ? ' visited' : ''}${node.id === run.currentNodeId ? ' current' : ''}${isReachable ? ' reachable' : ''}${node.kind === 'boss' ? ' boss-node' : ''}`);
    nodeEl.style.left = `${(pos.x / 1220) * 100}%`;
    nodeEl.style.top = `${(pos.y / 620) * 100}%`;
    nodeEl.style.color = node.visited || isReachable ? kind.color : '';
    const label = isReachable || node.kind === 'boss' || node.id === run.currentNodeId
      ? `<span class="node-label">${kind.label}${isReachable ? ` · ${reachable.indexOf(node) + 1}` : ''}</span>` : '';
    nodeEl.innerHTML = `${kind.icon}${label}`;
    nodeEl.title = kind.label;
    if (isReachable) {
      nodeEl.addEventListener('click', () => enterNode(node));
      if (reachable.indexOf(node) === mapFocus) nodeEl.style.outline = '3px solid #fff';
    }
    wrap.appendChild(nodeEl);
  }
  pad.appendChild(wrap);
  const legend = el('div', 'map-legend');
  legend.innerHTML = Object.values(NODE_KINDS)
    .map((k) => `<span><b style="color:${k.color}">${k.icon}</b> ${k.label}</span>`).join('')
    + '<span style="color:#ffd166">Click a glowing room, or ← → + Enter</span>';
  pad.appendChild(legend);
  screen.appendChild(pad);
  run._reachable = reachable;
}

function enterNode(node) {
  sfx.mapStep();
  node.visited = true;
  run.currentNodeId = node.id;
  run.floor = node.floor;
  run.stats.rooms += 1;
  mapFocus = 0;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startBattle(node.kind);
  } else if (node.kind === 'rest') showRest();
  else if (node.kind === 'shop') showShop();
  else if (node.kind === 'treasure') showTreasure();
  else showEvent();
}

/* ---------------- combat ---------------- */

function startBattle(kind) {
  const ids = rollEncounter(run.rng, run.floor, kind);
  const enemies = ids.map((id) => spawnEnemy(run.rng, id, run.floor));
  combat = startCombat(run, enemies, run.rng);
  combat.kind = kind;
  selectedUid = null;
  targetIndex = 0;
  showCombat();
  if (kind === 'boss') toast('♜ The Extinguisher guards the dark lighthouse!', 3200);
  else if (kind === 'elite') toast('☠ An elite foe blocks the causeway!', 2600);
}

function enemyCenters(count) {
  if (count === 1) return [905];
  if (count === 2) return [735, 1035];
  return [625, 875, 1125];
}

function showCombat() {
  refreshTopbar();
  screen.innerHTML = '';
  const field = el('div', 'combat-field');
  const kindLabel = combat.kind === 'boss' ? '♜ THE DARK LIGHTHOUSE'
    : combat.kind === 'elite' ? '☠ ELITE BATTLE' : '⚔ BATTLE';
  field.appendChild(el('div', 'turn-banner',
    `${kindLabel} · Turn ${combat.turn} · Floor ${run.floor + 1}`));

  const keeper = el('div', 'fighter keeper');
  keeper.id = 'fighter-keeper';
  keeper.innerHTML = `
    <div class="art">${keeperSvg(164)}</div>
    <div class="name">🏮 Lantern Keeper</div>
    ${hpLine(run.hp, run.maxHp, run.block, true)}
    <div class="status-row">${statusChips(run)}</div>`;
  field.appendChild(keeper);

  const centers = enemyCenters(combat.enemies.length);
  const selected = combat.hand.find((c) => c.uid === selectedUid);
  combat.enemies.forEach((enemy, i) => {
    const slot = el('div', `fighter enemy-slot${enemy.hp <= 0 ? ' dead' : ''}`);
    slot.id = `fighter-enemy-${i}`;
    slot.style.left = `${centers[i] - 115}px`;
    const targetable = selected && cardDef(selected).target === 'enemy' && enemy.hp > 0;
    if (targetable) slot.classList.add('targetable');
    if (targetable && livingEnemies(combat)[targetIndex] === enemy) slot.style.outline = '3px dashed #ff5964';
    slot.innerHTML = `
      ${intentBanner(enemy)}
      <div class="art">${enemySvg(enemy, enemy.boss ? 196 : 172)}</div>
      <div class="name">${enemy.elite ? '☠ ' : ''}${escapeHtml(enemy.name)}</div>
      ${hpLine(enemy.hp, enemy.maxHp, enemy.block)}
      <div class="status-row">${statusChips(enemy)}</div>`;
    slot.addEventListener('click', () => {
      if (selected && enemy.hp > 0) playSelected(enemy);
    });
    field.appendChild(slot);
  });

  const handZone = el('div', 'hand-zone');
  handZone.innerHTML = `
    <div class="energy-orb"><div><div class="energy-num">${combat.energy}/${combat.maxEnergy + combat.powers.energy}</div>
      <div class="energy-label">⚡ ENERGY</div></div></div>
    <div class="pile draw-pile"><div class="pile-stack"><span class="pile-count">${combat.drawPile.length}</span></div>
      <div class="pile-label">🂠 DRAW DECK</div></div>
    <div class="pile discard-pile"><div class="pile-stack"><span class="pile-count">${combat.discardPile.length}</span></div>
      <div class="pile-label">DISCARD</div></div>`;
  const hand = el('div', 'hand');
  combat.hand.forEach((instance, i) => {
    const cost = cardCost(run, combat, instance);
    const cardEl = cardElement(instance, { cost, keyHint: String(i + 1) });
    const tilt = (i - (combat.hand.length - 1) / 2) * 3.4;
    cardEl.style.transform = `rotate(${tilt}deg) translateY(${Math.abs(tilt) * 2.4}px)`;
    if (!canPlay(run, combat, instance)) cardEl.classList.add('unplayable');
    if (instance.uid === selectedUid) cardEl.classList.add('selected');
    cardEl.addEventListener('click', () => clickCard(instance));
    hand.appendChild(cardEl);
  });
  handZone.appendChild(hand);
  const endBtn = el('button', 'end-turn', 'End Turn ▶<small>Enter — foes act on their intents</small>');
  endBtn.type = 'button';
  endBtn.addEventListener('click', doEndTurn);
  handZone.appendChild(endBtn);
  field.appendChild(handZone);
  screen.appendChild(field);
  if (combat.hand.length === 0 && !combat.over) {
    toast('Hand empty — end the turn to draw again.');
  }
}

function clickCard(instance) {
  if (combat.over) return;
  const def = cardDef(instance);
  if (!canPlay(run, combat, instance)) {
    toast(`Not enough energy for ${def.name} (needs ${cardCost(run, combat, instance)}⚡).`);
    return;
  }
  if (def.target === 'enemy') {
    const living = livingEnemies(combat);
    if (living.length === 1) {
      selectedUid = instance.uid;
      playSelected(living[0]);
    } else if (selectedUid === instance.uid) {
      selectedUid = null;
      showCombat();
    } else {
      selectedUid = instance.uid;
      targetIndex = 0;
      sfx.click();
      toast(`Choose a target for ${def.name} — click a foe, or ← → + Enter.`);
      showCombat();
    }
  } else {
    selectedUid = instance.uid;
    playSelected(null);
  }
}

function playSelected(target) {
  const instance = combat.hand.find((c) => c.uid === selectedUid);
  if (!instance) return;
  const def = cardDef(instance);
  const events = playCard(run, combat, run.rng, instance, target);
  selectedUid = null;
  if (def.kind === 'attack') sfx.attack();
  else if (def.kind === 'power') sfx.power();
  else if (def.ops.some((op) => op.k === 'block')) sfx.block();
  else sfx.cardPlay();
  showCombat();
  presentEvents(events);
  afterCombatAction();
}

function doEndTurn() {
  if (!combat || combat.over) return;
  selectedUid = null;
  run.stats.turns += 1;
  sfx.enemyTurn();
  const events = endTurn(run, combat, run.rng);
  showCombat();
  presentEvents(events);
  afterCombatAction();
}

function presentEvents(events) {
  const centers = enemyCenters(combat.enemies.length);
  let delay = 0;
  for (const event of events) {
    const at = (x, y, text, tone) => setTimeout(() => floatText(x, y, text, tone), delay);
    if (event.type === 'hitEnemy') {
      const i = combat.enemies.indexOf(event.enemy);
      at(centers[i], 300, event.amount > 0 ? `-${event.amount}` : 'Blocked!', event.amount > 0 ? '' : 'info');
      if (event.amount >= 14) sfx.heavyHit();
      flashFighter(`fighter-enemy-${i}`);
    } else if (event.type === 'hitPlayer') {
      at(200, 300, event.amount > 0 ? `-${event.amount}` : 'Blocked!', event.amount > 0 ? '' : 'info');
      if (event.amount > 0) sfx.hurt(); else sfx.block();
      flashFighter('fighter-keeper');
    } else if (event.type === 'block') {
      at(200, 250, `🛡 +${event.amount} Block`, 'good');
    } else if (event.type === 'heal') {
      at(200, 250, `♥ +${event.amount}`, 'good');
    } else if (event.type === 'energy') {
      at(103, 500, `⚡ +${event.amount}`, 'info');
    } else if (event.type === 'enemyDown') {
      const i = combat.enemies.indexOf(event.enemy);
      at(centers[i], 240, '💀 Down!', 'info');
    } else if (event.type === 'smolder') {
      const i = combat.enemies.indexOf(event.enemy);
      at(centers[i], 270, `🔥 -${event.amount}`, 'info');
    } else if (event.type === 'curse') {
      at(200, 230, `☾ ${event.what}`, 'info');
      sfx.splash();
    } else if (event.type === 'phoenix') {
      at(200, 220, '🔥 Phoenix Wick! You survive!', 'good');
      sfx.power();
    } else if (event.type === 'shuffle') {
      toast('Discard pile shuffled into the draw deck.');
    }
    delay += 130;
  }
}

function flashFighter(id) {
  const node = document.getElementById(id);
  if (!node) return;
  node.classList.remove('flash');
  void node.offsetWidth;
  node.classList.add('flash');
}

function afterCombatAction() {
  if (!combat.over) return;
  if (combat.won) {
    run.stats.combatsWon += 1;
    if (run.relics.includes('saltAmulet')) run.hp = Math.min(run.maxHp, run.hp + 6);
    if (combat.kind === 'boss') {
      setTimeout(() => showEnd(true), 900);
      sfx.victory();
    } else {
      setTimeout(() => showReward(combat.kind === 'elite'), 900);
      sfx.victory();
    }
  } else {
    setTimeout(() => showEnd(false), 900);
    sfx.defeat();
  }
}

/* ---------------- reward / rest / shop / event / treasure ---------------- */

function panelScreen(title, subtitle) {
  refreshTopbar();
  screen.innerHTML = '';
  const pad = el('div', 'screen-pad');
  pad.style.justifyContent = 'center';
  const panel = el('div', 'panel');
  panel.innerHTML = `<h2 class="screen-title">${title}</h2><p class="subtitle" style="margin-top:8px">${subtitle}</p>`;
  pad.appendChild(panel);
  screen.appendChild(pad);
  return panel;
}

function showReward(elite) {
  const gold = Math.round(run.rng.int(14, 26) * (elite ? 1.8 : 1) * (run.relics.includes('tidePearl') ? 1.25 : 1));
  run.gold += gold;
  run.stats.goldEarned += gold;
  const choices = rollRewardCards(run.rng, 3, elite);
  const relicId = elite ? rollRelic(run.rng, run.relics) : null;
  if (relicId) run.relics.push(relicId);
  const panel = panelScreen(
    elite ? '☠ Elite felled — spoils of the causeway' : '⚔ Victory — the lantern burns brighter',
    `Draft 1 card into your deck (deck grows to ${run.deck.length + 1}), or skip to keep it lean.`);
  panel.insertAdjacentHTML('beforeend',
    `<div class="gold-line">◉ +${gold} gold${relicId ? ` &nbsp;·&nbsp; ◆ Relic found: ${RELICS[relicId].name} — ${RELICS[relicId].text}` : ''}</div>`);
  const row = el('div', 'choice-row');
  choices.forEach((id, i) => {
    const instance = makeCardInstance(id);
    const cardEl = cardElement(instance, { big: true, choice: true, keyHint: String(i + 1) });
    cardEl.addEventListener('click', () => {
      run.deck.push(instance);
      run.stats.cardsDrafted += 1;
      sfx.chime();
      toast(`🂠 ${CARDS[id].name} added to your deck (${run.deck.length} cards).`);
      showMap();
    });
    row.appendChild(cardEl);
  });
  panel.appendChild(row);
  const skip = el('button', 'ghostbtn', 'Skip — take no card (S)');
  skip.type = 'button';
  skip.addEventListener('click', () => { sfx.click(); showMap(); });
  panel.appendChild(skip);
  pendingChoice = { kind: 'reward', choices, skip: () => showMap() };
  sfx.coin();
}

function showRest() {
  const healAmount = Math.floor(run.maxHp * 0.3) + (run.relics.includes('keeperKey') ? 10 : 0);
  const panel = panelScreen('✿ Rest Lantern',
    'A sheltered islet, a kettle, and time to tend the flame. Choose one:');
  const list = el('div', 'option-list');
  const healBtn = el('button', 'option-btn',
    `♥ Rest and recover <small>Heal ${healAmount} HP (now ${run.hp}/${run.maxHp}).</small>`);
  healBtn.type = 'button';
  healBtn.addEventListener('click', () => {
    run.hp = Math.min(run.maxHp, run.hp + healAmount);
    sfx.chime();
    toast(`♥ Healed to ${run.hp}/${run.maxHp}.`);
    showMap();
  });
  const forgeBtn = el('button', 'option-btn',
    '🔥 Forge a card <small>Upgrade one card in your deck to its stronger “+” printing.</small>');
  forgeBtn.type = 'button';
  forgeBtn.disabled = !run.deck.some((c) => !c.upgraded);
  forgeBtn.addEventListener('click', () => showOverlay('upgrade'));
  list.append(healBtn, forgeBtn);
  panel.appendChild(list);
}

function showShop() {
  const stock = rollRewardCards(run.rng, 3, run.floor >= 6).map((id) => ({
    id,
    price: CARDS[id].rarity === 'rare' ? 150 : CARDS[id].rarity === 'uncommon' ? 95 : 55,
  }));
  const panel = panelScreen('⚖ The Tide Shop',
    `A gull in spectacles sells salvage by lantern-light. You carry ◉ ${run.gold} gold.`);
  const row = el('div', 'choice-row');
  stock.forEach((item) => {
    const instance = makeCardInstance(item.id);
    const cardEl = cardElement(instance, { big: true, choice: true, price: item.price });
    if (run.gold < item.price) cardEl.classList.add('unplayable');
    cardEl.addEventListener('click', () => {
      if (run.gold < item.price) { toast('Not enough gold.'); return; }
      run.gold -= item.price;
      run.deck.push(instance);
      run.stats.cardsDrafted += 1;
      sfx.coin();
      toast(`🂠 Bought ${CARDS[item.id].name}. Deck: ${run.deck.length} cards.`);
      showShopRefresh(panel);
    });
    row.appendChild(cardEl);
  });
  panel.appendChild(row);
  const list = el('div', 'option-list');
  const healBtn = el('button', 'option-btn', '♥ Hot broth — heal 18 HP <small>◉ 40 gold</small>');
  healBtn.type = 'button';
  healBtn.disabled = run.gold < 40 || run.hp >= run.maxHp;
  healBtn.addEventListener('click', () => {
    run.gold -= 40;
    run.hp = Math.min(run.maxHp, run.hp + 18);
    sfx.chime();
    showShopRefresh(panel);
  });
  const removeBtn = el('button', 'option-btn', '✂ Cut a card from your deck <small>◉ 50 gold — a leaner deck draws its best cards sooner.</small>');
  removeBtn.type = 'button';
  removeBtn.disabled = run.gold < 50 || run.deck.length <= 5;
  removeBtn.addEventListener('click', () => showOverlay('remove'));
  const leaveBtn = el('button', 'bigbtn', 'Sail on ▶');
  leaveBtn.type = 'button';
  leaveBtn.addEventListener('click', () => { sfx.mapStep(); showMap(); });
  list.append(healBtn, removeBtn);
  panel.appendChild(list);
  panel.appendChild(el('div', '', '')).appendChild(leaveBtn);
}

function showShopRefresh() {
  showShop();
}

function showTreasure() {
  const relicId = rollRelic(run.rng, run.relics);
  const gold = run.rng.int(30, 55);
  run.gold += gold;
  run.stats.goldEarned += gold;
  if (relicId) run.relics.push(relicId);
  const panel = panelScreen('◆ Treasure Wreck',
    'A mail boat, long drowned, still guarding its cargo.');
  panel.insertAdjacentHTML('beforeend', `
    <div style="margin:20px 0">${relicId ? glyphSvg(RELICS[relicId].glyph, 96) : glyphSvg('drop', 96)}</div>
    <div class="gold-line">◉ +${gold} gold${relicId ? ` &nbsp;·&nbsp; ◆ ${RELICS[relicId].name}` : ''}</div>
    ${relicId ? `<p class="subtitle" style="margin-top:8px">${RELICS[relicId].text}</p>` : ''}`);
  const btn = el('button', 'bigbtn', 'Take it and sail on ▶');
  btn.type = 'button';
  btn.style.marginTop = '24px';
  btn.addEventListener('click', () => { sfx.coin(); showMap(); });
  panel.appendChild(btn);
}

const EVENTS = [
  {
    title: '? The Singing Buoy',
    body: 'A buoy hums a hymn in a key that makes your lantern lean toward it.',
    options: [
      { label: 'Sing back', detail: 'Gain a random relic, but lose 8 HP to the cold water.', act() {
        const id = rollRelic(run.rng, run.relics);
        if (id) run.relics.push(id);
        run.hp = Math.max(1, run.hp - 8);
        return id ? `◆ ${RELICS[id].name} — ${RELICS[id].text}` : 'The hymn fades. Nothing answers.';
      } },
      { label: 'Row on quietly', detail: 'Heal 10 HP in the calm lee of the buoy.', act() {
        run.hp = Math.min(run.maxHp, run.hp + 10);
        return '♥ The calm does you good.';
      } },
    ],
  },
  {
    title: '? A Gambler of Gulls',
    body: '“Double or nothing, keeper?” The gull fans three shells on a barrel lid.',
    options: [
      { label: 'Wager 40 gold', detail: '50%: win 90 gold. Otherwise the gull keeps your 40.', act() {
        if (run.gold < 40) return 'You cannot cover the wager.';
        run.gold -= 40;
        if (run.rng.chance(0.5)) { run.gold += 90; run.stats.goldEarned += 90; return '◉ The pearl was under your shell! +90 gold.'; }
        return 'The gull bows, richer. −40 gold.';
      } },
      { label: 'Decline politely', detail: 'The gull shrugs and sells you a secret instead: upgrade a random card.', act() {
        const plain = run.deck.filter((c) => !c.upgraded);
        if (!plain.length) return 'Your deck is already all forged.';
        const card = run.rng.pick(plain);
        card.upgraded = true;
        return `🔥 ${CARDS[card.id].name} upgraded to ${CARDS[card.id].name}+.`;
      } },
    ],
  },
  {
    title: '? The Drowned Post Office',
    body: 'Undelivered letters float in a flooded hall, each addressed to someone braver.',
    options: [
      { label: 'Read the brave letters', detail: 'Add a random rare card to your deck.', act() {
        const rares = Object.keys(CARDS).filter((id) => CARDS[id].rarity === 'rare');
        const id = run.rng.pick(rares);
        run.deck.push(makeCardInstance(id));
        run.stats.cardsDrafted += 1;
        return `🂠 ${CARDS[id].name} joins your deck.`;
      } },
      { label: 'Burn them for warmth', detail: 'Heal 16 HP and gain 30 gold from the stamp tin.', act() {
        run.hp = Math.min(run.maxHp, run.hp + 16);
        run.gold += 30;
        run.stats.goldEarned += 30;
        return '♥ Warm, fed, and 30 gold richer.';
      } },
    ],
  },
];

function showEvent() {
  const event = run.rng.pick(EVENTS);
  const panel = panelScreen(event.title, event.body);
  const list = el('div', 'option-list');
  for (const option of event.options) {
    const btn = el('button', 'option-btn', `${escapeHtml(option.label)}<small>${escapeHtml(option.detail)}</small>`);
    btn.type = 'button';
    btn.addEventListener('click', () => {
      const result = option.act();
      sfx.chime();
      panel.innerHTML = `<h2 class="screen-title">${event.title}</h2>
        <p class="subtitle" style="margin:18px 0 26px">${escapeHtml(result)}</p>`;
      const btn2 = el('button', 'bigbtn', 'Sail on ▶');
      btn2.type = 'button';
      btn2.addEventListener('click', showMap);
      panel.appendChild(btn2);
      refreshTopbar();
    });
    list.appendChild(btn);
  }
  panel.appendChild(list);
}

/* ---------------- run end ---------------- */

function showEnd(won) {
  run.over = true;
  run.won = won;
  combat = null;
  refreshTopbar();
  screen.innerHTML = '';
  const wrap = el('div', 'end-layout');
  const deckNames = run.deck.length;
  wrap.innerHTML = `
    <div style="text-align:center">${lighthouseSvg(320, won)}</div>
    <div>
      <h1 class="game-title" style="font-size:58px">${won ? 'The light<br>burns again!' : 'The last flame<br>goes out…'}</h1>
      <p class="subtitle" style="margin-top:12px">${won
        ? 'The Extinguisher dissolves into harbour mist. Ships turn for home by your light, keeper.'
        : 'The tide closes over the causeway. Somewhere, another keeper trims a wick and starts again.'}</p>
      <div class="stat-grid">
        <div class="stat-cell"><div class="v">${run.stats.rooms}</div><div class="k">Rooms crossed</div></div>
        <div class="stat-cell"><div class="v">${run.stats.combatsWon}</div><div class="k">Battles won</div></div>
        <div class="stat-cell"><div class="v">${deckNames}</div><div class="k">Cards in deck</div></div>
        <div class="stat-cell"><div class="v">${run.relics.length}</div><div class="k">Relics gathered</div></div>
        <div class="stat-cell"><div class="v">◉ ${run.gold}</div><div class="k">Gold carried</div></div>
        <div class="stat-cell"><div class="v">${run.stats.turns}</div><div class="k">Turns taken</div></div>
      </div>
      <button class="bigbtn" id="btn-again" type="button">🏮 New run — a different tide</button>
      <div class="controls-line">Every run reshuffles the map, the draft, and the foes. Press <kbd>R</kbd> to restart.</div>
    </div>`;
  screen.appendChild(wrap);
  wrap.querySelector('#btn-again').addEventListener('click', restartRun);
}

function restartRun() {
  sfx.chime();
  newRun((Math.random() * 1e9) >>> 0);
  refreshTopbar();
  showMap();
}

/* ---------------- overlays: deck / help / forge / cut ---------------- */

function showOverlay(mode) {
  overlayMode = mode;
  overlay.hidden = false;
  overlay.innerHTML = '';
  const box = el('div', 'overlay-box');
  if (mode === 'help') {
    box.innerHTML = `
      <h2 class="screen-title">🏮 How to play Tidebound Lanterns</h2>
      <div class="help-cols">
        <div><b>Goal.</b> Cross 10 floors of flooded rooms and defeat <b>The Extinguisher</b> at the Dark Lighthouse. If your HP reaches 0, the run ends.</div>
        <div><b>The map.</b> Glowing rooms are reachable. ⚔ battle · ☠ elite (relic) · ✿ rest · ◆ treasure · ⚖ shop · ? strange tide · ♜ boss.</div>
        <div><b>Combat.</b> Each turn: draw 5 cards, gain ⚡ 3 energy. Click a card (or press <kbd>1</kbd>–<kbd>9</kbd>); attack cards then ask for a target — click a foe.</div>
        <div><b>Intents.</b> The banner over each foe is exactly what it will do when you end your turn (<kbd>Enter</kbd>). Block the big hits, race the small ones.</div>
        <div><b>Statuses.</b> 💧 Soaked: +50% damage taken. ☾ Dimmed: −25% damage dealt. 🔥 Smolder: burns each turn. ✦ Bright: +damage per hit. 🛡 Block absorbs damage, then fades.</div>
        <div><b>Deckbuilding.</b> Win battles to draft 1 of 3 cards. Rest lanterns heal or forge a card to its “+” printing. Shops sell cards, broth, and card removal.</div>
        <div><b>Keys.</b> <kbd>1</kbd>–<kbd>9</kbd> cards · <kbd>←</kbd><kbd>→</kbd> target/room · <kbd>Enter</kbd> confirm/end turn · <kbd>D</kbd> deck · <kbd>H</kbd> help · <kbd>M</kbd> mute · <kbd>Esc</kbd> close.</div>
        <div><b>Relics</b> bend the rules for the whole run — elites and treasure wrecks hold them. Hover the top-bar charms to read them.</div>
      </div>`;
  } else {
    const title = mode === 'deck' ? `🂠 Your deck — ${run.deck.length} cards`
      : mode === 'upgrade' ? '🔥 Forge which card?'
        : '✂ Cut which card? (◉ 50 gold)';
    box.innerHTML = `<h2 class="screen-title">${title}</h2>
      <p class="subtitle">${mode === 'deck'
        ? 'Your draw deck, discard pile, and hand all come from these cards.'
        : 'Click a card to choose it. Esc to go back.'}</p>`;
    const grid = el('div', 'deck-grid');
    const sorted = run.deck.slice().sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
    for (const instance of sorted) {
      const cardEl = cardElement(instance);
      if (mode === 'upgrade' && !instance.upgraded) {
        cardEl.style.cursor = 'pointer';
        cardEl.addEventListener('click', () => {
          instance.upgraded = true;
          hideOverlay();
          sfx.power();
          toast(`🔥 Forged ${CARDS[instance.id].name}+!`);
          showMap();
        });
      } else if (mode === 'upgrade') {
        cardEl.classList.add('unplayable');
      }
      if (mode === 'remove') {
        cardEl.style.cursor = 'pointer';
        cardEl.addEventListener('click', () => {
          if (run.gold < 50) { toast('Not enough gold.'); return; }
          run.gold -= 50;
          run.deck = run.deck.filter((c) => c.uid !== instance.uid);
          hideOverlay();
          sfx.splash();
          toast(`✂ ${CARDS[instance.id].name} cut. Deck: ${run.deck.length} cards.`);
          showShop();
        });
      }
      grid.appendChild(cardEl);
    }
    box.appendChild(grid);
  }
  const close = el('button', 'bigbtn', 'Close (Esc)');
  close.type = 'button';
  close.style.marginTop = '22px';
  close.addEventListener('click', hideOverlay);
  box.appendChild(close);
  overlay.appendChild(box);
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) hideOverlay();
  });
}

function hideOverlay() {
  overlay.hidden = true;
  overlayMode = null;
}

/* ---------------- keyboard ---------------- */

document.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'Escape') {
    if (overlayMode) hideOverlay();
    else if (selectedUid) { selectedUid = null; showCombat(); }
    return;
  }
  if (overlayMode) return;
  if (key === 'm' || key === 'M') { toggleMute(); return; }
  if (key === 'h' || key === 'H') { showOverlay('help'); return; }
  if ((key === 'd' || key === 'D') && run) { showOverlay('deck'); return; }

  if (!run || run.over) {
    if (key === 'Enter' || key === 'r' || key === 'R') {
      if (run && run.over) restartRun();
      else if (!run) { newRun((Math.random() * 1e9) >>> 0); refreshTopbar(); showMap(); }
    }
    return;
  }

  if (combat && !combat.over) {
    if (/^[1-9]$/.test(key)) {
      const instance = combat.hand[Number(key) - 1];
      if (instance) clickCard(instance);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (selectedUid) {
        const living = livingEnemies(combat);
        playSelected(living[Math.min(targetIndex, living.length - 1)]);
      } else doEndTurn();
    } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const living = livingEnemies(combat);
      targetIndex = (targetIndex + (key === 'ArrowRight' ? 1 : -1) + living.length) % living.length;
      showCombat();
    }
    return;
  }

  if (pendingChoice && pendingChoice.kind === 'reward') {
    if (/^[1-3]$/.test(key)) {
      const id = pendingChoice.choices[Number(key) - 1];
      if (id) {
        run.deck.push(makeCardInstance(id));
        run.stats.cardsDrafted += 1;
        pendingChoice = null;
        sfx.chime();
        showMap();
      }
    } else if (key === 's' || key === 'S') {
      pendingChoice = null;
      showMap();
    }
    return;
  }

  if (run._reachable && run._reachable.length && !combat) {
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      mapFocus = (mapFocus + (key === 'ArrowRight' ? 1 : -1) + run._reachable.length) % run._reachable.length;
      showMap();
    } else if (key === 'Enter') {
      enterNode(run._reachable[mapFocus]);
    } else if (/^[1-9]$/.test(key)) {
      const node = run._reachable[Number(key) - 1];
      if (node) enterNode(node);
    }
  }
});

/* ---------------- showcase states for screenshots ---------------- */

function showcaseRun() {
  newRun(seedFromText('tidebound-showcase'));
  run.hp = 54;
  run.gold = 137;
  run.floor = 5;
  run.relics = ['stormLantern', 'ironKeel', 'emberHeart'];
  run.deck = [
    ...STARTER_DECK.map((id) => makeCardInstance(id)),
    makeCardInstance('doubleSpark'),
    makeCardInstance('harborWall'),
    makeCardInstance('beaconHeart'),
    makeCardInstance('lighthouseBeam'),
    makeCardInstance('oilSlick'),
    makeCardInstance('tideLash', true),
  ];
  run.stats = { combatsWon: 5, cardsDrafted: 6, goldEarned: 210, turns: 19, rooms: 6 };
  return run;
}

function setupShot(name) {
  showcaseRun();
  if (name === 'map') {
    // Walk a plausible path so visited rooms and the road ahead both show.
    let node = run.map.floors[0][1] || run.map.floors[0][0];
    for (let i = 0; i < 6 && node; i++) {
      node.visited = true;
      run.currentNodeId = node.id;
      run.floor = node.floor;
      const next = reachableNodes(run.map, node.id);
      node = next[Math.floor(next.length / 2)];
    }
    refreshTopbar();
    showMap();
    return;
  }
  if (name === 'reward') {
    run.floor = 6;
    refreshTopbar();
    showReward(true);
    return;
  }
  if (name === 'boss') {
    run.floor = 10;
    run.hp = 41;
    run.gold = 88;
    run.relics = ['stormLantern', 'ironKeel', 'emberHeart', 'saltAmulet', 'fogBell'];
    run.deck.push(makeCardInstance('eternalFlame'), makeCardInstance('keepersOath'), makeCardInstance('drownTheDark'));
    const boss = spawnEnemy(run.rng, 'theExtinguisher', 10);
    boss.hp = 96;
    combat = startCombat(run, [boss], run.rng);
    combat.kind = 'boss';
    combat.turn = 4;
    combat.energy = 3;
    run.block = 12;
    run.bright = 3;
    boss.intent = { kind: 'attack', n: 30 };
    boss.soaked = 2;
    boss.smolder = 3;
    combat.hand = [
      makeCardInstance('lighthouseBeam'),
      makeCardInstance('drownTheDark', true),
      makeCardInstance('harborWall'),
      makeCardInstance('kindle'),
      makeCardInstance('emberJab', true),
      makeCardInstance('steadyFlame'),
    ];
    combat.drawPile = run.deck.slice(0, 8);
    combat.discardPile = run.deck.slice(8, 13);
    showCombat();
    return;
  }
  // cover: a rich mid-run battle — hand, energy, intents, piles all on show.
  const enemies = [spawnEnemy(run.rng, 'reefWarden', 5), spawnEnemy(run.rng, 'brineWitch', 5)];
  enemies[0].hp = 38;
  enemies[1].hp = 27;
  enemies[1].soaked = 2;
  enemies[1].smolder = 3;
  combat = startCombat(run, enemies, run.rng);
  combat.kind = 'battle';
  combat.turn = 3;
  combat.energy = 3;
  run.block = 9;
  run.bright = 2;
  enemies[0].intent = { kind: 'attack', n: 13 };
  enemies[1].intent = { kind: 'multi', n: 4, hits: 3 };
  combat.hand = [
    makeCardInstance('lighthouseBeam'),
    makeCardInstance('doubleSpark'),
    makeCardInstance('harborWall'),
    makeCardInstance('tideLash', true),
    makeCardInstance('kindle'),
    makeCardInstance('emberJab'),
  ];
  combat.drawPile = run.deck.slice(0, 7);
  combat.discardPile = run.deck.slice(7, 11);
  showCombat();
}

/* ---------------- boot ---------------- */

buildBackdrop();
fitStage();
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  setupShot(shot);
} else {
  newRun(seedFromText('tidebound-title'));
  refreshTopbar();
  showTitle();
  run = null;
  document.getElementById('topbar').innerHTML =
    '<span class="brand">🏮 Tidebound Lanterns</span><span class="stat">a roguelike deckbuilder</span><span class="spacer"></span>'
    + '<button class="topbtn" id="btn-help2" type="button">Help (H)</button>';
  document.getElementById('btn-help2').addEventListener('click', () => showOverlay('help'));
}
