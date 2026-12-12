// map.js — the tide-road: a branching chart of rooms from the shore to the lighthouse.
// Ten floors of islets, each floor a row of rooms; dashed causeways link a room to
// the rooms it can reach on the next floor. The keeper picks a path upward through
// battles, elites, rest lanterns, treasure wrecks, a shop, and strange events,
// and the road ends at the dark lighthouse where The Extinguisher waits.

export const NODE_KINDS = {
  battle: { icon: '⚔', label: 'Battle', color: '#e4572e' },
  elite: { icon: '☠', label: 'Elite', color: '#c1121f' },
  rest: { icon: '✿', label: 'Rest Lantern', color: '#57cc99' },
  treasure: { icon: '◆', label: 'Treasure Wreck', color: '#ffb703' },
  shop: { icon: '⚖', label: 'Tide Shop', color: '#4cc9f0' },
  event: { icon: '?', label: 'Strange Tide', color: '#b5179e' },
  boss: { icon: '♜', label: 'Dark Lighthouse', color: '#f8f9fa' },
};

export const MAP_FLOORS = 10;
export const MAP_COLS = 5;

export function generateMap(rng) {
  const floors = [];
  for (let floor = 0; floor < MAP_FLOORS; floor++) {
    const row = [];
    const count = floor === 0 ? 3 : rng.int(3, MAP_COLS);
    const cols = rng.sample([0, 1, 2, 3, 4], count).sort((a, b) => a - b);
    for (const col of cols) {
      row.push({
        id: `f${floor}c${col}`,
        floor,
        col,
        kind: 'battle',
        next: [],
        visited: false,
      });
    }
    floors.push(row);
  }
  // Link each room to the nearest rooms above it, so paths branch and rejoin.
  for (let floor = 0; floor < MAP_FLOORS - 1; floor++) {
    for (const node of floors[floor]) {
      const above = floors[floor + 1]
        .map((n) => ({ n, d: Math.abs(n.col - node.col) }))
        .sort((a, b) => a.d - b.d);
      const links = [above[0].n];
      if (above[1] && above[1].d <= 2 && rng.chance(0.75)) links.push(above[1].n);
      if (above[2] && above[2].d <= 1 && rng.chance(0.3)) links.push(above[2].n);
      node.next = [...new Set(links.map((n) => n.id))];
    }
    // Make sure every room above is reachable from somewhere below.
    for (const up of floors[floor + 1]) {
      if (!floors[floor].some((n) => n.next.includes(up.id))) {
        const nearest = floors[floor]
          .slice()
          .sort((a, b) => Math.abs(a.col - up.col) - Math.abs(b.col - up.col))[0];
        nearest.next.push(up.id);
      }
    }
  }
  assignKinds(rng, floors);
  const boss = { id: 'boss', floor: MAP_FLOORS, col: 2, kind: 'boss', next: [], visited: false };
  for (const node of floors[MAP_FLOORS - 1]) node.next = ['boss'];
  return { floors, boss, nodes: [...floors.flat(), boss] };
}

function assignKinds(rng, floors) {
  for (let floor = 0; floor < floors.length; floor++) {
    for (const node of floors[floor]) {
      if (floor === 0) node.kind = 'battle';
      else if (floor === MAP_FLOORS - 1) node.kind = rng.weighted([['rest', 55], ['battle', 25], ['elite', 20]]);
      else if (floor === 4) node.kind = rng.weighted([['treasure', 40], ['battle', 35], ['event', 25]]);
      else {
        node.kind = rng.weighted([
          ['battle', 46], ['event', 14], ['rest', 12], ['shop', 10], ['elite', 10], ['treasure', 8],
        ]);
      }
    }
  }
  // Guarantee the road offers at least one shop and two rest lanterns.
  ensureKind(rng, floors, 'shop', 1, 2, 7);
  ensureKind(rng, floors, 'rest', 2, 3, 9);
  ensureKind(rng, floors, 'elite', 1, 3, 8);
}

function ensureKind(rng, floors, kind, atLeast, fromFloor, toFloor) {
  let have = floors.flat().filter((n) => n.kind === kind).length;
  let guard = 0;
  while (have < atLeast && guard++ < 100) {
    const floor = rng.int(fromFloor, toFloor);
    const node = rng.pick(floors[floor]);
    if (node.kind === 'battle') {
      node.kind = kind;
      have++;
    }
  }
}

export function nodeById(map, id) {
  return map.nodes.find((n) => n.id === id) || null;
}

export function reachableNodes(map, currentId) {
  if (!currentId) return map.floors[0].slice();
  const current = nodeById(map, currentId);
  if (!current) return [];
  return current.next.map((id) => nodeById(map, id)).filter(Boolean);
}
