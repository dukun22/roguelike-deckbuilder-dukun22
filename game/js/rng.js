// Seeded randomness: every run of Ashes of the Ember Court is reproducible from its seed.
export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export class Rng {
  constructor(seedText) { this.state = hashSeed(String(seedText)) || 1; this.seedText = String(seedText); }
  next() { // mulberry32
    this.state = (this.state + 0x6D2B79F5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(lo, hi) { return lo + Math.floor(this.next() * (hi - lo + 1)); }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
  chance(p) { return this.next() < p; }
  shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  weighted(pairs) { // [[value, weight], ...]
    let total = 0; for (const [, w] of pairs) total += w;
    let roll = this.next() * total;
    for (const [v, w] of pairs) { roll -= w; if (roll <= 0) return v; }
    return pairs[pairs.length - 1][0];
  }
  fork(label) { return new Rng(this.seedText + ':' + label + ':' + Math.floor(this.next() * 1e9)); }
}
export function seedFromUrl() {
  const q = new URLSearchParams(location.search);
  return q.get('seed') || String(Math.floor(Math.random() * 900000) + 100000);
}
