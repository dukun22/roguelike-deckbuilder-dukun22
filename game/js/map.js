// Branching palace map: 15 floors of rooms ending at the Ashen Regent's throne.
export const NODE_TYPES = {
  battle: { icon: '⚔', label: 'Battle' },
  elite: { icon: '💀', label: 'Elite' },
  event: { icon: '❓', label: 'Event' },
  shop: { icon: '🪙', label: 'Shop' },
  rest: { icon: '🔥', label: 'Rest Site' },
  treasure: { icon: '💎', label: 'Treasure' },
  boss: { icon: '👑', label: 'The Ashen Regent' },
};
export const FLOORS = 15;
export function generateMap(rng) {
  const rows = [];
  for (let floor = 0; floor < FLOORS; floor++) {
    const width = floor === FLOORS - 1 ? 1 : rng.int(3, 4);
    const row = [];
    for (let col = 0; col < width; col++) {
      let type = 'battle';
      if (floor === FLOORS - 1) type = 'boss';
      else if (floor === 0) type = 'battle';
      else if (floor === 7) type = 'treasure';
      else if (floor === FLOORS - 2) type = 'rest';
      else type = rng.weighted([['battle', 46], ['event', 20], ['elite', floor >= 4 ? 13 : 0], ['shop', 9], ['rest', 12]]);
      row.push({ id: `${floor}-${col}`, floor, col, type, x: 0, y: 0, next: [], done: false });
    }
    rows.push(row);
  }
  // wire each node to 1-2 nodes on the next floor, guaranteeing reachability
  for (let floor = 0; floor < FLOORS - 1; floor++) {
    const cur = rows[floor], nxt = rows[floor + 1];
    for (const node of cur) {
      const target = Math.round(node.col * (nxt.length - 1) / Math.max(1, cur.length - 1));
      const picks = new Set([target]);
      if (rng.chance(0.55)) picks.add(Math.max(0, Math.min(nxt.length - 1, target + rng.pick([-1, 1]))));
      node.next = [...picks].map(i => nxt[i].id);
    }
    for (const node of nxt) { // no orphan rooms
      if (!cur.some(c => c.next.includes(node.id))) {
        const from = cur[Math.min(cur.length - 1, Math.round(node.col * (cur.length - 1) / Math.max(1, nxt.length - 1)))];
        from.next.push(node.id);
      }
    }
  }
  const all = rows.flat();
  return { rows, byId: Object.fromEntries(all.map(n => [n.id, n])), count: all.length };
}
export function countByType(map) {
  const counts = {};
  for (const row of map.rows) for (const n of row) counts[n.type] = (counts[n.type] || 0) + 1;
  return counts;
}
export function availableNodes(map, currentId) {
  if (!currentId) return map.rows[0];
  return map.byId[currentId].next.map(id => map.byId[id]);
}
export function layoutMap(map, width = 860, rowH = 86) {
  for (const row of map.rows) {
    row.forEach((node, i) => {
      node.x = width * (i + 1) / (row.length + 1);
      node.y = (FLOORS - node.floor) * rowH;
    });
  }
  return { width, height: (FLOORS + 1) * rowH };
}
export function mapSvgPaths(map, currentId, availIds) {
  let paths = '';
  for (const row of map.rows) for (const node of row) for (const nid of node.next) {
    const t = map.byId[nid];
    const live = node.id === currentId && availIds.includes(nid);
    const walked = node.done && t.done;
    paths += `<path d="M ${node.x} ${node.y} C ${node.x} ${node.y - 40}, ${t.x} ${t.y + 40}, ${t.x} ${t.y}" fill="none" stroke="${live ? '#e8b34b' : walked ? '#7a9a5a' : '#6a4630'}" stroke-width="${live ? 4 : 2.5}" stroke-dasharray="${live ? '0' : '6 5'}" opacity="${live || walked ? 1 : 0.65}"/>`;
  }
  return paths;
}
