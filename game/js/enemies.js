// 16 courtiers of the burning palace, 3 elites and the Ashen Regent himself.
// moves: atk dmg x hits | block | buff (str/dex) | debuff (weak/vuln/poison/burn on player) | heal | summon
const E = (id, name, hp, tier, art, moves, hue) => ({ id, name, hp, tier, art, moves, hue });
export const ENEMIES = [
  E('cultist', 'Cinder Cultist', [46, 54], 'normal', 'cultist', [{ atk: 6 }, { buff: { str: 3 }, label: 'Ritual' }, { atk: 7 }], 20),
  E('jaw_worm', 'Ash Jaw Worm', [38, 46], 'normal', 'worm', [{ atk: 7 }, { block: 6, buff: { str: 2 } }, { atk: 5, block: 5 }], 90),
  E('louse', 'Ember Louse', [24, 30], 'normal', 'louse', [{ atk: 6 }, { atk: 5 }, { buff: { str: 2 }, label: 'Grow' }], 10),
  E('slime', 'Slag Slime', [34, 42], 'normal', 'slime', [{ atk: 8 }, { debuff: { weak: 1 }, label: 'Slimed' }, { atk: 6 }], 130),
  E('gremlin', 'Soot Gremlin', [28, 34], 'normal', 'gremlin', [{ atk: 5, hits: 2 }, { debuff: { vuln: 1 }, label: 'Mock' }, { atk: 9 }], 260),
  E('sentry', 'Brass Sentry', [40, 48], 'normal', 'sentry', [{ atk: 9 }, { debuff: { burn: 1 }, label: 'Dazed' }, { block: 10 }], 45),
  E('chosen', 'The Chosen', [72, 82], 'normal', 'chosen', [{ debuff: { weak: 2 }, label: 'Hex' }, { atk: 12 }, { atk: 7, hits: 2 }], 280),
  E('snake', 'Coal Serpent', [52, 60], 'normal', 'snake', [{ debuff: { poison: 3 }, label: 'Venom' }, { atk: 9 }, { atk: 6, hits: 2 }], 150),
  E('knight', 'Charred Knight', [66, 76], 'normal', 'knight', [{ atk: 11 }, { block: 12 }, { atk: 8, buff: { str: 2 } }], 0),
  E('mage', 'Pyre Mage', [48, 56], 'normal', 'mage', [{ atk: 10 }, { debuff: { burn: 2 }, label: 'Ignite' }, { buff: { str: 3 }, label: 'Channel' }], 300),
  E('brute', 'Kiln Brute', [84, 96], 'normal', 'brute', [{ atk: 14 }, { atk: 8, hits: 2 }, { buff: { str: 3 }, label: 'Enrage' }], 25),
  E('wraith', 'Smoke Wraith', [44, 52], 'normal', 'wraith', [{ atk: 7, debuff: { weak: 1 } }, { atk: 12 }, { block: 8, debuff: { vuln: 1 } }], 220),
  E('hound', 'Hellhound Pup', [36, 44], 'normal', 'hound', [{ atk: 6, hits: 2 }, { atk: 10 }, { buff: { str: 2 }, label: 'Bay' }], 15),
  E('acolyte', 'Bell Acolyte', [42, 50], 'normal', 'acolyte', [{ heal: 12, label: 'Mend' }, { atk: 8 }, { buff: { str: 2 }, label: 'Toll' }], 50),
  E('golem', 'Furnace Golem', [78, 90], 'normal', 'golem', [{ atk: 13 }, { block: 16 }, { atk: 9, debuff: { burn: 1 } }], 35),
  E('duelist', 'Ash Duelist', [58, 68], 'normal', 'duelist', [{ atk: 6, hits: 3 }, { block: 9, buff: { str: 1 } }, { atk: 15 }], 200),
  // elites
  E('gremlin_nob', 'Gremlin Nob', [82, 90], 'elite', 'nob', [{ buff: { str: 2 }, label: 'Bellow' }, { atk: 14 }, { atk: 8, hits: 2 }, { atk: 18 }], 100),
  E('lagavulin', 'Lagavulin, the Sleeper', [108, 118], 'elite', 'lagavulin', [{ block: 14, label: 'Asleep' }, { atk: 18 }, { debuff: { weak: 1, vuln: 1 }, label: 'Siphon' }, { atk: 12, hits: 2 }], 240),
  E('sentries', 'Brass Sentry Prime', [96, 106], 'elite', 'sentry', [{ atk: 11, hits: 2 }, { debuff: { burn: 2 }, label: 'Overheat' }, { block: 18, buff: { str: 2 } }], 45),
  // boss
  E('regent', 'The Ashen Regent', [240, 260], 'boss', 'regent', [
    { debuff: { weak: 2, vuln: 1 }, label: 'Decree of Ash' },
    { atk: 16 },
    { atk: 7, hits: 3 },
    { buff: { str: 3 }, block: 20, label: 'Crown of Embers' },
    { atk: 22 },
    { debuff: { burn: 3 }, label: 'The Palace Burns' },
  ], 8),
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map(e => [e.id, e]));
const NORMAL = ENEMIES.filter(e => e.tier === 'normal');
const ELITE = ENEMIES.filter(e => e.tier === 'elite');
export function rollEncounter(rng, floor, kind) {
  if (kind === 'boss') return ['regent'];
  if (kind === 'elite') return [rng.pick(ELITE).id];
  const pool = NORMAL.filter(e => floor < 4 ? e.hp[0] <= 54 : floor < 7 ? e.hp[0] <= 72 : true);
  const count = floor <= 3 ? 1 : floor <= 6 ? rng.weighted([[1, 55], [2, 45]]) : rng.weighted([[1, 30], [2, 52], [3, 18]]);
  const ids = [];
  for (let i = 0; i < count; i++) ids.push(rng.pick(pool).id);
  return ids;
}
export function spawnEnemy(rng, id, floor) {
  const def = ENEMY_BY_ID[id];
  const scale = 1 + Math.max(0, floor - 1) * 0.028;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale);
  return {
    uid: Math.random().toString(36).slice(2, 9), id, name: def.name, art: def.art, hue: def.hue,
    tier: def.tier, hp, maxHp: hp, block: 0, str: 0, moveIdx: rng.int(0, def.moves.length - 1),
    statuses: { vuln: 0, weak: 0, poison: 0, burn: 0 }, corpse: false, intent: null,
  };
}
export function intentOf(enemy) {
  const move = ENEMY_BY_ID[enemy.id].moves[enemy.moveIdx % ENEMY_BY_ID[enemy.id].moves.length];
  return move;
}
export const isEliteOrBoss = enemy => enemy.tier === 'elite' || enemy.tier === 'boss';
export function intentText(enemy) {
  const m = intentOf(enemy);
  if (m.atk) return { icon: '⚔', text: `${m.atk + enemy.str}${m.hits > 1 ? '×' + m.hits : ''}`, cls: 'atk', title: `Intends to attack for ${m.atk + enemy.str}${m.hits > 1 ? ' × ' + m.hits : ''}` };
  if (m.block && !m.buff) return { icon: '🛡', text: `${m.block}`, cls: 'def', title: `Intends to gain ${m.block} Block` };
  if (m.debuff) return { icon: '☠', text: m.label || 'Curse', cls: 'buf', title: `Intends: ${m.label || 'a debuff'}` };
  if (m.heal) return { icon: '✚', text: `${m.heal}`, cls: 'def', title: `Intends to heal ${m.heal}` };
  return { icon: '↑', text: m.label || 'Buff', cls: 'buf', title: `Intends: ${m.label || 'to grow stronger'}` };
}
