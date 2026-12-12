// Procedural art: palace backdrop, fighter portraits and card illustrations, all canvas-drawn.
export function drawBackdrop(ctx, w, h, t = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#2a0f1e'); g.addColorStop(0.45, '#571f10'); g.addColorStop(0.78, '#8a3a12'); g.addColorStop(1, '#1a0a05');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // burning skyline of towers and domes
  ctx.fillStyle = '#200a08';
  const towers = [[40, 300, 90], [170, 210, 70], [300, 340, 110], [470, 250, 80], [610, 370, 120], [780, 230, 76], [920, 330, 104], [1080, 260, 84], [1200, 320, 90]];
  for (const [x, th, tw] of towers) {
    ctx.fillRect(x, h * 0.72 - th, tw, th);
    ctx.beginPath(); ctx.moveTo(x - 8, h * 0.72 - th); ctx.lineTo(x + tw / 2, h * 0.72 - th - 64); ctx.lineTo(x + tw + 8, h * 0.72 - th); ctx.fill();
    ctx.fillStyle = '#ffb347';
    for (let i = 0; i < 7; i++) { const wx = x + 10 + ((i * 37) % (tw - 18)), wy = h * 0.72 - th + 26 + ((i * 53) % (th - 60)); ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t / 300 + i * 2.1 + x); ctx.fillRect(wx, wy, 7, 11); }
    ctx.globalAlpha = 1; ctx.fillStyle = '#200a08';
  }
  // great broken arch behind the arena
  ctx.strokeStyle = '#160806'; ctx.lineWidth = 46;
  ctx.beginPath(); ctx.arc(w / 2, h * 0.74, w * 0.34, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = '#ff8a3d55'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(w / 2, h * 0.74, w * 0.34 + 24, Math.PI, 0); ctx.stroke();
  // floor
  const fg = ctx.createLinearGradient(0, h * 0.72, 0, h);
  fg.addColorStop(0, '#3d1c0d'); fg.addColorStop(1, '#120604');
  ctx.fillStyle = fg; ctx.fillRect(0, h * 0.72, w, h * 0.28);
  ctx.strokeStyle = '#00000088'; ctx.lineWidth = 2;
  for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(w / 2 + i * 60, h * 0.72); ctx.lineTo(w / 2 + i * 190, h); ctx.stroke(); }
  for (let i = 0; i < 4; i++) { const y = h * 0.72 + (i + 1) * h * 0.07; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  // drifting embers
  for (let i = 0; i < 90; i++) {
    const ex = (i * 173 + t * (0.02 + (i % 5) * 0.008)) % w;
    const ey = h - ((i * 97 + t * (0.05 + (i % 7) * 0.012)) % h);
    ctx.fillStyle = i % 3 ? '#ffb347' : '#ff6a2a';
    ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t / 500 + i));
    ctx.beginPath(); ctx.arc(ex, ey, 1.6 + (i % 3), 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function body(ctx, cx, cy, s, hue, dark = 0) {
  const g = ctx.createRadialGradient(cx - s * 0.3, cy - s * 0.4, s * 0.2, cx, cy, s * 1.15);
  g.addColorStop(0, `hsl(${hue} 55% ${52 - dark}%)`); g.addColorStop(1, `hsl(${hue} 60% ${20 - dark}%)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(cx, cy, s * 0.72, s * 0.92, 0, 0, 7); ctx.fill();
}
function eyes(ctx, cx, cy, s, color = '#ffd76a', angry = true) {
  ctx.fillStyle = color;
  for (const dx of [-0.26, 0.26]) { ctx.beginPath(); ctx.ellipse(cx + dx * s, cy, s * 0.11, s * 0.15, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#140806';
  for (const dx of [-0.26, 0.26]) { ctx.beginPath(); ctx.arc(cx + dx * s, cy + s * 0.02, s * 0.045, 0, 7); ctx.fill(); }
  if (angry) {
    ctx.strokeStyle = '#140806'; ctx.lineWidth = s * 0.07; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - s * 0.42, cy - s * 0.3); ctx.lineTo(cx - s * 0.12, cy - s * 0.16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + s * 0.42, cy - s * 0.3); ctx.lineTo(cx + s * 0.12, cy - s * 0.16); ctx.stroke();
  }
}
function mouth(ctx, cx, cy, s, fangs = true) {
  ctx.fillStyle = '#20060a';
  ctx.beginPath(); ctx.ellipse(cx, cy, s * 0.3, s * 0.17, 0, 0, Math.PI); ctx.fill();
  if (fangs) {
    ctx.fillStyle = '#fff4d6';
    for (const dx of [-0.2, -0.07, 0.07, 0.2]) { ctx.beginPath(); ctx.moveTo(cx + dx * s - s * 0.035, cy); ctx.lineTo(cx + dx * s + s * 0.035, cy); ctx.lineTo(cx + dx * s, cy + s * 0.14); ctx.fill(); }
  }
}
function horns(ctx, cx, cy, s, color = '#e8dcc0') {
  ctx.fillStyle = color;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + dir * s * 0.55, cy);
    ctx.quadraticCurveTo(cx + dir * s * 1.05, cy - s * 0.55, cx + dir * s * 0.92, cy - s * 1.05);
    ctx.quadraticCurveTo(cx + dir * s * 0.72, cy - s * 0.5, cx + dir * s * 0.3, cy - s * 0.18);
    ctx.fill();
  }
}
function crown(ctx, cx, cy, s) {
  ctx.fillStyle = '#e8b34b'; ctx.strokeStyle = '#8a5a10'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.55, cy); ctx.lineTo(cx - s * 0.55, cy - s * 0.42); ctx.lineTo(cx - s * 0.27, cy - s * 0.16);
  ctx.lineTo(cx, cy - s * 0.55); ctx.lineTo(cx + s * 0.27, cy - s * 0.16); ctx.lineTo(cx + s * 0.55, cy - s * 0.42);
  ctx.lineTo(cx + s * 0.55, cy); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e33'; ctx.beginPath(); ctx.arc(cx, cy - s * 0.14, s * 0.1, 0, 7); ctx.fill();
}
export function drawFighter(canvas, kind, hue = 20) {
  const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.52, s = Math.min(w, h) * 0.36;
  ctx.fillStyle = '#00000066'; ctx.beginPath(); ctx.ellipse(cx, h * 0.94, s * 0.95, s * 0.2, 0, 0, 7); ctx.fill();
  switch (kind) {
    case 'hero': {
      body(ctx, cx, cy + s * 0.15, s, 28, 6);
      ctx.fillStyle = '#7a2f14'; ctx.beginPath(); ctx.moveTo(cx - s * 0.75, cy + s * 0.95); ctx.quadraticCurveTo(cx, cy - s * 0.5, cx + s * 0.75, cy + s * 0.95); ctx.lineTo(cx + s * 0.45, cy + s * 0.95); ctx.quadraticCurveTo(cx, cy - s * 0.1, cx - s * 0.45, cy + s * 0.95); ctx.fill();
      ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.arc(cx, cy - s * 0.42, s * 0.42, 0, 7); ctx.fill();
      ctx.fillStyle = '#3a1c0e'; ctx.beginPath(); ctx.arc(cx, cy - s * 0.62, s * 0.44, Math.PI, 0); ctx.fill();
      ctx.fillRect(cx - s * 0.44, cy - s * 0.66, s * 0.88, s * 0.14);
      eyes(ctx, cx, cy - s * 0.42, s * 0.8, '#2a1408', false);
      ctx.strokeStyle = '#8a4a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy - s * 0.24, s * 0.14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      // lantern staff
      ctx.strokeStyle = '#5a3418'; ctx.lineWidth = s * 0.09; ctx.beginPath(); ctx.moveTo(cx + s * 0.85, cy + s * 1.0); ctx.lineTo(cx + s * 0.95, cy - s * 0.75); ctx.stroke();
      const lg = ctx.createRadialGradient(cx + s * 0.95, cy - s * 0.85, 2, cx + s * 0.95, cy - s * 0.85, s * 0.55);
      lg.addColorStop(0, '#fff2c0'); lg.addColorStop(0.4, '#ffb347cc'); lg.addColorStop(1, '#ff6a2a00');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(cx + s * 0.95, cy - s * 0.85, s * 0.55, 0, 7); ctx.fill();
      ctx.fillStyle = '#2a1408'; ctx.fillRect(cx + s * 0.82, cy - s * 1.02, s * 0.26, s * 0.34);
      ctx.fillStyle = '#ffd76a'; ctx.fillRect(cx + s * 0.87, cy - s * 0.96, s * 0.16, s * 0.22);
      break;
    }
    case 'regent': {
      horns(ctx, cx, cy - s * 0.55, s, '#3a3a42');
      body(ctx, cx, cy + s * 0.1, s * 1.12, hue, 14);
      crown(ctx, cx, cy - s * 0.78, s * 0.95);
      eyes(ctx, cx, cy - s * 0.28, s * 1.05, '#ff5a2a');
      mouth(ctx, cx, cy + s * 0.18, s * 1.05);
      ctx.fillStyle = '#e8b34b';
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(cx + (i - 2) * s * 0.3, cy + s * 0.62 + Math.abs(i - 2) * s * 0.05, s * 0.07, 0, 7); ctx.fill(); }
      break;
    }
    case 'worm': case 'snake': {
      ctx.strokeStyle = `hsl(${hue} 45% 32%)`; ctx.lineWidth = s * 0.62; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - s * 0.9, cy + s * 0.8); ctx.quadraticCurveTo(cx - s * 0.2, cy + s * 0.95, cx + s * 0.1, cy + s * 0.2); ctx.quadraticCurveTo(cx + s * 0.3, cy - s * 0.4, cx + s * 0.15, cy - s * 0.7); ctx.stroke();
      ctx.strokeStyle = `hsl(${hue} 55% 45%)`; ctx.lineWidth = s * 0.16;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx - s * 0.55 + i * s * 0.24, cy + s * 0.72 - i * s * 0.3, s * 0.3, 0.4, 2.4); ctx.stroke(); }
      body(ctx, cx + s * 0.15, cy - s * 0.72, s * 0.52, hue);
      eyes(ctx, cx + s * 0.15, cy - s * 0.82, s * 0.62, '#ffe66a');
      mouth(ctx, cx + s * 0.15, cy - s * 0.48, s * 0.6);
      if (kind === 'snake') { ctx.strokeStyle = '#e33'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + s * 0.15, cy - s * 0.34); ctx.lineTo(cx + s * 0.15, cy - s * 0.12); ctx.moveTo(cx + s * 0.15, cy - s * 0.12); ctx.lineTo(cx + s * 0.04, cy); ctx.moveTo(cx + s * 0.15, cy - s * 0.12); ctx.lineTo(cx + s * 0.26, cy); ctx.stroke(); }
      break;
    }
    case 'slime': {
      const g = ctx.createRadialGradient(cx - s * 0.3, cy - s * 0.5, s * 0.2, cx, cy, s * 1.2);
      g.addColorStop(0, `hsl(${hue} 70% 62% / .92)`); g.addColorStop(1, `hsl(${hue} 65% 28% / .95)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(cx - s * 0.95, cy + s * 0.85);
      ctx.quadraticCurveTo(cx - s * 1.0, cy - s * 0.5, cx, cy - s * 0.95);
      ctx.quadraticCurveTo(cx + s * 1.0, cy - s * 0.5, cx + s * 0.95, cy + s * 0.85);
      ctx.quadraticCurveTo(cx, cy + s * 1.05, cx - s * 0.95, cy + s * 0.85); ctx.fill();
      ctx.fillStyle = '#ffffff55'; ctx.beginPath(); ctx.ellipse(cx - s * 0.42, cy - s * 0.45, s * 0.2, s * 0.34, -0.5, 0, 7); ctx.fill();
      eyes(ctx, cx, cy - s * 0.15, s);
      mouth(ctx, cx, cy + s * 0.3, s * 0.8, false);
      break;
    }
    case 'sentry': case 'golem': {
      ctx.fillStyle = `hsl(${hue} 30% 30%)`; ctx.fillRect(cx - s * 0.62, cy - s * 0.2, s * 1.24, s * 1.15);
      ctx.fillStyle = `hsl(${hue} 38% 42%)`; ctx.fillRect(cx - s * 0.62, cy - s * 0.2, s * 1.24, s * 0.22);
      ctx.beginPath(); ctx.arc(cx, cy - s * 0.55, s * 0.48, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(cx, cy - s * 0.42, s * 0.17, 0, 7); ctx.fill();
      ctx.fillStyle = '#140806'; ctx.beginPath(); ctx.arc(cx, cy - s * 0.42, s * 0.07, 0, 7); ctx.fill();
      ctx.fillStyle = `hsl(${hue} 30% 24%)`;
      ctx.fillRect(cx - s * 1.02, cy - s * 0.05, s * 0.36, s * 0.95); ctx.fillRect(cx + s * 0.66, cy - s * 0.05, s * 0.36, s * 0.95);
      ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy + s * 0.42, s * 0.3, 0, 7); ctx.stroke();
      ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.arc(cx, cy + s * 0.42, s * 0.13, 0, 7); ctx.fill();
      break;
    }
    case 'wraith': {
      ctx.globalAlpha = 0.88; body(ctx, cx, cy, s, hue, -6); ctx.globalAlpha = 1;
      ctx.fillStyle = `hsl(${hue} 45% 26%)`;
      ctx.beginPath(); ctx.moveTo(cx - s * 0.72, cy + s * 0.55);
      for (let i = 0; i <= 4; i++) ctx.lineTo(cx - s * 0.72 + i * s * 0.36, cy + s * (i % 2 ? 0.72 : 1.05));
      ctx.lineTo(cx + s * 0.72, cy + s * 0.55); ctx.fill();
      eyes(ctx, cx, cy - s * 0.3, s, '#bfe8ff');
      ctx.fillStyle = '#0a1420'; ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.22, s * 0.16, s * 0.3, 0, 0, 7); ctx.fill();
      break;
    }
    case 'hound': {
      body(ctx, cx, cy + s * 0.25, s * 0.92, hue, 8);
      horns(ctx, cx, cy - s * 0.62, s * 0.72, '#2a2a30');
      ctx.fillStyle = `hsl(${hue} 50% 26%)`;
      ctx.beginPath(); ctx.ellipse(cx, cy - s * 0.18, s * 0.42, s * 0.5, 0, 0, 7); ctx.fill();
      eyes(ctx, cx, cy - s * 0.38, s * 0.8, '#ff7a2a');
      ctx.fillStyle = '#140806'; ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.02, s * 0.15, s * 0.1, 0, 0, 7); ctx.fill();
      mouth(ctx, cx, cy + s * 0.2, s * 0.72);
      break;
    }
    default: { // humanoid courtiers: cultist, gremlin, chosen, knight, mage, brute, acolyte, duelist, nob, lagavulin, louse
      const big = ['brute', 'nob', 'lagavulin'].includes(kind) ? 1.14 : 1;
      if (['gremlin', 'nob', 'louse'].includes(kind)) horns(ctx, cx, cy - s * 0.6 * big, s * big, '#d8c8a8');
      body(ctx, cx, cy + s * 0.12, s * big, hue, kind === 'knight' ? 16 : 4);
      if (kind === 'cultist' || kind === 'mage' || kind === 'acolyte' || kind === 'chosen') {
        ctx.fillStyle = `hsl(${hue} 55% 22%)`;
        ctx.beginPath(); ctx.moveTo(cx - s * 0.62, cy - s * 0.18); ctx.lineTo(cx, cy - s * 1.25); ctx.lineTo(cx + s * 0.62, cy - s * 0.18); ctx.quadraticCurveTo(cx, cy - s * 0.55, cx - s * 0.62, cy - s * 0.18); ctx.fill();
      }
      if (kind === 'knight' || kind === 'duelist') {
        ctx.fillStyle = '#9aa4ae'; ctx.beginPath(); ctx.arc(cx, cy - s * 0.42, s * 0.5, Math.PI, 0); ctx.fill();
        ctx.fillRect(cx - s * 0.5, cy - s * 0.45, s, s * 0.34);
        ctx.fillStyle = '#c33'; ctx.fillRect(cx - s * 0.08, cy - s * 1.0, s * 0.16, s * 0.5);
      }
      eyes(ctx, cx, cy - s * 0.34 * big, s * big, kind === 'chosen' ? '#ff5aff' : '#ffd76a');
      mouth(ctx, cx, cy + s * 0.08 * big, s * big, kind !== 'acolyte');
      // arms
      ctx.strokeStyle = `hsl(${hue} 50% 26%)`; ctx.lineWidth = s * 0.24; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - s * 0.62 * big, cy + s * 0.25); ctx.lineTo(cx - s * 1.0 * big, cy + s * 0.72); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + s * 0.62 * big, cy + s * 0.25); ctx.lineTo(cx + s * 1.0 * big, cy + s * 0.5); ctx.stroke();
      if (kind === 'duelist' || kind === 'knight') {
        ctx.strokeStyle = '#dfe8f0'; ctx.lineWidth = s * 0.08;
        ctx.beginPath(); ctx.moveTo(cx + s * 1.0, cy + s * 0.5); ctx.lineTo(cx + s * 1.45, cy - s * 0.35); ctx.stroke();
      }
      if (kind === 'mage' || kind === 'cultist') {
        ctx.strokeStyle = '#5a3418'; ctx.lineWidth = s * 0.08;
        ctx.beginPath(); ctx.moveTo(cx + s * 1.0, cy + s * 0.85); ctx.lineTo(cx + s * 1.05, cy - s * 0.6); ctx.stroke();
        ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.arc(cx + s * 1.05, cy - s * 0.72, s * 0.17, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(cx + s * 1.05, cy - s * 0.72, s * 0.09, 0, 7); ctx.fill();
      }
    }
  }
}
const CARD_ART = {
  flame: ['🔥', '#7a2a08', '#e86a1e'], shield: ['🛡', '#1c3448', '#4a7aa8'], spark: ['✦', '#5a4410', '#e8b34b'],
  beam: ['🪵', '#4a2c14', '#a8763e'], wave: ['🌊', '#5a1c08', '#ff7a33'], dagger: ['🗡', '#33333e', '#9aa4ae'],
  venom: ['☠', '#1c3a1c', '#5aa85a'], censer: ['⚖', '#4a3410', '#c8a24a'], sword: ['⚔', '#3a3a46', '#c8d4de'],
  rain: ['🌧', '#3a2410', '#e88a3d'], heal: ['✚', '#1c4028', '#5ac87a'], scroll: ['📜', '#4a3a1c', '#d8b98a'],
  wall: ['🧱', '#3a2a22', '#9a6a4a'], feather: ['🪶', '#24384a', '#8ab8d8'], cloud: ['☁', '#2c3a2c', '#7aa87a'],
  wind: ['💨', '#243a44', '#8ac8d8'], axe: ['🪓', '#40241c', '#c87a5a'], brand: ['♨', '#5a1408', '#ff5a2a'],
  blood: ['🩸', '#4a0d14', '#c83a4a'], heart: ['❤', '#4a1420', '#e85a7a'], mask: ['🎭', '#322448', '#9a7ad8'],
  skull: ['💀', '#2c2c30', '#c8c8c0'], hammer: ['🔨', '#3a3226', '#b8a888'], fist: ['👊', '#4a2c1c', '#d89a6a'],
  coin: ['🪙', '#4a3a10', '#e8c85a'], crown: ['👑', '#4a3410', '#e8b34b'], trip: ['🦶', '#38302a', '#b8a898'],
  atk: ['⚔', '#4a2018', '#c86a5a'], skl: ['✦', '#1c3044', '#6a9ac8'], pow: ['☄', '#322448', '#a88ad8'],
};
export function drawCardArt(canvas, artKey) {
  const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  const [icon, dark, light] = CARD_ART[artKey] || CARD_ART.atk;
  const g = ctx.createRadialGradient(w / 2, h * 0.85, 6, w / 2, h / 2, w * 0.75);
  g.addColorStop(0, light); g.addColorStop(1, dark);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#ffffff2a'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(w / 2, h * 0.95, 18 + i * 22, Math.PI, 0); ctx.stroke(); }
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = '#ffd76a'; ctx.globalAlpha = 0.35 + (i % 4) * 0.16;
    ctx.beginPath(); ctx.arc((i * 47) % w, (i * 31) % h, 1.6, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.font = `${Math.min(w, h) * 0.62}px serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = '#000'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  ctx.fillText(icon, w / 2, h / 2 + 2);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  const vg = ctx.createLinearGradient(0, 0, 0, h);
  vg.addColorStop(0, '#ffffff18'); vg.addColorStop(0.5, '#00000000'); vg.addColorStop(1, '#00000055');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
}
