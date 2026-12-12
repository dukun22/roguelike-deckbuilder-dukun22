// 10 story events on the climb. Choices return effect objects main.js applies.
export const EVENT_BY_ID = {}; // filled below, after EVENTS is declared
export const EVENTS = [
  { id: 'shrine', title: 'The Drowned Shrine', art: '⛲', text: 'A shrine to the river god stands untouched by fire, its basin full of clear water and old coins.',
    choices: [
      { label: 'Drink deeply (heal 18 HP)', fx: { heal: 18 } },
      { label: 'Take the coins (+90 Gold, take 6 damage)', fx: { gold: 90, dmg: 6 } },
      { label: 'Leave an offering (-40 Gold, gain a relic)', fx: { gold: -40, relic: 1 }, needGold: 40 },
    ] },
  { id: 'smith', title: 'The Last Smith', art: '⚒', text: 'An old smith works a forge that should have burned out hours ago. "One blade, keeper. Choose well."',
    choices: [
      { label: 'Upgrade a random card', fx: { upgradeRandom: 1 } },
      { label: 'Remove a random card', fx: { removeRandom: 1 } },
      { label: 'Buy a whetstone (-75 Gold, +1 Strength this run)', fx: { gold: -75, runStr: 1 }, needGold: 75 },
    ] },
  { id: 'ghost', title: 'The Court Jester\'s Ghost', art: '🎭', text: '"A riddle, a riddle! Answer with blood or answer with gold, but the court always collects."',
    choices: [
      { label: 'Pay in blood (lose 10 HP, gain a rare card)', fx: { dmg: 10, rareCard: 1 } },
      { label: 'Pay in gold (-100 Gold, gain a relic)', fx: { gold: -100, relic: 1 }, needGold: 100 },
      { label: 'Walk away', fx: {} },
    ] },
  { id: 'library', title: 'The Burning Library', art: '📚', text: 'Shelves collapse in slow motion. One shelf still stands: tactics, alchemy, and a book chained shut.',
    choices: [
      { label: 'Grab the tactics manual (gain 2 cards)', fx: { cards: 2 } },
      { label: 'Read the chained book (lose 8 max HP, gain a rare card)', fx: { maxHp: -8, rareCard: 1 } },
      { label: 'Flee the smoke (heal 8 HP)', fx: { heal: 8 } },
    ] },
  { id: 'well', title: 'The Wishing Well', art: '🪙', text: 'The well at the palace heart still holds water — and something glinting far below.',
    choices: [
      { label: 'Climb down (+120 Gold, take 9 damage)', fx: { gold: 120, dmg: 9 } },
      { label: 'Make a wish (-50 Gold, heal 25 HP)', fx: { gold: -50, heal: 25 }, needGold: 50 },
      { label: 'Move on', fx: {} },
    ] },
  { id: 'duel', title: 'The Duelist\'s Challenge', art: '🤺', text: 'A soot-covered duelist bows. "First blood, keeper. Winner takes the purse."',
    choices: [
      { label: 'Accept (fight an elite, +150 Gold if you win)', fx: { fightElite: 1, goldOnWin: 150 } },
      { label: 'Decline politely', fx: {} },
    ] },
  { id: 'feast', title: 'The Abandoned Feast', art: '🍗', text: 'A banquet table, still set. The roast is warm. The wine is poured. Nobody is coming back for it.',
    choices: [
      { label: 'Eat your fill (heal 22 HP)', fx: { heal: 22 } },
      { label: 'Pack supplies (gain 2 potions)', fx: { potions: 2 } },
      { label: 'Search the guests (+70 Gold)', fx: { gold: 70 } },
    ] },
  { id: 'mirror', title: 'The Mirror of Ash', art: '🪞', text: 'Your reflection is older, crowned, and smiling. It holds out a card you do not own — yet.',
    choices: [
      { label: 'Take the card (duplicate a random card)', fx: { duplicateRandom: 1 } },
      { label: 'Shatter the mirror (+8 max HP)', fx: { maxHp: 8, heal: 8 } },
      { label: 'Look away', fx: {} },
    ] },
  { id: 'altar', title: 'Altar of the First Keeper', art: '🕯', text: 'Every fire-keeper before you left something here. The altar expects the same.',
    choices: [
      { label: 'Offer blood (lose 12 HP, gain a relic)', fx: { dmg: 12, relic: 1 } },
      { label: 'Offer a card (remove a random card, heal 15 HP)', fx: { removeRandom: 1, heal: 15 } },
      { label: 'Offer nothing', fx: {} },
    ] },
  { id: 'gambler', title: 'The Gambler', art: '🎲', text: '"Double or nothing, keeper? The court burns, but the dice are honest."',
    choices: [
      { label: 'Bet 60 Gold (50%: win 180)', fx: { gamble: 60 }, needGold: 60 },
      { label: 'Bet your luck (50%: heal 20, else take 12)', fx: { gambleHp: 1 } },
      { label: 'Keep walking', fx: {} },
    ] },
];
for (const ev of EVENTS) EVENT_BY_ID[ev.id] = ev;
