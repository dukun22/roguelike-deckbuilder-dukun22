// Ashes of the Ember Court — run state machine and every screen of the climb.
import { Rng, seedFromUrl } from './rng.js';
import { CARDS, cardDef, cardFx, cardCost, cardName, cardText, makeCard, starterDeck, rollCardRewards, REWARD_POOL } from './cards.js';
import { ENEMIES, rollEncounter, intentText } from './enemies.js';
import { RELICS, RELIC_BY_ID, rollRelic, relicShopPrice, POTIONS } from './relics.js';
import { EVENTS } from './events.js';
import { generateMap, availableNodes, layoutMap, mapSvgPaths, NODE_TYPES, FLOORS } from './map.js';
import { newCombat, playCard, endTurn, usePotion, canPlay, needsTarget, living, combatRewards } from './combat.js';
import { drawBackdrop, drawFighter, drawCardArt } from './art.js';
import { initAudio, toggleMute, isMuted, sfx } from './audio.js';

const $ = sel => document.querySelector(sel);
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
let run = null, combat = null, selectedCard = null, logLines = [], pendingNode = null, startedAt = Date.now();

function newRun(seed) {
  const rng = new Rng(seed);
  return {
    seed, rng, hp: 75, maxHp: 75, gold: 99, floor: 0, runStr: 0,
    deck: starterDeck(), relics: ['burning_blood'], potions: [null, null, null],
    map: generateMap(rng), currentNode: null, kills: 0, cardsPlayed: 0, goldEarned: 0,
  };
}
// ---------- top bar ----------
function renderTopbar() {
  const bar = $('#topbar');
  if (!run) { bar.innerHTML = `<span class="brand">Ashes of the Ember Court</span><span class="spacer"></span><span class="pill">${CARDS.length} cards · ${RELICS.length} relics · ${ENEMIES.length} foes</span>`; return; }
  const hpPct = Math.max(0, run.hp / run.maxHp * 100);
  bar.innerHTML = `
    <span class="brand">Ashes of the Ember Court</span>
    <span class="pill">❤ <b>${run.hp}/${run.maxHp}</b> <span id="hpbar"><span id="hpfill" style="width:${hpPct}%;display:block;height:100%"></span></span></span>
    <span class="pill">🪙 <b>${run.gold}</b></span>
    <span class="pill">🏯 Floor <b>${run.floor}/${FLOORS}</b></span>
    <span class="relicrow">${run.relics.map(id => `<span class="relic" data-tip="${RELIC_BY_ID[id].name} — ${RELIC_BY_ID[id].text}">${RELIC_BY_ID[id].icon}</span>`).join('')}</span>
    <span class="relicrow">${run.potions.map((p, i) => p ? `<span class="potion" data-potion="${i}" data-tip="${p.name} — ${p.text} (click in combat to use)">${p.icon}</span>` : `<span class="potion empty">·</span>`).join('')}</span>
    <span class="spacer"></span>
    <button class="tbtn" id="deckbtn">🃏 Deck (${run.deck.length})</button>
    <button class="tbtn" id="mutebtn">${isMuted() ? '🔇' : '🔊'}</button>
    <span class="pill">seed ${run.seed}</span>`;
  $('#deckbtn').onclick = () => showCardGrid('Your Deck', run.deck);
  $('#mutebtn').onclick = () => { initAudio(); toggleMute(); renderTopbar(); };
  bindTips();
  bar.querySelectorAll('[data-potion]').forEach(el => el.onclick = () => drinkPotion(+el.dataset.potion));
}
function bindTips() {
  document.querySelectorAll('[data-tip]').forEach(el => {
    el.onmouseenter = e => { const t = $('#tooltip'); t.textContent = el.dataset.tip; t.style.display = 'block'; t.style.left = Math.min(innerWidth - 300, e.clientX + 14) + 'px'; t.style.top = (e.clientY + 16) + 'px'; };
    el.onmouseleave = () => $('#tooltip').style.display = 'none';
  });
}
// ---------- card DOM ----------
function cardEl(card, opts = {}) {
  const def = cardDef(card);
  const el = document.createElement('div');
  el.className = `card ${def.type} rar-${def.rarity}` + (opts.unplayable ? ' unplayable' : '') + (opts.selected ? ' selected' : '');
  el.innerHTML = `<div class="cost">${cardCost(card)}</div>
    <div class="cname">${cardName(card)}</div>
    <div class="cart"><canvas width="120" height="74"></canvas></div>
    <div class="ctype">${def.type === 'atk' ? 'Attack' : def.type === 'skl' ? 'Skill' : 'Power'} · ${def.rarity}</div>
    <div class="ctext">${cardText(card)}</div>
    ${opts.key ? `<div class="key">[${opts.key}]</div>` : ''}`;
  drawCardArt(el.querySelector('canvas'), def.art);
  return el;
}
function overlay(html) {
  let ov = $('#overlay');
  if (!ov) { ov = document.createElement('div'); ov.id = 'overlay'; ov.className = 'overlay'; document.body.appendChild(ov); }
  ov.innerHTML = `<div class="panel">${html}</div>`;
  ov.classList.add('on');
  return ov;
}
function closeOverlay() { $('#overlay')?.classList.remove('on'); }
function showCardGrid(title, cards, onPick = null) {
  const ov = overlay(`<h2>${title} (${cards.length})</h2><div class="gridcards"></div><br><button class="bigbtn" id="closegrid">Close</button>`);
  const grid = ov.querySelector('.gridcards');
  const sorted = [...cards].sort((a, b) => cardName(a).localeCompare(cardName(b)));
  for (const card of sorted) {
    const el = cardEl(card);
    if (onPick) el.onclick = () => { closeOverlay(); onPick(card); };
    grid.appendChild(el);
  }
  ov.querySelector('#closegrid').onclick = closeOverlay;
}
// ---------- title ----------
function showTitle() {
  run = null; renderTopbar();
  $('#screen').innerHTML = `<div class="screen on"><div class="overlay on" style="position:absolute;background:none">
    <div class="panel" style="background:rgba(20,9,6,.9)">
      <div style="font-size:54px">🔥👑🔥</div>
      <h1>Ashes of the Ember Court</h1>
      <p>The palace is burning, and the Ashen Regent has locked the throne room from inside. You are the last <b>fire-keeper</b>: climb <b>${FLOORS} floors</b> of courtiers, cultists and brass sentries with a deck of ember cards — or join the ash.</p>
      <p><small class="hint">🃏 Play cards with 3 Energy a turn · ⚔ Enemies show their <b>intent</b> above their heads · 🗺 Choose your path on the branching map · 💀 Elites guard relics · 🔥 Rest to heal or upgrade · Keys 1–9 play cards, E ends turn, M opens map</small></p>
      <p><small class="hint">${CARDS.length} cards · ${RELICS.length} relics · ${ENEMIES.length} enemy types · 10 story events · seeded runs</small></p>
      <button class="bigbtn" id="startbtn">Begin the Climb</button>
      <button class="bigbtn" id="howbtn">How to Play</button>
    </div></div></div>`;
  $('#startbtn').onclick = () => { initAudio(); sfx.victory(); startRun(seedFromUrl()); };
  $('#howbtn').onclick = () => overlay(`<h2>How to Play</h2>
    <p>Each turn you draw <b>5 cards</b> and gain <b>3 Energy</b>. Click a card, then click an enemy to strike it. <b>Block</b> absorbs damage but fades next turn.</p>
    <p><b>Vulnerable</b> enemies take +50% attack damage. <b>Weak</b> enemies deal −25%. <b>Poison</b> and <b>Burn</b> tick down each turn. Watch the <b>intent</b> bubble above every enemy: ⚔ attack, 🛡 block, ☠ curse, ↑ buff.</p>
    <p>After each battle, draft 1 of 3 cards. Spend gold in shops, rest at campfires, gamble at events — and reach the <b>Ashen Regent</b> on floor ${FLOORS}.</p>
    <button class="bigbtn" onclick="document.querySelector('#overlay').classList.remove('on')">Got it</button>`);
}
function startRun(seed) {
  run = newRun(seed);
  startedAt = Date.now();
  showMap();
}
// ---------- map ----------
function showMap() {
  combat = null; selectedCard = null;
  renderTopbar();
  const avail = availableNodes(run.map, run.currentNode);
  const availIds = avail.map(n => n.id);
  const { width, height } = layoutMap(run.map, 880, 84);
  const legend = Object.entries(NODE_TYPES).map(([k, v]) => `<span>${v.icon} ${v.label}</span>`).join('');
  $('#screen').innerHTML = `<div class="screen on">
    <div id="maphead">The Burning Palace — <b>choose your path</b> · Floor ${run.floor + 1} of ${FLOORS}</div>
    <div class="legend">${legend}</div>
    <div id="mapwrap"><div id="mapinner" style="width:${width}px;height:${height}px">
      <svg width="${width}" height="${height}" style="position:absolute;inset:0">${mapSvgPaths(run.map, run.currentNode, availIds)}</svg>
      ${run.map.rows.flat().map(n => `<div class="node ${n.type} ${availIds.includes(n.id) ? 'avail' : ''} ${n.done ? 'done' : ''}" data-node="${n.id}" data-tip="Floor ${n.floor + 1}: ${NODE_TYPES[n.type].label}" style="left:${n.x}px;top:${n.y}px">${n.done ? '✓' : NODE_TYPES[n.type].icon}</div>`).join('')}
    </div></div></div>`;
  bindTips();
  document.querySelectorAll('.node.avail').forEach(el => el.onclick = () => { initAudio(); sfx.click(); enterNode(run.map.byId[el.dataset.node]); });
  const wrap = $('#mapwrap');
  const focusY = avail.length ? avail[0].y : height;
  wrap.scrollTop = Math.max(0, focusY - wrap.clientHeight + 160);
}
function enterNode(node) {
  pendingNode = node;
  run.floor = node.floor + 1;
  renderTopbar();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'shop') showShop();
  else if (node.type === 'rest') showRest();
  else if (node.type === 'event') showEvent();
  else if (node.type === 'treasure') showTreasure();
}
function completeNode() {
  if (pendingNode) { pendingNode.done = true; run.currentNode = pendingNode.id; pendingNode = null; }
  if (run.hp <= 0) return showDeath();
  showMap();
}
// ---------- combat ----------
function startCombat(kind) {
  const ids = rollEncounter(run.rng, run.floor, kind);
  const made = newCombat(run, ids, run.rng, kind);
  combat = made.state;
  logLines = [];
  pushEvents(made.events);
  renderCombat();
  if (kind === 'boss') banner('👑 The Ashen Regent 👑');
  else if (kind === 'elite') banner('💀 Elite 💀');
}
function banner(text) {
  let b = $('#banner');
  if (!b) { b = document.createElement('div'); b.id = 'banner'; document.body.appendChild(b); }
  b.textContent = text; b.style.opacity = 1;
  setTimeout(() => b.style.opacity = 0, 1700);
}
function pushEvents(events) {
  for (const e of events) {
    if (e.text) logLines.unshift(e.text);
    if (e.kind === 'dmg' || e.kind === 'hurt' || e.kind === 'heal' || e.kind === 'block') floatNumber(e);
    if (e.kind === 'dmg') sfx.attack();
    if (e.kind === 'hurt' && e.amount) sfx.hurt();
    if (e.kind === 'block') sfx.block();
    if (e.kind === 'poison') sfx.poison();
    if (e.kind === 'burn') sfx.burn();
    if (e.kind === 'kill') sfx.die();
    if (e.kind === 'gold') sfx.gold();
    if (e.kind === 'heal') sfx.heal();
  }
  logLines = logLines.slice(0, 7);
}
function floatNumber(e) {
  const anchor = e.target === 'hero' ? $('#hero') : document.querySelector(`[data-fighter="${e.target}"]`);
  if (!anchor || !e.amount) return;
  const el = document.createElement('div');
  el.className = 'dmgnum' + (e.kind === 'hurt' ? ' hurt' : e.kind === 'heal' ? ' heal' : e.kind === 'block' ? ' blk' : '');
  el.textContent = (e.kind === 'heal' || e.kind === 'block' ? '+' : '-') + e.amount;
  el.style.left = (anchor.offsetLeft + anchor.offsetWidth / 2 - 16 + (Math.random() * 36 - 18)) + 'px';
  el.style.top = (anchor.offsetTop + 6) + 'px';
  $('#arena')?.appendChild(el);
  const canvas = anchor.querySelector('canvas');
  if (canvas && (e.kind === 'dmg' || e.kind === 'hurt')) { canvas.classList.remove('hit'); void canvas.offsetWidth; canvas.classList.add('hit'); }
  setTimeout(() => el.remove(), 1050);
}
function statusChips(who) {
  const chips = [];
  const s = who.statuses;
  if (who.str) chips.push(`<span class="st ${who.str > 0 ? 'good' : 'bad'}">💪 ${who.str > 0 ? '+' : ''}${who.str} Str</span>`);
  if (who.dex) chips.push(`<span class="st ${who.dex > 0 ? 'good' : 'bad'}">🦶 ${who.dex > 0 ? '+' : ''}${who.dex} Dex</span>`);
  if (s.vuln) chips.push(`<span class="st bad">🎯 Vulnerable ${s.vuln}</span>`);
  if (s.weak) chips.push(`<span class="st bad">🪶 Weak ${s.weak}</span>`);
  if (s.poison) chips.push(`<span class="st bad">☠ Poison ${s.poison}</span>`);
  if (s.burn) chips.push(`<span class="st bad">🔥 Burn ${s.burn}</span>`);
  if (who.intangible) chips.push(`<span class="st good">👻 Intangible ${who.intangible}</span>`);
  if (who.thorns) chips.push(`<span class="st good">🌵 Thorns ${who.thorns}</span>`);
  return chips.join('');
}
function fighterHtml(who, isHero) {
  const intent = !isHero && who.hp > 0 ? intentText(who) : null;
  return `<div class="fighter" ${isHero ? 'id="hero"' : `data-fighter="${who.uid}"`}>
    ${intent ? `<div class="intent ${intent.cls}" data-tip="${intent.title}">${intent.icon} ${intent.text}</div>` : ''}
    <div class="bob"><canvas width="${isHero ? 190 : who.tier === 'boss' ? 240 : 185}" height="${isHero ? 210 : who.tier === 'boss' ? 260 : 205}"></canvas></div>
    <div class="fname">${isHero ? 'The Fire-Keeper' : who.name}${who.block ? `<span class="blockchip" data-tip="Block absorbs damage">🛡${who.block}</span>` : ''}</div>
    <div class="fhp"><i style="width:${Math.max(0, who.hp / who.maxHp * 100)}%"></i><span>${who.hp} / ${who.maxHp}</span></div>
    <div class="statuses">${statusChips(who)}</div>
  </div>`;
}
function renderCombat() {
  renderTopbar();
  const p = combat.player;
  run.hp = p.hp;
  const hand = combat.hand;
  $('#screen').innerHTML = `<div class="screen on">
    <div id="arena">
      <div id="log">${logLines.map(l => `<div>${l}</div>`).join('')}</div>
      ${fighterHtml(p, true)}
      <div id="foes">${combat.enemies.map(e => fighterHtml(e, false)).join('')}</div>
    </div>
    <div id="handbar">
      <div id="energy" data-tip="Energy: spend it to play cards"><b>${p.energy}</b><small>/ ${p.maxEnergy} ENERGY</small></div>
      <div class="pile" id="drawpile" data-tip="Draw pile — click to view"><b>${combat.draw.length}</b>Draw</div>
      <div id="hand"></div>
      <div class="pile" id="discardpile" data-tip="Discard pile — click to view"><b>${combat.discard.length}</b>Discard</div>
      <div class="pile" id="exhaustpile" data-tip="Exhaust pile — click to view"><b>${combat.exhaust.length}</b>Exhaust</div>
      <button id="endturn">End Turn ⏭<br><small>[E]</small></button>
    </div></div>`;
  drawFighter($('#hero canvas'), 'hero');
  combat.enemies.forEach(e => {
    const el = document.querySelector(`[data-fighter="${e.uid}"]`);
    drawFighter(el.querySelector('canvas'), e.art, e.hue);
    if (e.hp <= 0) { el.style.opacity = 0.25; el.style.filter = 'grayscale(1)'; }
    el.onclick = () => { if (selectedCard) tryPlay(selectedCard, e.uid); };
    el.style.cursor = selectedCard ? 'crosshair' : 'default';
  });
  const handEl = $('#hand');
  const n = hand.length;
  hand.forEach((card, i) => {
    const playable = canPlay(combat, card);
    const el = cardEl(card, { unplayable: !playable, selected: selectedCard === card.uid, key: i + 1 <= 9 ? i + 1 : '' });
    const rot = (i - (n - 1) / 2) * 4.2, lift = Math.abs(i - (n - 1) / 2) * 7;
    el.style.transform = `rotate(${rot}deg) translateY(${lift}px)`;
    el.style.marginLeft = i ? '-26px' : '0';
    el.style.zIndex = i + 1;
    el.onclick = () => {
      initAudio();
      if (!playable) { sfx.click(); return; }
      if (needsTarget(card) && living(combat).length > 1) {
        selectedCard = selectedCard === card.uid ? null : card.uid;
        renderCombat();
      } else tryPlay(card.uid, living(combat)[0]?.uid);
    };
    handEl.appendChild(el);
  });
  $('#endturn').onclick = doEndTurn;
  $('#drawpile').onclick = () => showCardGrid('Draw Pile', combat.draw);
  $('#discardpile').onclick = () => showCardGrid('Discard Pile', combat.discard);
  $('#exhaustpile').onclick = () => showCardGrid('Exhaust Pile', combat.exhaust);
  bindTips();
  if (combat.over) setTimeout(finishCombat, 900);
}
function tryPlay(cardUid, targetUid) {
  selectedCard = null;
  run.cardsPlayed++;
  sfx.card();
  pushEvents(playCard(combat, cardUid, targetUid));
  renderCombat();
}
function doEndTurn() {
  if (!combat || combat.over) return;
  selectedCard = null;
  sfx.turn();
  pushEvents(endTurn(combat));
  renderCombat();
}
function drinkPotion(i) {
  const potion = run.potions[i];
  if (!potion || !combat || combat.over) return;
  run.potions[i] = null;
  pushEvents(usePotion(combat, potion, living(combat)[0]?.uid));
  renderCombat();
}
function finishCombat() {
  run.hp = combat.player.hp;
  run.kills += combat.kills;
  if (!combat.won) return showDeath();
  let { gold } = combatRewards(combat);
  if (run.pendingGoldBonus) { gold += run.pendingGoldBonus; run.pendingGoldBonus = 0; }
  run.gold += gold; run.goldEarned += gold;
  const healEnd = run.relics.includes('burning_blood') ? 6 : 0;
  if (healEnd) run.hp = Math.min(run.maxHp, run.hp + healEnd);
  sfx.victory();
  const isBoss = combat.kind === 'boss';
  const relic = combat.kind === 'elite' || isBoss ? rollRelic(run.rng, run.relics, combat.kind) : null;
  if (relic) run.relics.push(relic.id);
  const potion = run.rng.chance(0.4) ? run.rng.pick(POTIONS) : null;
  const slot = run.potions.indexOf(null);
  if (potion && slot >= 0) run.potions[slot] = potion;
  if (isBoss) return showVictory();
  const rewards = rollCardRewards(run.rng, 3, combat.kind === 'elite' ? 10 : 0);
  const ov = overlay(`<h2>Victory!</h2>
    <p>🪙 +${gold} Gold ${healEnd ? `· 🩸 Burning Blood heals ${healEnd}` : ''} ${relic ? `· ${relic.icon} <b>${relic.name}</b> — ${relic.text}` : ''} ${potion && slot >= 0 ? `· ${potion.icon} ${potion.name}` : ''}</p>
    <p>Choose a card for your deck:</p><div class="choices"></div>
    <button class="bigbtn" id="skipreward">Skip</button>`);
  const box = ov.querySelector('.choices');
  for (const card of rewards) {
    const el = cardEl(card);
    el.onclick = () => { run.deck.push(card); sfx.gold(); closeOverlay(); completeNode(); };
    box.appendChild(el);
  }
  ov.querySelector('#skipreward').onclick = () => { closeOverlay(); completeNode(); };
  renderTopbar();
}
// ---------- shop / rest / event / treasure ----------
function showShop() {
  renderTopbar();
  const cards = rollCardRewards(run.rng, 5, 4).map(c => ({ card: c, price: cardDef(c).rarity === 'rare' ? run.rng.int(140, 180) : cardDef(c).rarity === 'uncommon' ? run.rng.int(68, 92) : run.rng.int(45, 65) }));
  const relic = rollRelic(run.rng, run.relics, 'shop');
  const relicPrice = relic ? relicShopPrice(run.rng, relic) : 0;
  const potions = [run.rng.pick(POTIONS), run.rng.pick(POTIONS)].map(p => ({ potion: p, price: run.rng.int(48, 68) }));
  let removalPrice = 75;
  const draw = () => {
    const ov = overlay(`<h2>🪙 The Ember Merchant</h2><p>"Everything must go, keeper. The palace insists." You have <b>${run.gold} Gold</b>.</p>
      <div class="choices" id="shopcards"></div>
      <div class="choices" id="shopmisc"></div>
      <button class="bigbtn" id="leaveshop">Leave Shop</button>`);
    const box = ov.querySelector('#shopcards');
    for (const item of cards) {
      const wrap = document.createElement('div'); wrap.className = 'shopitem';
      wrap.appendChild(cardEl(item.card, { unplayable: run.gold < item.price }));
      const price = document.createElement('div'); price.className = 'price'; price.textContent = item.sold ? 'SOLD' : `🪙 ${item.price}`;
      wrap.appendChild(price);
      if (!item.sold) wrap.onclick = () => { if (run.gold >= item.price) { run.gold -= item.price; item.sold = true; run.deck.push(item.card); sfx.gold(); renderTopbar(); draw(); } };
      box.appendChild(wrap);
    }
    const misc = ov.querySelector('#shopmisc');
    if (relic && !relic.sold) {
      const b = document.createElement('button'); b.className = 'bigbtn';
      b.innerHTML = `${relic.icon} ${relic.name} — 🪙 ${relicPrice}<br><small>${relic.text}</small>`;
      b.onclick = () => { if (run.gold >= relicPrice) { run.gold -= relicPrice; relic.sold = true; run.relics.push(relic.id); sfx.gold(); renderTopbar(); draw(); } };
      misc.appendChild(b);
    }
    for (const item of potions) {
      if (item.sold) continue;
      const b = document.createElement('button'); b.className = 'bigbtn';
      b.innerHTML = `${item.potion.icon} ${item.potion.name} — 🪙 ${item.price}<br><small>${item.potion.text}</small>`;
      b.onclick = () => { const slot = run.potions.indexOf(null); if (run.gold >= item.price && slot >= 0) { run.gold -= item.price; item.sold = true; run.potions[slot] = item.potion; sfx.gold(); renderTopbar(); draw(); } };
      misc.appendChild(b);
    }
    const rm = document.createElement('button'); rm.className = 'bigbtn';
    rm.innerHTML = `🗑 Card Removal — 🪙 ${removalPrice}<br><small>Remove a card from your deck</small>`;
    rm.onclick = () => { if (run.gold >= removalPrice) showCardGrid('Remove a card', run.deck, card => { run.gold -= removalPrice; removalPrice += 25; run.deck = run.deck.filter(c => c !== card); renderTopbar(); draw(); }); };
    misc.appendChild(rm);
    ov.querySelector('#leaveshop').onclick = () => { closeOverlay(); completeNode(); };
  };
  draw();
}
function showRest() {
  renderTopbar();
  const healAmt = Math.floor(run.maxHp * 0.3);
  const ov = overlay(`<h2>🔥 Rest Site</h2><p>A campfire in a marble hall. The flames here are friendly, for once.</p>
    <button class="bigbtn" id="restheal">Rest — heal ${healAmt} HP</button>
    <button class="bigbtn" id="restsmith">Smith — upgrade a card</button>`);
  ov.querySelector('#restheal').onclick = () => { run.hp = Math.min(run.maxHp, run.hp + healAmt); sfx.heal(); closeOverlay(); completeNode(); };
  ov.querySelector('#restsmith').onclick = () => {
    showCardGrid('Upgrade a card', run.deck.filter(c => !c.upgraded), card => { card.upgraded = true; sfx.gold(); completeNode(); });
  };
}
function showTreasure() {
  const gold = run.rng.int(60, 110);
  const relic = rollRelic(run.rng, run.relics, 'treasure');
  run.gold += gold; run.goldEarned += gold;
  if (relic) run.relics.push(relic.id);
  sfx.gold(); renderTopbar();
  const ov = overlay(`<h2>💎 Treasure Room</h2><div style="font-size:64px">🧰</div>
    <p>The chest holds <b>🪙 ${gold} Gold</b>${relic ? ` and ${relic.icon} <b>${relic.name}</b> — ${relic.text}` : ''}.</p>
    <button class="bigbtn" id="taketreasure">Take It</button>`);
  ov.querySelector('#taketreasure').onclick = () => { closeOverlay(); completeNode(); };
}
function showEvent() {
  renderTopbar();
  const ev = run.rng.pick(EVENTS);
  const ov = overlay(`<div style="font-size:56px">${ev.art}</div><h2>${ev.title}</h2><p>${ev.text}</p><div id="evchoices"></div>`);
  const box = ov.querySelector('#evchoices');
  for (const choice of ev.choices) {
    const b = document.createElement('button'); b.className = 'bigbtn'; b.style.display = 'block'; b.style.margin = '10px auto';
    b.textContent = choice.label;
    if (choice.needGold && run.gold < choice.needGold) { b.disabled = true; b.style.opacity = 0.45; }
    b.onclick = () => applyEventFx(choice.fx);
    box.appendChild(b);
  }
}
function applyEventFx(fx) {
  const notes = [];
  if (fx.gold) { run.gold = Math.max(0, run.gold + fx.gold); if (fx.gold > 0) run.goldEarned += fx.gold; notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} Gold`); }
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); notes.push(`healed ${fx.heal}`); sfx.heal(); }
  if (fx.dmg) { run.hp -= fx.dmg; notes.push(`took ${fx.dmg} damage`); sfx.hurt(); }
  if (fx.maxHp) { run.maxHp += fx.maxHp; run.hp = Math.min(run.maxHp, run.hp + Math.max(0, fx.maxHp)); notes.push(`${fx.maxHp > 0 ? '+' : ''}${fx.maxHp} max HP`); }
  if (fx.runStr) { run.runStr += fx.runStr; notes.push('+1 Strength every combat'); }
  if (fx.relic) { const r = rollRelic(run.rng, run.relics, 'event'); if (r) { run.relics.push(r.id); notes.push(`${r.icon} ${r.name}`); } }
  if (fx.rareCard) { const pool = REWARD_POOL.filter(c => c.rarity === 'rare'); const c = makeCard(run.rng.pick(pool).id); run.deck.push(c); notes.push(`gained ${cardName(c)}`); }
  if (fx.cards) for (let i = 0; i < fx.cards; i++) { const c = rollCardRewards(run.rng, 1)[0]; run.deck.push(c); notes.push(`gained ${cardName(c)}`); }
  if (fx.upgradeRandom) { const pool = run.deck.filter(c => !c.upgraded); if (pool.length) { const c = run.rng.pick(pool); c.upgraded = true; notes.push(`upgraded ${cardName(c)}`); } }
  if (fx.removeRandom && run.deck.length > 5) { const c = run.rng.pick(run.deck); run.deck = run.deck.filter(x => x !== c); notes.push(`removed ${cardName(c)}`); }
  if (fx.duplicateRandom) { const c = run.rng.pick(run.deck); run.deck.push(makeCard(c.id, c.upgraded)); notes.push(`duplicated ${cardName(c)}`); }
  if (fx.potions) for (let i = 0; i < fx.potions; i++) { const slot = run.potions.indexOf(null); if (slot >= 0) { run.potions[slot] = run.rng.pick(POTIONS); notes.push('gained a potion'); } }
  if (fx.gamble) { run.gold -= fx.gamble; if (run.rng.chance(0.5)) { run.gold += fx.gamble * 3; notes.push(`the dice love you: +${fx.gamble * 3} Gold`); sfx.gold(); } else notes.push('the dice take your gold'); }
  if (fx.gambleHp) { if (run.rng.chance(0.5)) { run.hp = Math.min(run.maxHp, run.hp + 20); notes.push('healed 20'); } else { run.hp -= 12; notes.push('took 12 damage'); } }
  renderTopbar();
  if (fx.fightElite) { closeOverlay(); run.pendingGoldBonus = fx.goldOnWin || 0; startCombat('elite'); return; }
  const ov = overlay(`<h2>❓</h2><p>${notes.length ? notes.join(' · ') : 'You walk on, embers crunching underfoot.'}</p><button class="bigbtn" id="evdone">Continue</button>`);
  ov.querySelector('#evdone').onclick = () => { closeOverlay(); completeNode(); };
}
// ---------- end screens ----------
function runStats() {
  const mins = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
  return `<div class="statgrid">
    <div><b>${run.floor}</b>Floor reached</div>
    <div><b>${run.kills}</b>Enemies slain</div>
    <div><b>${run.deck.length}</b>Cards in deck</div>
    <div><b>${run.relics.length}</b>Relics</div>
    <div><b>${run.goldEarned}</b>Gold earned</div>
    <div><b>${mins}m</b>Run time</div></div>
    <p><small class="hint">Seed ${run.seed} — share it to replay this exact palace.</small></p>`;
}
function showVictory() {
  sfx.victory(); renderTopbar();
  overlay(`<div style="font-size:60px">👑🔥🏆</div><h1>The Court Is Yours</h1>
    <p>The Ashen Regent crumbles to cinders. Dawn breaks over a palace that is merely <i>mostly</i> on fire. The fire-keeper hangs up the lantern — until the next seed.</p>
    ${runStats()}<button class="bigbtn" id="again">Climb Again</button>`);
  $('#again').onclick = () => { closeOverlay(); showTitle(); };
}
function showDeath() {
  sfx.defeat(); renderTopbar();
  overlay(`<div style="font-size:60px">💀</div><h1>Joined the Ash</h1>
    <p>On floor ${run.floor} of ${FLOORS}, the fire goes out. Somewhere above, the Regent laughs like a collapsing roof.</p>
    ${runStats()}<button class="bigbtn" id="again">Try Another Seed</button>`);
  $('#again').onclick = () => { closeOverlay(); showTitle(); };
}
// ---------- keyboard + backdrop ----------
document.addEventListener('keydown', e => {
  if (!combat || combat.over) return;
  if (e.key >= '1' && e.key <= '9') {
    const card = combat.hand[+e.key - 1];
    if (card && canPlay(combat, card)) {
      if (needsTarget(card) && living(combat).length > 1) { selectedCard = card.uid; renderCombat(); }
      else tryPlay(card.uid, living(combat)[0]?.uid);
    }
  } else if (e.key === 'e' || e.key === 'E' || e.key === ' ') { e.preventDefault(); doEndTurn(); }
  else if (e.key === 'm' || e.key === 'M') showCardGrid('Your Deck', run.deck);
});
function animateBackdrop() {
  const canvas = $('#bg'), ctx = canvas.getContext('2d');
  const frame = t => { drawBackdrop(ctx, canvas.width, canvas.height, SHOT ? 4000 : t); if (!SHOT) requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}
// ---------- deterministic screenshot staging ----------
function stageShot() {
  startRun(params.get('seed') || '1');
  if (SHOT === 'start') { showTitle(); return; }
  if (SHOT === 'map') {
    // walk a few floors so the path and choices read clearly
    let node = run.map.rows[0][1] || run.map.rows[0][0];
    for (let i = 0; i < 5; i++) { node.done = true; run.currentNode = node.id; run.floor = node.floor + 1; node = run.map.byId[node.next[0]]; }
    run.gold = 214; run.hp = 58; run.relics = ['burning_blood', 'vajra', 'lantern', 'kunai'];
    run.potions = [POTIONS[0], POTIONS[3], null];
    showMap();
    return;
  }
  if (SHOT === 'play' || SHOT === 'reward' || SHOT === 'end') {
    run.floor = 9; run.gold = 186; run.hp = 52;
    run.relics = ['burning_blood', 'vajra', 'anchor', 'kunai', 'happy_flower'];
    run.potions = [POTIONS[0], POTIONS[1], null];
    run.deck = [...starterDeck(), makeCard('slash'), makeCard('twin'), makeCard('uppercut', true), makeCard('backflip'), makeCard('noxious'), makeCard('flurry'), makeCard('terror'), makeCard('immolate'), makeCard('footwork'), makeCard('catalyst')];
    const made = newCombat(run, ['chosen', 'knight', 'mage'], run.rng, 'battle');
    combat = made.state;
    combat.turn = 3;
    combat.player.energy = 2; combat.player.block = 11; combat.player.str = 2;
    combat.enemies[0].hp = 54; combat.enemies[0].statuses.poison = 5; combat.enemies[0].statuses.vuln = 2;
    combat.enemies[1].hp = 61; combat.enemies[1].block = 12; combat.enemies[1].moveIdx = 0;
    combat.enemies[2].hp = 38; combat.enemies[2].statuses.burn = 4; combat.enemies[2].moveIdx = 0;
    combat.hand = [makeCard('uppercut', true), makeCard('slash'), makeCard('backflip'), makeCard('terror'), makeCard('flurry')];
    combat.draw = run.deck.slice(0, 9); combat.discard = run.deck.slice(9, 13); combat.exhaust = [makeCard('kindle')];
    logLines = ['— Turn 3: draw 5, 2 Energy —', 'You play Noxious Fumes.', 'The Chosen is Poisoned (5).', 'Charred Knight gains 12 Block.', 'Pyre Mage Burns (4).'];
    pendingNode = run.map.rows[8][0];
    if (SHOT === 'play') { renderCombat(); return; }
    if (SHOT === 'end') {
      run.floor = 15; run.kills = 47; run.goldEarned = 912; run.hp = 23;
      run.relics = ['burning_blood', 'vajra', 'anchor', 'kunai', 'happy_flower', 'torii', 'dead_branch'];
      renderCombat(); showVictory(); return;
    }
    // reward
    combat.enemies.forEach(e => e.hp = 0); combat.over = true; combat.won = true; combat.kind = 'elite';
    renderCombat(); finishCombat(); return;
  }
  showTitle();
}
animateBackdrop();
if (SHOT) stageShot(); else showTitle();
