// Turn-based card combat: energy, draw, block, statuses, intents, relic and power hooks.
// Every function returns an events list ({kind, text, target, amount}) the UI animates and logs.
import { cardDef, cardFx, cardCost, cardName, makeCard, REWARD_POOL } from './cards.js';
import { spawnEnemy, intentOf } from './enemies.js';
import { RELIC_BY_ID } from './relics.js';

export function relicFx(run, key) {
  let total = 0;
  for (const id of run.relics) total += RELIC_BY_ID[id]?.fx[key] || 0;
  return total;
}
export function hasRelic(run, id) { return run.relics.includes(id); }

export function newCombat(run, enemyIds, rng, kind = 'battle') {
  const state = {
    run, rng, kind, turn: 0, over: false, won: false,
    player: {
      hp: run.hp, maxHp: run.maxHp, block: 0, str: run.runStr || 0, dex: 0,
      energy: 0, maxEnergy: 3 + relicFx(run, 'energyPerTurn'),
      statuses: { vuln: 0, weak: 0, poison: 0, burn: 0 }, intangible: 0,
      powers: {}, thorns: relicFx(run, 'thorns'),
    },
    enemies: enemyIds.map(id => spawnEnemy(rng, id, run.floor)),
    draw: rng.shuffle(run.deck.map(c => ({ ...c }))), hand: [], discard: [], exhaust: [],
    attacksThisTurn: 0, penNib: 0, firstAttackDone: false, burst: 0, nightmare: [],
    kills: 0, goldEarned: 0,
  };
  const events = [];
  for (const e of state.enemies) e.str += relicFx(run, 'enemyStr');
  state.player.str += relicFx(run, 'startStr');
  state.player.dex += relicFx(run, 'startDex');
  state.player.block += relicFx(run, 'startBlock');
  if (relicFx(run, 'startHeal')) healPlayer(state, relicFx(run, 'startHeal'), events);
  if (relicFx(run, 'startVulnAll')) for (const e of state.enemies) e.statuses.vuln += 1;
  events.push(...startTurn(state, true));
  return { state, events };
}
function healPlayer(state, amount, events) {
  const before = state.player.hp;
  state.player.hp = Math.min(state.player.maxHp, state.player.hp + amount);
  if (state.player.hp > before) events.push({ kind: 'heal', target: 'hero', amount: state.player.hp - before, text: `You heal ${state.player.hp - before} HP.` });
}
export function drawCards(state, n, events) {
  for (let i = 0; i < n; i++) {
    if (!state.draw.length) {
      if (!state.discard.length) break;
      state.draw = state.rng.shuffle(state.discard);
      state.discard = [];
      events.push({ kind: 'shuffle', text: 'Discard pile shuffled into draw pile.' });
    }
    if (state.hand.length >= 10) { state.discard.push(state.draw.pop()); continue; }
    state.hand.push(state.draw.pop());
  }
}
export function startTurn(state, first = false) {
  const events = [], p = state.player;
  state.turn++;
  state.attacksThisTurn = 0;
  if (!p.powers.barricade) p.block = 0;
  p.energy = hasRelic(state.run, 'ice_cream') && !first ? p.energy + p.maxEnergy : p.maxEnergy;
  if (first) p.energy += relicFx(state.run, 'firstTurnEnergy');
  if (state.turn === 2 && hasRelic(state.run, 'horn_cleat')) { p.block += 14; events.push({ kind: 'block', target: 'hero', amount: 14, text: 'Horn Cleat: +14 Block.' }); }
  if (p.powers.perTurnEnergy) p.energy += p.powers.perTurnEnergy;
  if (hasRelic(state.run, 'happy_flower') && state.turn % 3 === 0) p.energy += 1;
  if (hasRelic(state.run, 'sundial') && state.turn % 3 === 0) p.energy += 2;
  if (hasRelic(state.run, 'incense') && state.turn % 6 === 0) p.intangible += 1;
  // powers at start of turn
  if (p.powers.perTurnStrength) { p.str += p.powers.perTurnStrength; events.push({ kind: 'buff', target: 'hero', text: `Heart of the Hearth: +${p.powers.perTurnStrength} Strength.` }); }
  if (p.powers.perTurnPoison) for (const e of living(state)) { e.statuses.poison += p.powers.perTurnPoison; }
  if (p.powers.perTurnDraw) drawCards(state, p.powers.perTurnDraw, events);
  if (p.powers.perTurnSelfDmg) damagePlayer(state, p.powers.perTurnSelfDmg, events, true);
  if (p.powers.dexLoss) p.dex -= p.powers.dexLoss;
  for (const card of state.nightmare) state.hand.push({ ...card, uid: Math.random().toString(36).slice(2, 9) });
  state.nightmare = [];
  drawCards(state, 5, events);
  events.push({ kind: 'turn', text: `— Turn ${state.turn}: draw 5, ${p.energy} Energy —` });
  return events;
}
export const living = state => state.enemies.filter(e => e.hp > 0);
function damageEnemy(state, enemy, raw, events, source = 'attack') {
  if (enemy.hp <= 0) return 0;
  let dmg = raw;
  if (enemy.statuses.vuln > 0 && source === 'attack') dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  events.push({ kind: 'dmg', target: enemy.uid, amount: dealt, blocked, text: `${enemy.name} takes ${dealt} damage${blocked ? ` (${blocked} blocked)` : ''}.` });
  if (enemy.hp <= 0) {
    enemy.hp = 0; state.kills++;
    events.push({ kind: 'kill', target: enemy.uid, text: `${enemy.name} is destroyed!` });
    if (enemy.corpse) for (const other of living(state)) if (other !== enemy) damageEnemy(state, other, enemy.maxHp, events, 'explosion');
  }
  checkEnd(state, events);
  return dealt;
}
export function damagePlayer(state, raw, events, pierce = false) {
  const p = state.player;
  if (state.over) return;
  let dmg = raw;
  if (p.intangible > 0) dmg = Math.min(dmg, 1);
  let blocked = 0;
  if (!pierce) { blocked = Math.min(p.block, dmg); p.block -= blocked; dmg -= blocked; }
  if (hasRelic(state.run, 'torii') && dmg > 0 && dmg <= 5) dmg = 1;
  if (p.powers.phoenix && p.hp - dmg <= 0) {
    p.hp = p.powers.phoenix; p.powers.phoenix = 0;
    events.push({ kind: 'heal', target: 'hero', amount: p.hp, text: 'Phoenix Heart blazes — you refuse to die!' });
    return;
  }
  p.hp -= dmg;
  events.push({ kind: 'hurt', target: 'hero', amount: dmg, blocked, text: dmg ? `You take ${dmg} damage${blocked ? ` (${blocked} blocked)` : ''}.` : `Your Block absorbs the blow.` });
  if (p.hp <= 0) { p.hp = 0; state.over = true; state.won = false; events.push({ kind: 'defeat', text: 'The fire-keeper falls. The court burns on without you.' }); }
}
function gainBlock(state, amount, events) {
  const p = state.player;
  const total = Math.max(0, amount + p.dex);
  p.block += total;
  events.push({ kind: 'block', target: 'hero', amount: total, text: `You gain ${total} Block.` });
  if (p.powers.juggernaut && living(state).length) {
    const target = state.rng.pick(living(state));
    damageEnemy(state, target, p.powers.juggernaut, events, 'power');
  }
}
export function canPlay(state, card) {
  const fx = cardFx(card);
  if (state.over || fx.unplayable) return false;
  if (fx.finale && state.draw.length) return false;
  return cardCost(card) <= state.player.energy;
}
export function needsTarget(card) {
  const def = cardDef(card), fx = cardFx(card);
  return (def.type === 'atk' || fx.poison || fx.vuln || fx.weak || fx.doublePoison || fx.corpse) && !fx.aoe && !fx.shivs && !fx.fiendFire;
}
export function playCard(state, cardUid, targetUid) {
  const events = [], p = state.player;
  const idx = state.hand.findIndex(c => c.uid === cardUid);
  if (idx < 0) return events;
  const card = state.hand[idx], def = cardDef(card), fx = cardFx(card);
  if (!canPlay(state, card)) return events;
  state.hand.splice(idx, 1);
  p.energy -= cardCost(card);
  events.push({ kind: 'play', text: `You play ${cardName(card)}.` });
  const times = (def.type === 'skl' && state.burst > 0) ? 2 : 1;
  if (times === 2) state.burst--;
  for (let t = 0; t < times; t++) applyCardFx(state, card, targetUid, events);
  if (p.powers.thousandCuts) for (const e of living(state)) damageEnemy(state, e, p.powers.thousandCuts, events, 'power');
  if (def.type === 'pow') { /* powers stay in play */ }
  else if (fx.exhaust) exhaustCard(state, card, events);
  else state.discard.push(card);
  checkEnd(state, events);
  return events;
}
function exhaustCard(state, card, events) {
  state.exhaust.push(card);
  if (hasRelic(state.run, 'dead_branch')) {
    const random = state.rng.pick(REWARD_POOL);
    state.hand.push(makeCard(random.id));
    events.push({ kind: 'buff', target: 'hero', text: `Dead Branch grows ${random.name} into your hand.` });
  }
}
function applyCardFx(state, card, targetUid, events) {
  const p = state.player, def = cardDef(card), fx = cardFx(card);
  const target = living(state).find(e => e.uid === targetUid) || living(state)[0];
  const targets = fx.aoe ? living(state) : (target ? [target] : []);
  if (def.type === 'atk') {
    state.attacksThisTurn++;
    if (hasRelic(state.run, 'pen_nib')) state.penNib++;
    if (state.attacksThisTurn % 3 === 0) {
      if (hasRelic(state.run, 'kunai')) { p.dex++; events.push({ kind: 'buff', target: 'hero', text: 'Kunai: +1 Dexterity.' }); }
      if (hasRelic(state.run, 'shuriken')) { p.str++; events.push({ kind: 'buff', target: 'hero', text: 'Shuriken: +1 Strength.' }); }
      if (hasRelic(state.run, 'ornamental_fan')) gainBlock(state, 4, events);
    }
  }
  if (fx.fiendFire) {
    const n = state.hand.length;
    for (const c of state.hand.splice(0)) exhaustCard(state, c, events);
    if (target) damageEnemy(state, target, (fx.dmg + p.str) * n, events);
    events.push({ kind: 'burn', text: `Fiend Fire consumes ${n} cards!` });
  } else if (fx.dmg && !fx.juggernaut && !fx.thousandCuts) {
    let perHit = fx.dmg + (def.type === 'atk' ? p.str : 0);
    if (fx.execute && target?.statuses.vuln > 0) perHit *= 2;
    if (def.type === 'atk' && !state.firstAttackDone && hasRelic(state.run, 'akabeko')) perHit += 8;
    if (def.type === 'atk' && state.penNib > 0 && state.penNib % 10 === 0) { perHit *= 2; events.push({ kind: 'buff', text: 'Pen Nib: double damage!' }); }
    if (p.statuses.weak > 0 && def.type === 'atk') perHit = Math.floor(perHit * 0.75);
    for (const e of targets) for (let h = 0; h < (fx.hits || 1); h++) damageEnemy(state, e, Math.max(0, perHit), events);
    if (def.type === 'atk') state.firstAttackDone = true;
  }
  for (const e of targets) {
    if (fx.vuln) { e.statuses.vuln += fx.vuln; events.push({ kind: 'debuff', target: e.uid, text: `${e.name} is Vulnerable (${e.statuses.vuln}).` }); }
    if (fx.weak) { e.statuses.weak += fx.weak; events.push({ kind: 'debuff', target: e.uid, text: `${e.name} is Weak (${e.statuses.weak}).` }); }
    if (fx.poison) { e.statuses.poison += fx.poison; events.push({ kind: 'poison', target: e.uid, text: `${e.name} is Poisoned (${e.statuses.poison}).` }); }
    if (fx.burn) { e.statuses.burn += fx.burn; events.push({ kind: 'burn', target: e.uid, text: `${e.name} Burns (${e.statuses.burn}).` }); }
    if (fx.corpse) e.corpse = true;
  }
  if (fx.doublePoison && target) { target.statuses.poison *= 2; events.push({ kind: 'poison', target: target.uid, text: `Catalyst! ${target.name}'s Poison doubles to ${target.statuses.poison}.` }); }
  if (fx.block) gainBlock(state, fx.block, events);
  if (fx.blockPerHand) gainBlock(state, fx.blockPerHand * state.hand.length, events);
  if (fx.energy) p.energy += fx.energy;
  if (fx.draw) drawCards(state, fx.draw, events);
  if (fx.heal && !fx.phoenix) healPlayer(state, fx.heal, events);
  if (fx.strength && def.type !== 'pow') { p.str += fx.strength; events.push({ kind: 'buff', target: 'hero', text: `+${fx.strength} Strength.` }); }
  if (fx.dex && def.type !== 'pow') p.dex += fx.dex;
  if (fx.doubleStrength) { p.str *= 2; events.push({ kind: 'buff', target: 'hero', text: `Strength doubled to ${p.str}!` }); }
  if (fx.selfDmg && !fx.perTurnSelfDmg) damagePlayer(state, fx.selfDmg, events, true);
  if (fx.gold) { state.goldEarned += fx.gold; events.push({ kind: 'gold', text: `+${fx.gold} Gold.` }); }
  if (fx.shivs) for (let i = 0; i < fx.shivs; i++) state.hand.push(makeCard('shiv'));
  if (fx.addBurn) state.discard.push(makeCard('burn_status'));
  if (fx.burst) state.burst += fx.skills || 1;
  if (fx.nightmare) {
    const pickFrom = state.hand[0];
    if (pickFrom) for (let i = 0; i < (fx.copies || 3); i++) state.nightmare.push({ ...pickFrom });
  }
  if (fx.stormSteel) {
    const n = state.hand.length;
    state.discard.push(...state.hand.splice(0));
    for (let i = 0; i < n; i++) state.hand.push(makeCard('shiv'));
  }
  if (def.type === 'pow') {
    for (const key of ['perTurnStrength', 'perTurnBlock', 'perTurnPoison', 'perTurnDraw', 'perTurnSelfDmg', 'perTurnEnergy', 'barricade', 'juggernaut', 'thousandCuts', 'phoenix', 'dexLoss']) {
      if (fx[key]) p.powers[key] = (p.powers[key] || 0) + fx[key];
    }
    if (fx.strength) p.str += fx.strength;
    if (fx.dex) p.dex += fx.dex;
    if (fx.intangible) p.intangible += fx.intangible;
    events.push({ kind: 'power', target: 'hero', text: `${cardName(card)} takes hold.` });
  }
}
export function usePotion(state, potion, targetUid) {
  const events = [], p = state.player, fx = potion.fx;
  const target = living(state).find(e => e.uid === targetUid) || living(state)[0];
  events.push({ kind: 'play', text: `You drink ${potion.name}.` });
  if (fx.dmg && target) damageEnemy(state, target, fx.dmg, events, 'potion');
  if (fx.poison && target) target.statuses.poison += fx.poison;
  if (fx.vuln && target) target.statuses.vuln += fx.vuln;
  if (fx.block) gainBlock(state, fx.block, events);
  if (fx.energy) p.energy += fx.energy;
  if (fx.strength) p.str += fx.strength;
  if (fx.heal) healPlayer(state, fx.heal, events);
  if (fx.draw) drawCards(state, fx.draw, events);
  checkEnd(state, events);
  return events;
}
export function endTurn(state) {
  const events = [], p = state.player;
  // end-of-turn: burn cards in hand, ethereal, powers, poison/burn ticks on player
  for (const card of [...state.hand]) {
    const fx = cardFx(card);
    if (fx.endTurnSelfDmg) { damagePlayer(state, fx.endTurnSelfDmg, events, true); events.push({ kind: 'burn', text: 'A Burn card scorches your hand.' }); }
  }
  for (const card of [...state.hand]) {
    if (cardFx(card).ethereal) { state.hand.splice(state.hand.indexOf(card), 1); exhaustCard(state, card, events); }
  }
  state.discard.push(...state.hand.splice(0));
  if (p.powers.perTurnBlock) gainBlock(state, p.powers.perTurnBlock, events);
  if (p.powers.perTurnEnergy) { /* applied via maxEnergy next turn */ p.energy += 0; }
  tickStatuses(state, p, 'hero', events);
  if (p.statuses.vuln > 0) p.statuses.vuln--;
  if (p.statuses.weak > 0) p.statuses.weak--;
  if (p.intangible > 0) p.intangible--;
  // enemy phase
  for (const enemy of living(state)) {
    if (state.over) break;
    enemy.block = 0;
    tickStatuses(state, enemy, enemy.uid, events);
    if (enemy.hp <= 0) continue;
    const move = intentOf(enemy);
    events.push({ kind: 'enemy', target: enemy.uid, text: `${enemy.name} acts…` });
    if (move.atk) {
      let perHit = move.atk + enemy.str;
      if (enemy.statuses.weak > 0) perHit = Math.floor(perHit * 0.75);
      if (p.statuses.vuln > 0) perHit = Math.floor(perHit * 1.5);
      for (let h = 0; h < (move.hits || 1); h++) {
        damagePlayer(state, Math.max(0, perHit), events);
        if (p.thorns && enemy.hp > 0) damageEnemy(state, enemy, p.thorns, events, 'thorns');
        if (state.over) break;
      }
    }
    if (move.block) { enemy.block += move.block; events.push({ kind: 'block', target: enemy.uid, amount: move.block, text: `${enemy.name} gains ${move.block} Block.` }); }
    if (move.buff?.str) { enemy.str += move.buff.str; events.push({ kind: 'buff', target: enemy.uid, text: `${enemy.name} gains ${move.buff.str} Strength.` }); }
    if (move.heal) { enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.heal); events.push({ kind: 'heal', target: enemy.uid, amount: move.heal, text: `${enemy.name} heals ${move.heal}.` }); }
    if (move.debuff) {
      for (const [k, v] of Object.entries(move.debuff)) p.statuses[k] = (p.statuses[k] || 0) + v;
      events.push({ kind: 'debuff', target: 'hero', text: `${enemy.name}: ${move.label || 'a curse falls on you'}.` });
    }
    enemy.moveIdx++;
    if (enemy.statuses.vuln > 0) enemy.statuses.vuln--;
    if (enemy.statuses.weak > 0) enemy.statuses.weak--;
  }
  checkEnd(state, events);
  if (!state.over) events.push(...startTurn(state));
  return events;
}
function tickStatuses(state, who, targetId, events) {
  if (who.statuses.poison > 0) {
    const dmg = who.statuses.poison;
    who.statuses.poison--;
    if (targetId === 'hero') damagePlayer(state, dmg, events, true);
    else { const e = state.enemies.find(x => x.uid === targetId); if (e) damageEnemy(state, e, dmg, events, 'poison'); }
    events.push({ kind: 'poison', target: targetId, amount: dmg, text: `Poison deals ${dmg}.` });
  }
  if (who.statuses.burn > 0) {
    const dmg = who.statuses.burn;
    who.statuses.burn = Math.max(0, who.statuses.burn - 2);
    if (targetId === 'hero') damagePlayer(state, dmg, events, true);
    else { const e = state.enemies.find(x => x.uid === targetId); if (e) damageEnemy(state, e, dmg, events, 'burn'); }
    events.push({ kind: 'burn', target: targetId, amount: dmg, text: `Burn deals ${dmg}.` });
  }
}
function checkEnd(state, events) {
  if (!state.over && living(state).length === 0) {
    state.over = true; state.won = true;
    events.push({ kind: 'victory', text: 'Victory! The room falls silent but for the crackling.' });
  }
}
export function combatRewards(state) {
  const rng = state.rng;
  const base = state.kind === 'elite' ? rng.int(65, 95) : state.kind === 'boss' ? 200 : rng.int(18, 38);
  return { gold: base + state.goldEarned + (state.kind === 'battle' ? relicFx(state.run, 'extraGold') : 0) };
}
