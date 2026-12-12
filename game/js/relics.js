// 22 relics of the Ember Court, each with a real hook in combat.js / main.js.
const R = (id, name, icon, rarity, text, fx) => ({ id, name, icon, rarity, text, fx });
export const RELICS = [
  R('burning_blood', 'Burning Blood', '🩸', 'starter', 'At the end of combat, heal 6 HP.', { endCombatHeal: 6 }),
  R('vajra', 'Vajra', '⚡', 'common', 'Start each combat with 1 Strength.', { startStr: 1 }),
  R('anchor', 'Anchor', '⚓', 'common', 'Start each combat with 10 Block.', { startBlock: 10 }),
  R('bag_marbles', 'Bag of Marbles', '🔮', 'common', 'At the start of combat, apply 1 Vulnerable to ALL enemies.', { startVulnAll: 1 }),
  R('blood_vial', 'Blood Vial', '🧪', 'common', 'At the start of combat, heal 2 HP.', { startHeal: 2 }),
  R('bronze_scales', 'Bronze Scales', '🐉', 'common', 'Start each combat with 3 Thorns.', { thorns: 3 }),
  R('lantern', 'Lantern', '🏮', 'common', 'Gain 1 Energy on the first turn of combat.', { firstTurnEnergy: 1 }),
  R('oddly_smooth', 'Oddly Smooth Stone', '🪨', 'common', 'Start each combat with 1 Dexterity.', { startDex: 1 }),
  R('pen_nib', 'Pen Nib', '🖋', 'common', 'Every 10th Attack you play deals double damage.', { penNib: 1 }),
  R('prayer_wheel', 'Prayer Wheel', '☸', 'common', 'Normal enemies drop 15 extra Gold.', { extraGold: 15 }),
  R('akabeko', 'Akabeko', '🐂', 'uncommon', 'Your first Attack each combat deals 8 extra damage.', { firstAtkBonus: 8 }),
  R('horn_cleat', 'Horn Cleat', '👢', 'uncommon', 'Gain 14 Block on turn 2 of combat.', { turn2Block: 14 }),
  R('kunai', 'Kunai', '🗡', 'uncommon', 'Every 3 Attacks in a turn, gain 1 Dexterity.', { kunai: 1 }),
  R('shuriken', 'Shuriken', '✦', 'uncommon', 'Every 3 Attacks in a turn, gain 1 Strength.', { shuriken: 1 }),
  R('ornamental_fan', 'Ornamental Fan', '🪭', 'uncommon', 'Every 3 Attacks in a turn, gain 4 Block.', { fan: 1 }),
  R('sundial', 'Sundial', '☀', 'uncommon', 'Every 3 turns, gain 2 Energy.', { sundial: 1 }),
  R('happy_flower', 'Happy Flower', '🌻', 'uncommon', 'Every 3 turns, gain 1 Energy.', { flower: 1 }),
  R('incense', 'Incense Burner', '🕯', 'uncommon', 'Every 6 turns, gain 1 Intangible.', { incense: 1 }),
  R('ice_cream', 'Ice Cream', '🍦', 'rare', 'Energy is conserved between turns.', { conserveEnergy: 1 }),
  R('dead_branch', 'Dead Branch', '🌿', 'rare', 'Whenever you Exhaust a card, add a random card to your hand.', { deadBranch: 1 }),
  R('torii', 'Torii', '⛩', 'rare', 'Whenever you would take 5 or less unblocked damage, reduce it to 1.', { torii: 1 }),
  R('ember_crown_relic', 'Crown of the First Keeper', '👑', 'boss', 'Gain 1 Energy each turn. Enemies start with 2 Strength.', { energyPerTurn: 1, enemyStr: 2 }),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));
export function rollRelic(rng, owned, tier) {
  const pool = RELICS.filter(r => !owned.includes(r.id) && r.rarity !== 'starter' && (tier === 'boss' ? r.rarity === 'boss' || r.rarity === 'rare' : r.rarity !== 'boss'));
  if (!pool.length) return null;
  const rarity = tier === 'elite' ? rng.weighted([['common', 40], ['uncommon', 40], ['rare', 20]]) : rng.weighted([['common', 65], ['uncommon', 30], ['rare', 5]]);
  const sub = pool.filter(r => r.rarity === rarity);
  return rng.pick(sub.length ? sub : pool);
}
export function relicShopPrice(rng, relic) {
  return relic.rarity === 'rare' ? rng.int(190, 240) : relic.rarity === 'uncommon' ? rng.int(145, 185) : rng.int(110, 150);
}
export const POTIONS = [
  { id: 'fire', name: 'Fire Potion', icon: '🔥', text: 'Deal 20 damage to an enemy.', fx: { dmg: 20 } },
  { id: 'block', name: 'Block Potion', icon: '🛡', text: 'Gain 12 Block.', fx: { block: 12 } },
  { id: 'energy', name: 'Energy Potion', icon: '⚡', text: 'Gain 2 Energy.', fx: { energy: 2 } },
  { id: 'strength', name: 'Strength Potion', icon: '💪', text: 'Gain 2 Strength.', fx: { strength: 2 } },
  { id: 'poison', name: 'Poison Potion', icon: '☠', text: 'Apply 6 Poison to an enemy.', fx: { poison: 6 } },
  { id: 'heal', name: 'Regen Potion', icon: '✚', text: 'Heal 15 HP.', fx: { heal: 15 } },
  { id: 'draw', name: 'Swift Potion', icon: '🃏', text: 'Draw 3 cards.', fx: { draw: 3 } },
  { id: 'fear', name: 'Fear Potion', icon: '😱', text: 'Apply 3 Vulnerable to an enemy.', fx: { vuln: 3 } },
];
