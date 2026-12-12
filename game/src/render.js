// render.js — turns game state into DOM: the top bar with run state, card faces,
// fighters with intent banners and health bars, floating damage numbers, toasts.
// main.js owns the state machine; this file only draws what it is handed.

import { cardDef, CARD_KINDS, RELICS } from './cards.js';
import { glyphSvg } from './art.js';
import { intentText } from './enemies.js';

export function el(tag, className, html) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html !== undefined) node.innerHTML = html;
  return node;
}

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

const RARITY_GEMS = { starter: '', common: '◆', uncommon: '◆◆', rare: '★' };
const RARITY_COLORS = { common: '#8ecae6', uncommon: '#57cc99', rare: '#ffd166' };

export function cardElement(instance, options = {}) {
  const def = cardDef(instance);
  const card = el('div', `card ${def.kind}${options.big ? ' big' : ''}${options.choice ? ' choice' : ''}`);
  const cost = options.cost !== undefined ? options.cost : def.cost;
  const gem = RARITY_GEMS[def.rarity] || '';
  card.innerHTML = `
    <div class="cost">${cost}</div>
    ${gem ? `<div class="rarity-gem" style="color:${RARITY_COLORS[def.rarity]}">${gem}</div>` : ''}
    <div class="card-name">${escapeHtml(def.name)}</div>
    <div class="card-art">${glyphSvg(def.glyph, options.big ? 84 : 62)}</div>
    <div class="card-kind" style="color:${CARD_KINDS[def.kind].hue}">${CARD_KINDS[def.kind].label}${def.exhaust ? ' · Exhaust' : ''}</div>
    <div class="card-text">${escapeHtml(def.text)}</div>
    ${options.keyHint ? `<div class="key-hint">${options.keyHint}</div>` : ''}
    ${options.price !== undefined ? `<div class="price-tag">◉ ${options.price} gold</div>` : ''}`;
  card.dataset.uid = instance.uid;
  return card;
}

export function statusChips(fighter) {
  const chips = [];
  if (fighter.soaked > 0) chips.push(`<span class="status-chip soaked">💧 Soaked ${fighter.soaked}</span>`);
  if (fighter.dimmed > 0) chips.push(`<span class="status-chip dimmed">☾ Dimmed ${fighter.dimmed}</span>`);
  if (fighter.smolder > 0) chips.push(`<span class="status-chip smolder">🔥 Smolder ${fighter.smolder}</span>`);
  if (fighter.bright > 0) chips.push(`<span class="status-chip bright">✦ Bright ${fighter.bright}</span>`);
  return chips.join('');
}

export function hpLine(hp, maxHp, block, keeper = false) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hp-line">
    ${block > 0 ? `<span class="block-chip">🛡 ${block}</span>` : ''}
    <div class="hp-track"><div class="hp-fill${keeper ? ' keeper-fill' : ''}" style="width:${pct}%"></div>
    <div class="hp-num">♥ ${Math.max(0, hp)} / ${maxHp}</div></div>
  </div>`;
}

export function intentBanner(enemy) {
  if (enemy.hp <= 0) return '';
  const kind = enemy.intent ? enemy.intent.kind : '';
  const tone = kind === 'attack' || kind === 'multi' ? '' : kind === 'curse' || kind === 'charge' ? 'dark' : 'calm';
  const label = kind === 'charge' ? '⚠ ' : '';
  return `<div><span class="intent ${tone}">${label}${escapeHtml(intentText(enemy))}</span></div>`;
}

export function renderTopbar(run, handlers) {
  const bar = document.getElementById('topbar');
  const pct = Math.max(0, Math.min(100, (run.hp / run.maxHp) * 100));
  const relics = run.relics.map((id) => {
    const relic = RELICS[id];
    return `<span class="relic-chip" title="${escapeHtml(relic.name)} — ${escapeHtml(relic.text)}">${glyphSvg(relic.glyph, 24)}</span>`;
  }).join('');
  bar.innerHTML = `
    <span class="brand">🏮 Tidebound Lanterns</span>
    <span class="stat">♥ <span class="hpbar"><span class="hpfill" style="display:block;width:${pct}%"></span></span> ${Math.max(0, run.hp)}/${run.maxHp}</span>
    <span class="stat" style="color:#ffd166">◉ ${run.gold} gold</span>
    <span class="stat">🂠 Deck ${run.deck.length}</span>
    <span class="stat">Floor ${Math.min(run.floor + 1, 11)} / 11</span>
    <span class="relic-row">${relics}</span>
    <span class="spacer"></span>
    <button class="topbtn" id="btn-deck" type="button">Deck (D)</button>
    <button class="topbtn" id="btn-help" type="button">Help (H)</button>
    <button class="topbtn" id="btn-mute" type="button">${handlers.muted ? '🔇 Sound off' : '🔊 Sound on'}</button>`;
  bar.querySelector('#btn-deck').addEventListener('click', handlers.onDeck);
  bar.querySelector('#btn-help').addEventListener('click', handlers.onHelp);
  bar.querySelector('#btn-mute').addEventListener('click', handlers.onMute);
}

export function floatText(x, y, text, tone = '') {
  const layer = document.getElementById('floaters');
  const node = el('div', `floater ${tone}`, escapeHtml(text));
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  layer.appendChild(node);
  setTimeout(() => node.remove(), 1100);
}

let toastTimer = null;
export function toast(message, ms = 2400) {
  const node = document.getElementById('toast');
  node.textContent = message;
  node.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { node.hidden = true; }, ms);
}

export function buildBackdrop() {
  const backdrop = document.getElementById('backdrop');
  let stars = '';
  let seed = 1234567;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 130; i++) {
    const x = Math.floor(rand() * 1280);
    const y = Math.floor(rand() * 430);
    const r = (rand() * 1.7 + 0.6).toFixed(1);
    const o = (rand() * 0.65 + 0.25).toFixed(2);
    stars += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff8dd" opacity="${o}"/>`;
  }
  backdrop.innerHTML = `
    <svg class="stars" viewBox="0 0 1280 720" preserveAspectRatio="none">${stars}</svg>
    <div class="moon"></div><div class="sea"></div><div class="mist"></div>`;
}
