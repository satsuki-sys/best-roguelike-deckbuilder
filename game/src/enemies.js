// enemies.js — the drowned things that guard the tide-road.
// Each foe is a name, a silhouette glyph, a health range, and a pattern of intents.
// An intent is what the enemy will do on its turn, shown above its head before it
// acts, so the player plans around it: strike, strike twice, guard, grow, curse,
// or charge a heavy blow. Patterns cycle with a little seeded variation.

export const INTENT_LABELS = {
  attack: (i) => `⚔ Attack ${i.n}`,
  multi: (i) => `⚔ Attack ${i.n}×${i.hits}`,
  guard: (i) => `🛡 Guard ${i.n}`,
  grow: (i) => `▲ Grow +${i.n}`,
  curse: (i) => `☾ ${i.what}`,
  charge: () => '◉ Charging…',
  summon: () => '✦ Calling aid',
};

export const ENEMIES = {
  gutterCrab: {
    name: 'Gutter Crab', glyph: 'crab', hp: [24, 30], hue: '#c75146',
    pattern: [
      { kind: 'attack', n: 7 },
      { kind: 'guard', n: 8 },
      { kind: 'attack', n: 9 },
    ],
  },
  siltEel: {
    name: 'Silt Eel', glyph: 'eel', hp: [20, 26], hue: '#5da271',
    pattern: [
      { kind: 'multi', n: 3, hits: 2 },
      { kind: 'attack', n: 8 },
      { kind: 'multi', n: 4, hits: 2 },
    ],
  },
  drownedBell: {
    name: 'Drowned Bell', glyph: 'bell', hp: [34, 42], hue: '#7d8597',
    pattern: [
      { kind: 'curse', what: 'Dimmed 1', status: 'dimmed', n: 1 },
      { kind: 'attack', n: 11 },
      { kind: 'guard', n: 10 },
      { kind: 'attack', n: 13 },
    ],
  },
  lanternMoth: {
    name: 'Lantern Moth', glyph: 'moth', hp: [18, 24], hue: '#e0a458',
    pattern: [
      { kind: 'grow', n: 2 },
      { kind: 'attack', n: 6 },
      { kind: 'attack', n: 8 },
    ],
  },
  reefWarden: {
    name: 'Reef Warden', glyph: 'warden', hp: [44, 54], hue: '#4a6fa5',
    pattern: [
      { kind: 'attack', n: 10 },
      { kind: 'guard', n: 14 },
      { kind: 'charge' },
      { kind: 'attack', n: 20 },
    ],
  },
  brineWitch: {
    name: 'Brine Witch', glyph: 'witch', hp: [30, 38], hue: '#8e5ea2',
    pattern: [
      { kind: 'curse', what: 'Soaked 2', status: 'soaked', n: 2 },
      { kind: 'attack', n: 9 },
      { kind: 'multi', n: 4, hits: 3 },
    ],
  },
  hullGolem: {
    name: 'Hull Golem', glyph: 'golem', hp: [58, 70], hue: '#6b705c', elite: true,
    pattern: [
      { kind: 'attack', n: 13 },
      { kind: 'guard', n: 16 },
      { kind: 'multi', n: 6, hits: 2 },
      { kind: 'charge' },
      { kind: 'attack', n: 24 },
    ],
  },
  stormHerald: {
    name: 'Storm Herald', glyph: 'herald', hp: [46, 56], hue: '#4361ee', elite: true,
    pattern: [
      { kind: 'grow', n: 3 },
      { kind: 'multi', n: 5, hits: 3 },
      { kind: 'curse', what: 'Dimmed 2', status: 'dimmed', n: 2 },
      { kind: 'attack', n: 16 },
    ],
  },
  theExtinguisher: {
    name: 'The Extinguisher', glyph: 'boss', hp: [150, 150], hue: '#22223b', boss: true,
    pattern: [
      { kind: 'attack', n: 14 },
      { kind: 'curse', what: 'Soaked 2 · Dimmed 1', status: 'soaked', n: 2, also: ['dimmed', 1] },
      { kind: 'multi', n: 6, hits: 3 },
      { kind: 'guard', n: 20 },
      { kind: 'charge' },
      { kind: 'attack', n: 30 },
      { kind: 'grow', n: 2 },
    ],
  },
};

const EARLY_PACKS = [
  ['gutterCrab'],
  ['siltEel', 'lanternMoth'],
  ['gutterCrab', 'siltEel'],
  ['drownedBell'],
  ['lanternMoth', 'lanternMoth'],
];
const LATE_PACKS = [
  ['reefWarden'],
  ['brineWitch', 'gutterCrab'],
  ['drownedBell', 'siltEel'],
  ['reefWarden', 'lanternMoth'],
  ['brineWitch', 'brineWitch'],
  ['gutterCrab', 'gutterCrab', 'siltEel'],
];
const ELITE_PACKS = [['hullGolem'], ['stormHerald'], ['hullGolem', 'lanternMoth']];

export function rollEncounter(rng, floor, kind) {
  if (kind === 'boss') return ['theExtinguisher'];
  if (kind === 'elite') return rng.pick(ELITE_PACKS).slice();
  const pack = floor <= 4 ? rng.pick(EARLY_PACKS) : rng.pick(LATE_PACKS);
  return pack.slice();
}

export function spawnEnemy(rng, enemyId, floor) {
  const def = ENEMIES[enemyId];
  const scale = def.boss ? 0 : Math.max(0, floor - 3);
  const hp = rng.int(def.hp[0], def.hp[1]) + scale * 2;
  return {
    id: enemyId,
    name: def.name,
    glyph: def.glyph,
    hue: def.hue,
    elite: !!def.elite,
    boss: !!def.boss,
    hp,
    maxHp: hp,
    block: 0,
    bright: 0,
    soaked: 0,
    dimmed: 0,
    smolder: 0,
    pattern: def.pattern,
    step: rng.int(0, def.pattern.length - 1),
    intent: null,
    flash: 0,
  };
}

export function nextIntent(enemy, rng) {
  const base = enemy.pattern[enemy.step % enemy.pattern.length];
  enemy.step += 1;
  const intent = { ...base };
  if (intent.kind === 'attack' || intent.kind === 'multi') {
    intent.n = Math.max(1, intent.n + rng.int(-1, 1));
  }
  enemy.intent = intent;
  return intent;
}

export function intentText(enemy) {
  if (!enemy.intent) return '';
  const label = INTENT_LABELS[enemy.intent.kind];
  let text = label ? label(enemy.intent) : enemy.intent.kind;
  if ((enemy.intent.kind === 'attack' || enemy.intent.kind === 'multi') && enemy.bright > 0) {
    text += ` (+${enemy.bright})`;
  }
  return text;
}
