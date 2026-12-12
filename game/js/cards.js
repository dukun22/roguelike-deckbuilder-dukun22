// The 64 cards of the Ember Court. fx keys drive combat.js; `u` holds upgraded values.
// type: atk | skl | pow. rarity: common | uncommon | rare | starter.
const C = (id, name, cost, type, rarity, text, fx, u, art) => ({ id, name, cost, type, rarity, text, fx, u: u || {}, art: art || type });
export const CARDS = [
  // ---- starter deck ----
  C('strike', 'Ember Strike', 1, 'atk', 'starter', 'Deal {dmg} damage.', { dmg: 6 }, { dmg: 9 }, 'flame'),
  C('defend', 'Ashen Guard', 1, 'skl', 'starter', 'Gain {block} Block.', { block: 5 }, { block: 8 }, 'shield'),
  C('kindle', 'Kindle', 0, 'skl', 'starter', 'Gain {energy} Energy. <span class="kw">Exhaust</span>.', { energy: 1, exhaust: 1 }, { energy: 2 }, 'spark'),
  // ---- common attacks ----
  C('slash', 'Cinder Slash', 1, 'atk', 'common', 'Deal {dmg} damage. Apply {burn} Burn.', { dmg: 7, burn: 2 }, { dmg: 10, burn: 3 }, 'flame'),
  C('twin', 'Twin Sparks', 1, 'atk', 'common', 'Deal {dmg} damage {hits} times.', { dmg: 4, hits: 2 }, { dmg: 5, hits: 2 }, 'spark'),
  C('heavy', 'Falling Beam', 2, 'atk', 'common', 'Deal {dmg} damage.', { dmg: 14 }, { dmg: 19 }, 'beam'),
  C('sweep', 'Hearth Sweep', 1, 'atk', 'common', 'Deal {dmg} damage to ALL enemies.', { dmg: 5, aoe: 1 }, { dmg: 8, aoe: 1 }, 'wave'),
  C('jab', 'Quick Jab', 0, 'atk', 'common', 'Deal {dmg} damage.', { dmg: 4 }, { dmg: 6 }, 'dagger'),
  C('poison_dart', 'Venom Dart', 1, 'atk', 'common', 'Deal {dmg} damage. Apply {poison} Poison.', { dmg: 3, poison: 4 }, { dmg: 5, poison: 6 }, 'venom'),
  C('headbutt', 'Censer Swing', 1, 'atk', 'common', 'Deal {dmg} damage. Apply {vuln} Vulnerable.', { dmg: 8, vuln: 1 }, { dmg: 11, vuln: 2 }, 'censer'),
  C('pommel', 'Pommel of Coals', 1, 'atk', 'common', 'Deal {dmg} damage. Draw {draw} card.', { dmg: 6, draw: 1 }, { dmg: 8, draw: 2 }, 'sword'),
  C('reckless', 'Reckless Blaze', 1, 'atk', 'common', 'Deal {dmg} damage. Take {selfDmg} damage.', { dmg: 13, selfDmg: 3 }, { dmg: 18, selfDmg: 3 }, 'flame'),
  C('ember_rain', 'Ember Rain', 2, 'atk', 'common', 'Deal {dmg} damage to ALL enemies. Apply {burn} Burn to ALL.', { dmg: 6, aoe: 1, burn: 2 }, { dmg: 9, aoe: 1, burn: 3 }, 'rain'),
  C('lunge', 'Soot Lunge', 1, 'atk', 'common', 'Deal {dmg} damage. Gain {block} Block.', { dmg: 7, block: 4 }, { dmg: 10, block: 6 }, 'dagger'),
  // ---- common skills ----
  C('brace', 'Brace', 1, 'skl', 'common', 'Gain {block} Block. Draw {draw} card.', { block: 6, draw: 1 }, { block: 9, draw: 1 }, 'shield'),
  C('shrug', 'Shrug It Off', 1, 'skl', 'common', 'Gain {block} Block. Draw {draw} card. <span class="kw">Ethereal</span>.', { block: 9, draw: 1, ethereal: 1 }, { block: 13, draw: 1 }, 'shield'),
  C('trip', 'Trip the Courtier', 0, 'skl', 'common', 'Apply {vuln} Vulnerable and {weak} Weak.', { vuln: 1, weak: 1 }, { vuln: 2, weak: 2 }, 'trip'),
  C('bandage', 'Cool Compress', 1, 'skl', 'common', 'Heal {heal} HP. <span class="kw">Exhaust</span>.', { heal: 6, exhaust: 1 }, { heal: 10 }, 'heal'),
  C('plan', 'Court Intrigue', 0, 'skl', 'common', 'Draw {draw} cards. <span class="kw">Exhaust</span>.', { draw: 2, exhaust: 1 }, { draw: 3 }, 'scroll'),
  C('wall', 'Wall of Cinders', 2, 'skl', 'common', 'Gain {block} Block.', { block: 14 }, { block: 19 }, 'wall'),
  C('duck', 'Duck and Weave', 1, 'skl', 'common', 'Gain {block} Block. Apply {weak} Weak.', { block: 5, weak: 2 }, { block: 7, weak: 3 }, 'feather'),
  C('stoke', 'Stoke the Fire', 1, 'skl', 'common', 'Gain {strength} Strength. <span class="kw">Exhaust</span>.', { strength: 2, exhaust: 1 }, { strength: 3 }, 'flame'),
  C('poison_cloud', 'Ash Cloud', 1, 'skl', 'common', 'Apply {poison} Poison to ALL enemies.', { poison: 3, aoe: 1 }, { poison: 5, aoe: 1 }, 'cloud'),
  C('second_wind', 'Second Wind', 1, 'skl', 'common', 'Gain {block} Block for each card in hand.', { blockPerHand: 2 }, { blockPerHand: 3 }, 'wind'),
  // ---- uncommon attacks ----
  C('flurry', 'Flurry of Sparks', 2, 'atk', 'uncommon', 'Deal {dmg} damage {hits} times.', { dmg: 3, hits: 4 }, { dmg: 4, hits: 4 }, 'spark'),
  C('execute', 'Executioner', 2, 'atk', 'uncommon', 'Deal {dmg} damage. Double if the enemy is Vulnerable.', { dmg: 11, execute: 1 }, { dmg: 15, execute: 1 }, 'axe'),
  C('uppercut', 'Uppercut', 2, 'atk', 'uncommon', 'Deal {dmg} damage. Apply {weak} Weak and {vuln} Vulnerable.', { dmg: 12, weak: 1, vuln: 1 }, { dmg: 15, weak: 2, vuln: 2 }, 'fist'),
  C('sear', 'Searing Brand', 1, 'atk', 'uncommon', 'Deal {dmg} damage. Apply {burn} Burn. <span class="kw">Exhaust</span>.', { dmg: 9, burn: 5, exhaust: 1 }, { dmg: 13, burn: 7 }, 'brand'),
  C('shiv_storm', 'Shiv Storm', 1, 'atk', 'uncommon', 'Add {shivs} Shivs to your hand.', { shivs: 3 }, { shivs: 4 }, 'dagger'),
  C('shiv', 'Shiv', 0, 'atk', 'uncommon', 'Deal {dmg} damage. <span class="kw">Exhaust</span>.', { dmg: 4, exhaust: 1 }, { dmg: 6 }, 'dagger'),
  C('carnage', 'Carnage', 2, 'atk', 'uncommon', 'Deal {dmg} damage. <span class="kw">Ethereal</span>.', { dmg: 20, ethereal: 1 }, { dmg: 27 }, 'axe'),
  C('bloodletting', 'Blood for Embers', 0, 'skl', 'uncommon', 'Take {selfDmg} damage. Gain {energy} Energy.', { selfDmg: 3, energy: 2 }, { selfDmg: 3, energy: 3 }, 'blood'),
  C('demon_form', 'Heart of the Hearth', 3, 'pow', 'uncommon', 'At the start of your turn, gain {strength} Strength.', { perTurnStrength: 2 }, { perTurnStrength: 3 }, 'heart'),
  C('metallicize', 'Iron Skin', 1, 'pow', 'uncommon', 'At the end of your turn, gain {block} Block.', { perTurnBlock: 3 }, { perTurnBlock: 5 }, 'shield'),
  C('noxious', 'Noxious Fumes', 1, 'pow', 'uncommon', 'At the start of your turn, apply {poison} Poison to ALL enemies.', { perTurnPoison: 2 }, { perTurnPoison: 3 }, 'cloud'),
  C('inflame', 'Inflame', 1, 'pow', 'uncommon', 'Gain {strength} Strength.', { strength: 2 }, { strength: 3 }, 'flame'),
  C('footwork', 'Footwork', 1, 'pow', 'uncommon', 'Gain {dex} Dexterity.', { dex: 2 }, { dex: 3 }, 'feather'),
  C('adrenaline', 'Adrenaline', 0, 'skl', 'uncommon', 'Gain {energy} Energy. Draw {draw} cards. <span class="kw">Exhaust</span>.', { energy: 1, draw: 2, exhaust: 1 }, { energy: 2, draw: 2 }, 'spark'),
  C('backflip', 'Backflip', 1, 'skl', 'uncommon', 'Gain {block} Block. Draw {draw} cards.', { block: 5, draw: 2 }, { block: 7, draw: 2 }, 'feather'),
  C('leg_sweep', 'Leg Sweep', 2, 'skl', 'uncommon', 'Apply {weak} Weak. Gain {block} Block.', { weak: 2, block: 11 }, { weak: 3, block: 14 }, 'trip'),
  C('terror', 'Terror of the Court', 1, 'skl', 'uncommon', 'Apply {vuln} Vulnerable. <span class="kw">Exhaust</span>.', { vuln: 3, exhaust: 1 }, { vuln: 4 }, 'mask'),
  C('catalyst', 'Catalyst', 1, 'skl', 'uncommon', 'Double the enemy\'s Poison.', { doublePoison: 1 }, { doublePoison: 1, draw: 1 }, 'venom'),
  C('corpse_explosion', 'Corpse Explosion', 2, 'skl', 'uncommon', 'Apply {poison} Poison. When this enemy dies, it explodes for its max HP to ALL others.', { poison: 6, corpse: 1 }, { poison: 9, corpse: 1 }, 'skull'),
  C('immolate', 'Immolate', 2, 'atk', 'uncommon', 'Deal {dmg} damage to ALL enemies. Add a Burn to your discard pile.', { dmg: 16, aoe: 1, addBurn: 1 }, { dmg: 21, aoe: 1, addBurn: 1 }, 'wave'),
  C('burn_status', 'Burn', 0, 'skl', 'uncommon', '<span class="kw">Unplayable</span>. At the end of your turn, take {selfDmg} damage.', { unplayable: 1, endTurnSelfDmg: 2 }, {}, 'flame'),
  // ---- rare ----
  C('bludgeon', 'The Bell Hammer', 3, 'atk', 'rare', 'Deal {dmg} damage.', { dmg: 32 }, { dmg: 42 }, 'hammer'),
  C('fiend_fire', 'Fiend Fire', 2, 'atk', 'rare', 'Exhaust your hand. Deal {dmg} damage for each card Exhausted.', { dmg: 7, fiendFire: 1 }, { dmg: 10, fiendFire: 1 }, 'flame'),
  C('limit_break', 'Limit Break', 1, 'skl', 'rare', 'Double your Strength. <span class="kw">Exhaust</span>.', { doubleStrength: 1, exhaust: 1 }, { doubleStrength: 1 }, 'fist'),
  C('offering', 'Offering', 0, 'skl', 'rare', 'Take {selfDmg} damage. Gain {energy} Energy. Draw {draw} cards. <span class="kw">Exhaust</span>.', { selfDmg: 6, energy: 2, draw: 3, exhaust: 1 }, { selfDmg: 6, energy: 2, draw: 5 }, 'blood'),
  C('impervious', 'Impervious', 2, 'skl', 'rare', 'Gain {block} Block. <span class="kw">Exhaust</span>.', { block: 30, exhaust: 1 }, { block: 40 }, 'wall'),
  C('barricade', 'Barricade', 3, 'pow', 'rare', 'Block is not removed at the start of your turn.', { barricade: 1 }, { barricade: 1, costDown: 1 }, 'wall'),
  C('juggernaut', 'Juggernaut', 2, 'pow', 'rare', 'Whenever you gain Block, deal {dmg} damage to a random enemy.', { juggernaut: 5, dmg: 5 }, { juggernaut: 7, dmg: 7 }, 'hammer'),
  C('wraith_form', 'Wraith Form', 3, 'pow', 'rare', 'Gain {intangible} Intangible. Lose {dexLoss} Dexterity each turn.', { intangible: 2, dexLoss: 1 }, { intangible: 3, dexLoss: 1 }, 'mask'),
  C('nightmare', 'Nightmare', 3, 'skl', 'rare', 'Choose a card. Next turn, add {copies} copies of it to your hand. <span class="kw">Exhaust</span>.', { copies: 3, exhaust: 1, nightmare: 1 }, { copies: 3 }, 'mask'),
  C('thousand_cuts', 'Thousand Cuts', 2, 'pow', 'rare', 'Whenever you play a card, deal {dmg} damage to ALL enemies.', { thousandCuts: 1, dmg: 1 }, { thousandCuts: 2, dmg: 2 }, 'dagger'),
  C('burst', 'Burst', 1, 'skl', 'rare', 'Your next {skills} Skills this turn are played twice.', { skills: 1, burst: 1 }, { skills: 2, burst: 1 }, 'spark'),
  C('die_die', 'Die Die Die', 1, 'atk', 'rare', 'Deal {dmg} damage to ALL enemies. <span class="kw">Exhaust</span>.', { dmg: 13, aoe: 1, exhaust: 1 }, { dmg: 17, aoe: 1 }, 'skull'),
  C('phoenix', 'Phoenix Heart', 2, 'pow', 'rare', 'When you would die, heal {heal} HP instead. <span class="kw">Exhaust</span> after use.', { phoenix: 1, heal: 25 }, { phoenix: 1, heal: 40 }, 'heart'),
  C('golden_touch', 'Golden Touch', 1, 'atk', 'rare', 'Deal {dmg} damage. Gain {gold} Gold. <span class="kw">Exhaust</span>.', { dmg: 10, gold: 25, exhaust: 1 }, { dmg: 14, gold: 40 }, 'coin'),
  C('storm_of_steel', 'Storm of Steel', 1, 'skl', 'rare', 'Discard your hand. Add a Shiv for each card discarded.', { stormSteel: 1 }, { stormSteel: 1, draw: 1 }, 'dagger'),
  C('grand_finale', 'Grand Finale', 0, 'atk', 'rare', 'Can only be played if your draw pile is empty. Deal {dmg} damage to ALL enemies.', { dmg: 50, aoe: 1, finale: 1 }, { dmg: 60, aoe: 1, finale: 1 }, 'wave'),
  C('demon_pact', 'Demon Pact', 2, 'pow', 'rare', 'At the start of your turn, draw {draw} extra cards and take {selfDmg} damage.', { perTurnDraw: 2, perTurnSelfDmg: 2, draw: 2, selfDmg: 2 }, { perTurnDraw: 3, perTurnSelfDmg: 2, draw: 3, selfDmg: 2 }, 'scroll'),
  C('ember_crown', 'Ember Crown', 2, 'pow', 'rare', 'Gain {energy} Energy at the start of each turn. Take {selfDmg} damage at the end of each turn.', { perTurnEnergy: 1, energy: 1, perTurnSelfDmg: 3, selfDmg: 3 }, { perTurnEnergy: 1, energy: 1, perTurnSelfDmg: 2, selfDmg: 2 }, 'crown'),
  C('ember_shield', 'Ember Shield', 1, 'skl', 'uncommon', 'Gain {block} Block. Apply {burn} Burn to ALL enemies.', { block: 7, burn: 2, aoe: 1 }, { block: 10, burn: 3, aoe: 1 }, 'shield'),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const REWARD_POOL = CARDS.filter(c => ['common', 'uncommon', 'rare'].includes(c.rarity) && !['shiv', 'burn_status'].includes(c.id));
export function makeCard(id, upgraded = false) {
  const base = CARD_BY_ID[id];
  return { uid: Math.random().toString(36).slice(2, 9), id, upgraded };
}
export function cardDef(card) { return CARD_BY_ID[card.id]; }
export function cardFx(card) {
  const def = cardDef(card);
  return card.upgraded ? { ...def.fx, ...def.u } : { ...def.fx };
}
export function cardCost(card) {
  const def = cardDef(card), fx = cardFx(card);
  return Math.max(0, def.cost - (fx.costDown || 0));
}
export function cardName(card) { return cardDef(card).name + (card.upgraded ? '+' : ''); }
export function cardText(card) {
  const fx = cardFx(card);
  return cardDef(card).text.replace(/\{(\w+)\}/g, (_, k) => `<b>${fx[k] ?? ''}</b>`);
}
export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(makeCard('strike'));
  for (let i = 0; i < 4; i++) deck.push(makeCard('defend'));
  deck.push(makeCard('kindle'));
  return deck;
}
export function rollCardRewards(rng, count = 3, rareBoost = 0) {
  const out = [], seen = new Set();
  while (out.length < count) {
    const rarity = rng.weighted([['common', 60], ['uncommon', 32], ['rare', 8 + rareBoost]]);
    const pool = REWARD_POOL.filter(c => c.rarity === rarity && !seen.has(c.id));
    if (!pool.length) continue;
    const card = rng.pick(pool);
    seen.add(card.id);
    out.push(makeCard(card.id, rng.chance(0.12)));
  }
  return out;
}
