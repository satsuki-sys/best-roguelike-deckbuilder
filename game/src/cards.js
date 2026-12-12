// cards.js — the lantern-keeper's card pool.
// Every card is data: a cost, a kind, a target, and a list of small operations
// combat.js interprets (damage, block, draw, statuses...). The "+" form is the
// upgraded printing a rest site can forge. Statuses have this game's own names:
// Soaked (takes +50% damage), Dimmed (deals 25% less), Smolder (burns each turn),
// Bright (each hit lands harder).

export const CARD_KINDS = {
  attack: { label: 'Attack', hue: '#e4572e' },
  skill: { label: 'Skill', hue: '#2e86ab' },
  power: { label: 'Power', hue: '#8e5ea2' },
};

export const CARDS = {
  emberJab: {
    name: 'Ember Jab', cost: 1, kind: 'attack', rarity: 'starter', target: 'enemy', glyph: 'flame',
    text: 'Deal 6 damage.', ops: [{ k: 'dmg', n: 6 }],
    plus: { text: 'Deal 9 damage.', ops: [{ k: 'dmg', n: 9 }] },
  },
  glassShield: {
    name: 'Glass Shield', cost: 1, kind: 'skill', rarity: 'starter', target: 'self', glyph: 'shield',
    text: 'Gain 5 Block.', ops: [{ k: 'block', n: 5 }],
    plus: { text: 'Gain 8 Block.', ops: [{ k: 'block', n: 8 }] },
  },
  tideLash: {
    name: 'Tide Lash', cost: 1, kind: 'attack', rarity: 'starter', target: 'enemy', glyph: 'wave',
    text: 'Deal 4 damage. Apply 2 Soaked.', ops: [{ k: 'dmg', n: 4 }, { k: 'soaked', n: 2 }],
    plus: { text: 'Deal 6 damage. Apply 3 Soaked.', ops: [{ k: 'dmg', n: 6 }, { k: 'soaked', n: 3 }] },
  },
  brighten: {
    name: 'Brighten', cost: 0, kind: 'skill', rarity: 'starter', target: 'self', glyph: 'spark',
    text: 'Draw 2 cards. Exhaust.', ops: [{ k: 'draw', n: 2 }], exhaust: true,
    plus: { text: 'Draw 3 cards. Exhaust.', ops: [{ k: 'draw', n: 3 }] },
  },

  // --- common rewards ---
  doubleSpark: {
    name: 'Double Spark', cost: 1, kind: 'attack', rarity: 'common', target: 'enemy', glyph: 'spark',
    text: 'Deal 4 damage twice.', ops: [{ k: 'dmg', n: 4, hits: 2 }],
    plus: { text: 'Deal 5 damage twice.', ops: [{ k: 'dmg', n: 5, hits: 2 }] },
  },
  harborWall: {
    name: 'Harbor Wall', cost: 2, kind: 'skill', rarity: 'common', target: 'self', glyph: 'shield',
    text: 'Gain 12 Block.', ops: [{ k: 'block', n: 12 }],
    plus: { text: 'Gain 16 Block.', ops: [{ k: 'block', n: 16 }] },
  },
  saltCut: {
    name: 'Salt Cut', cost: 1, kind: 'attack', rarity: 'common', target: 'enemy', glyph: 'blade',
    text: 'Deal 7 damage. Apply 1 Dimmed.', ops: [{ k: 'dmg', n: 7 }, { k: 'dimmed', n: 1 }],
    plus: { text: 'Deal 10 damage. Apply 2 Dimmed.', ops: [{ k: 'dmg', n: 10 }, { k: 'dimmed', n: 2 }] },
  },
  kindle: {
    name: 'Kindle', cost: 0, kind: 'skill', rarity: 'common', target: 'self', glyph: 'flame',
    text: 'Gain 1 Energy. Exhaust.', ops: [{ k: 'energy', n: 1 }], exhaust: true,
    plus: { text: 'Gain 2 Energy. Exhaust.', ops: [{ k: 'energy', n: 2 }] },
  },
  fogVeil: {
    name: 'Fog Veil', cost: 1, kind: 'skill', rarity: 'common', target: 'all', glyph: 'fog',
    text: 'Apply 1 Dimmed to ALL enemies. Gain 4 Block.', ops: [{ k: 'dimmed', n: 1 }, { k: 'block', n: 4 }],
    plus: { text: 'Apply 2 Dimmed to ALL enemies. Gain 6 Block.', ops: [{ k: 'dimmed', n: 2 }, { k: 'block', n: 6 }] },
  },
  lanternSwing: {
    name: 'Lantern Swing', cost: 1, kind: 'attack', rarity: 'common', target: 'all', glyph: 'lantern',
    text: 'Deal 5 damage to ALL enemies.', ops: [{ k: 'dmg', n: 5 }],
    plus: { text: 'Deal 8 damage to ALL enemies.', ops: [{ k: 'dmg', n: 8 }] },
  },
  steadyFlame: {
    name: 'Steady Flame', cost: 1, kind: 'skill', rarity: 'common', target: 'self', glyph: 'lantern',
    text: 'Gain 6 Block. Draw 1 card.', ops: [{ k: 'block', n: 6 }, { k: 'draw', n: 1 }],
    plus: { text: 'Gain 9 Block. Draw 1 card.', ops: [{ k: 'block', n: 9 }, { k: 'draw', n: 1 }] },
  },
  riptide: {
    name: 'Riptide', cost: 2, kind: 'attack', rarity: 'common', target: 'enemy', glyph: 'wave',
    text: 'Deal 12 damage. Draw 1 card.', ops: [{ k: 'dmg', n: 12 }, { k: 'draw', n: 1 }],
    plus: { text: 'Deal 16 damage. Draw 1 card.', ops: [{ k: 'dmg', n: 16 }, { k: 'draw', n: 1 }] },
  },

  // --- uncommon rewards ---
  oilSlick: {
    name: 'Oil Slick', cost: 1, kind: 'skill', rarity: 'uncommon', target: 'enemy', glyph: 'drop',
    text: 'Apply 4 Smolder.', ops: [{ k: 'smolder', n: 4 }],
    plus: { text: 'Apply 6 Smolder.', ops: [{ k: 'smolder', n: 6 }] },
  },
  mirrorGlass: {
    name: 'Mirror Glass', cost: 1, kind: 'skill', rarity: 'uncommon', target: 'self', glyph: 'shield',
    text: 'Gain 7 Block. Next turn, gain 1 Energy.', ops: [{ k: 'block', n: 7 }, { k: 'energyNext', n: 1 }],
    plus: { text: 'Gain 10 Block. Next turn, gain 1 Energy.', ops: [{ k: 'block', n: 10 }, { k: 'energyNext', n: 1 }] },
  },
  beaconHeart: {
    name: 'Beacon Heart', cost: 1, kind: 'power', rarity: 'uncommon', target: 'self', glyph: 'lantern',
    text: 'Gain 2 Bright. (Your hits deal +2.)', ops: [{ k: 'bright', n: 2 }],
    plus: { text: 'Gain 3 Bright. (Your hits deal +3.)', ops: [{ k: 'bright', n: 3 }] },
  },
  stormChart: {
    name: 'Storm Chart', cost: 1, kind: 'skill', rarity: 'uncommon', target: 'self', glyph: 'chart',
    text: 'Draw 3 cards. Discard 1 at random.', ops: [{ k: 'draw', n: 3 }, { k: 'discardRandom', n: 1 }],
    plus: { cost: 0, text: 'Draw 3 cards. Discard 1 at random.' },
  },
  anchorDrop: {
    name: 'Anchor Drop', cost: 2, kind: 'attack', rarity: 'uncommon', target: 'enemy', glyph: 'anchor',
    text: 'Deal 16 damage. Apply 2 Dimmed.', ops: [{ k: 'dmg', n: 16 }, { k: 'dimmed', n: 2 }],
    plus: { text: 'Deal 21 damage. Apply 3 Dimmed.', ops: [{ k: 'dmg', n: 21 }, { k: 'dimmed', n: 3 }] },
  },
  secondWick: {
    name: 'Second Wick', cost: 1, kind: 'power', rarity: 'uncommon', target: 'self', glyph: 'flame',
    text: 'At the start of your turn, draw 1 extra card.', ops: [{ k: 'powerDraw', n: 1 }],
    plus: { cost: 0, text: 'At the start of your turn, draw 1 extra card.' },
  },
  breakwater: {
    name: 'Breakwater', cost: 2, kind: 'skill', rarity: 'uncommon', target: 'self', glyph: 'wave',
    text: 'Gain 9 Block. Apply 2 Soaked to ALL enemies.', ops: [{ k: 'block', n: 9 }, { k: 'soakedAll', n: 2 }],
    plus: { text: 'Gain 13 Block. Apply 2 Soaked to ALL enemies.', ops: [{ k: 'block', n: 13 }, { k: 'soakedAll', n: 2 }] },
  },
  flareShot: {
    name: 'Flare Shot', cost: 0, kind: 'attack', rarity: 'uncommon', target: 'enemy', glyph: 'spark',
    text: 'Deal 5 damage. Exhaust.', ops: [{ k: 'dmg', n: 5 }], exhaust: true,
    plus: { text: 'Deal 8 damage. Exhaust.', ops: [{ k: 'dmg', n: 8 }] },
  },

  // --- rare rewards ---
  lighthouseBeam: {
    name: 'Beacon Beam', cost: 3, kind: 'attack', rarity: 'rare', target: 'all', glyph: 'beam',
    text: 'Deal 18 damage to ALL enemies. Apply 2 Soaked.', ops: [{ k: 'dmg', n: 18 }, { k: 'soaked', n: 2 }],
    plus: { text: 'Deal 24 damage to ALL enemies. Apply 3 Soaked.', ops: [{ k: 'dmg', n: 24 }, { k: 'soaked', n: 3 }] },
  },
  eternalFlame: {
    name: 'Eternal Flame', cost: 2, kind: 'power', rarity: 'rare', target: 'self', glyph: 'flame',
    text: 'At the start of your turn, gain 1 Energy.', ops: [{ k: 'powerEnergy', n: 1 }],
    plus: { cost: 1, text: 'At the start of your turn, gain 1 Energy.' },
  },
  drownTheDark: {
    name: 'Drown the Dark', cost: 2, kind: 'attack', rarity: 'rare', target: 'enemy', glyph: 'wave',
    text: 'Deal 9 damage 3 times.', ops: [{ k: 'dmg', n: 9, hits: 3 }],
    plus: { text: 'Deal 12 damage 3 times.', ops: [{ k: 'dmg', n: 12, hits: 3 }] },
  },
  keepersOath: {
    name: "Keeper's Oath", cost: 1, kind: 'power', rarity: 'rare', target: 'self', glyph: 'lantern',
    text: 'At the end of your turn, gain 6 Block.', ops: [{ k: 'powerBlock', n: 6 }],
    plus: { text: 'At the end of your turn, gain 9 Block.', ops: [{ k: 'powerBlock', n: 9 }] },
  },
  phoenixOil: {
    name: 'Phoenix Oil', cost: 1, kind: 'skill', rarity: 'rare', target: 'self', glyph: 'drop',
    text: 'Heal 8 HP. Exhaust.', ops: [{ k: 'heal', n: 8 }], exhaust: true,
    plus: { text: 'Heal 12 HP. Exhaust.', ops: [{ k: 'heal', n: 12 }] },
  },
  grandIllumination: {
    name: 'Grand Illumination', cost: 2, kind: 'skill', rarity: 'rare', target: 'self', glyph: 'beam',
    text: 'Draw 4 cards. Gain 2 Energy. Exhaust.', ops: [{ k: 'draw', n: 4 }, { k: 'energy', n: 2 }], exhaust: true,
    plus: { cost: 1, text: 'Draw 4 cards. Gain 2 Energy. Exhaust.' },
  },
};

export const STARTER_DECK = [
  'emberJab', 'emberJab', 'emberJab', 'emberJab',
  'glassShield', 'glassShield', 'glassShield',
  'tideLash', 'tideLash',
  'brighten',
];

let nextInstanceId = 1;

export function makeCardInstance(cardId, upgraded = false) {
  return { uid: nextInstanceId++, id: cardId, upgraded };
}

export function cardDef(instance) {
  const base = CARDS[instance.id];
  if (!instance.upgraded || !base.plus) return base;
  return { ...base, ...base.plus, name: base.name + '+' };
}

export function rewardPool() {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
}

export function rollRewardCards(rng, count = 3, elite = false) {
  const pool = rewardPool();
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const rarity = rng.weighted(elite
      ? [['common', 30], ['uncommon', 45], ['rare', 25]]
      : [['common', 58], ['uncommon', 32], ['rare', 10]]);
    const options = pool.filter((id) => CARDS[id].rarity === rarity && !chosen.includes(id));
    if (options.length) chosen.push(rng.pick(options));
  }
  return chosen;
}

export const RELICS = {
  brassCompass: { name: 'Brass Compass', glyph: 'chart', text: 'Start each combat with 1 extra card in hand.' },
  saltAmulet: { name: 'Salt Amulet', glyph: 'drop', text: 'Heal 6 HP after every combat.' },
  stormLantern: { name: 'Storm Lantern', glyph: 'lantern', text: 'Gain 1 Energy on the first turn of each combat.' },
  ironKeel: { name: 'Iron Keel', glyph: 'anchor', text: 'Start each combat with 8 Block.' },
  gullFeather: { name: 'Gull Feather', glyph: 'feather', text: 'Cards cost 1 less on the first turn of each combat (min 0).' },
  emberHeart: { name: 'Ember Heart', glyph: 'flame', text: 'Start each combat with 1 Bright.' },
  tidePearl: { name: 'Tide Pearl', glyph: 'wave', text: 'Gain 25% more gold from combats.' },
  keeperKey: { name: "Keeper's Key", glyph: 'key', text: 'Rest sites also heal 10 extra HP.' },
  fogBell: { name: 'Fog Bell', glyph: 'bell', text: 'Enemies start each combat with 1 Dimmed.' },
  phoenixWick: { name: 'Phoenix Wick', glyph: 'spark', text: 'The first time you would die, survive at 12 HP instead.' },
};

export function rollRelic(rng, owned) {
  const options = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return options.length ? rng.pick(options) : null;
}
