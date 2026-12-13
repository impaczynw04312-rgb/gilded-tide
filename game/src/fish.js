// The fish catalogue: 24 species across four spots plus the Golden Leviathan.
// Each species carries its own colours, pattern, size range and fight behaviour,
// and drawFish renders it procedurally so every catch looks like itself.
export const RARITY = [
  { name: 'Common', color: '#5b8c5a', stars: 1 },
  { name: 'Uncommon', color: '#1f9d8f', stars: 2 },
  { name: 'Rare', color: '#2f7fd0', stars: 3 },
  { name: 'Epic', color: '#9b4dca', stars: 4 },
  { name: 'Legendary', color: '#e08a00', stars: 5 },
];

// spot: 0 Dawn Pier · 1 Coral Shallows · 2 Mangrove Mirror · 3 Aurora Deep
// pattern: plain | stripes | spots | bands | speckles ; shape: body height ratio
export const SPECIES = [
  // Dawn Pier
  { id: 'sunminnow', name: 'Sun Minnow', spot: 0, rarity: 0, kg: [0.1, 0.6], coins: 8, str: 0.25, c: ['#ffd34d', '#fff3c4', '#ff9d2e'], pattern: 'plain', shape: 0.34, blurb: 'A coin of morning light with fins.' },
  { id: 'pierperch', name: 'Pier Perch', spot: 0, rarity: 0, kg: [0.4, 1.8], coins: 14, str: 0.4, c: ['#7ec850', '#e8f7c8', '#3f8f3a'], pattern: 'stripes', shape: 0.44, blurb: 'Loiters under the boards, judging your bait.' },
  { id: 'brassbream', name: 'Brass Bream', spot: 0, rarity: 1, kg: [0.8, 3.2], coins: 30, str: 0.55, c: ['#e0a83c', '#ffe9b0', '#b06f14'], pattern: 'bands', shape: 0.52, blurb: 'Polished by the tide, priced by the market.' },
  { id: 'tealdarter', name: 'Teal Darter', spot: 0, rarity: 1, kg: [0.5, 2.4], coins: 38, str: 0.7, c: ['#12b5a5', '#c9fff6', '#0a6e8c'], pattern: 'stripes', shape: 0.3, blurb: 'All sprint, no brakes.' },
  { id: 'harborpike', name: 'Harbour Pike', spot: 0, rarity: 2, kg: [2.0, 7.5], coins: 85, str: 1.0, c: ['#4d7c5f', '#d9eec9', '#274d38'], pattern: 'speckles', shape: 0.26, blurb: 'A green torpedo with opinions.' },
  { id: 'dawnkoi', name: 'Dawn Koi', spot: 0, rarity: 3, kg: [1.5, 5.0], coins: 190, str: 0.85, c: ['#ff7a59', '#fff1e0', '#e33e5a'], pattern: 'spots', shape: 0.4, blurb: 'Said to bring a lucky tide to whoever frees it.' },
  // Coral Shallows
  { id: 'coralchub', name: 'Coral Chub', spot: 1, rarity: 0, kg: [0.3, 1.4], coins: 18, str: 0.4, c: ['#ff9db0', '#ffe3ea', '#e35d7f'], pattern: 'plain', shape: 0.42, blurb: 'Blushes at every lure.' },
  { id: 'clownband', name: 'Clownband', spot: 1, rarity: 1, kg: [0.2, 0.9], coins: 34, str: 0.45, c: ['#ff8c1a', '#ffffff', '#222831'], pattern: 'bands', shape: 0.46, blurb: 'Wears its stripes like a festival sash.' },
  { id: 'parrotwrasse', name: 'Parrot Wrasse', spot: 1, rarity: 1, kg: [0.7, 3.0], coins: 52, str: 0.65, c: ['#21c48d', '#d2ffe9', '#ff5d8f'], pattern: 'speckles', shape: 0.4, blurb: 'Repeats everything the reef says.' },
  { id: 'bluetanglet', name: 'Blue Tanglet', spot: 1, rarity: 2, kg: [0.6, 2.6], coins: 110, str: 0.8, c: ['#2563eb', '#bcd8ff', '#facc15'], pattern: 'plain', shape: 0.5, blurb: 'A sapphire disc that darts sideways.' },
  { id: 'lioncrown', name: 'Lioncrown', spot: 1, rarity: 3, kg: [1.2, 4.6], coins: 240, str: 1.15, c: ['#b45309', '#fde68a', '#7c2d12'], pattern: 'stripes', shape: 0.44, blurb: 'Regal, spiny, and deeply unimpressed.' },
  { id: 'reefqueen', name: 'Reef Queen', spot: 1, rarity: 4, kg: [3.0, 9.0], coins: 520, str: 1.4, c: ['#e879f9', '#fdf4ff', '#7e22ce'], pattern: 'spots', shape: 0.46, blurb: 'The whole shallows bow when she passes.' },
  // Mangrove Mirror
  { id: 'mudskipper', name: 'Mud Skipper', spot: 2, rarity: 0, kg: [0.2, 1.0], coins: 22, str: 0.5, c: ['#a98a5b', '#f3e5c3', '#6b4f2a'], pattern: 'speckles', shape: 0.36, blurb: 'Half fish, half commuter.' },
  { id: 'mirrorcarp', name: 'Mirror Carp', spot: 2, rarity: 1, kg: [1.0, 4.5], coins: 60, str: 0.75, c: ['#c0c8d4', '#ffffff', '#7d8aa0'], pattern: 'spots', shape: 0.48, blurb: 'Scales like scattered mirrors.' },
  { id: 'jadeeel', name: 'Jade Eel', spot: 2, rarity: 2, kg: [0.8, 3.8], coins: 130, str: 1.05, c: ['#10b981', '#bbf7d0', '#065f46'], pattern: 'plain', shape: 0.2, blurb: 'A ribbon that fights like a rope.' },
  { id: 'lanterncat', name: 'Lantern Catfish', spot: 2, rarity: 2, kg: [1.5, 6.5], coins: 160, str: 1.1, c: ['#475569', '#e2e8f0', '#f59e0b'], pattern: 'speckles', shape: 0.38, blurb: 'Whiskers tipped with tiny lamps.' },
  { id: 'saffronsturgeon', name: 'Saffron Sturgeon', spot: 2, rarity: 3, kg: [4.0, 14.0], coins: 330, str: 1.5, c: ['#d97706', '#fef3c7', '#92400e'], pattern: 'bands', shape: 0.3, blurb: 'An armoured elder of the root maze.' },
  { id: 'mangroveghost', name: 'Mangrove Ghost', spot: 2, rarity: 4, kg: [2.5, 8.0], coins: 640, str: 1.55, c: ['#e0f2fe', '#ffffff', '#38bdf8'], pattern: 'plain', shape: 0.34, blurb: 'Seen only in the mirror-still hour.' },
  // Aurora Deep
  { id: 'frostling', name: 'Frostling', spot: 3, rarity: 1, kg: [0.4, 1.8], coins: 70, str: 0.6, c: ['#7dd3fc', '#f0f9ff', '#0369a1'], pattern: 'speckles', shape: 0.36, blurb: 'Cold to the touch, quick to forgive.' },
  { id: 'violetviper', name: 'Violet Viperfish', spot: 3, rarity: 2, kg: [1.0, 4.2], coins: 190, str: 1.25, c: ['#7c3aed', '#ede9fe', '#db2777'], pattern: 'stripes', shape: 0.3, blurb: 'Teeth first, questions later.' },
  { id: 'aurorasalmon', name: 'Aurora Salmon', spot: 3, rarity: 2, kg: [2.0, 8.0], coins: 230, str: 1.3, c: ['#34d399', '#ecfdf5', '#f472b6'], pattern: 'bands', shape: 0.36, blurb: 'Runs upstream under ribbons of light.' },
  { id: 'moonmanta', name: 'Moon Manta', spot: 3, rarity: 3, kg: [5.0, 18.0], coins: 460, str: 1.7, c: ['#334155', '#e0e7ff', '#818cf8'], pattern: 'spots', shape: 0.22, blurb: 'A slow moon gliding through deep water.' },
  { id: 'prismmarlin', name: 'Prism Marlin', spot: 3, rarity: 3, kg: [6.0, 22.0], coins: 560, str: 1.9, c: ['#0ea5e9', '#e0f2fe', '#f59e0b'], pattern: 'stripes', shape: 0.28, blurb: 'Its bill splits sunlight into rainbows.' },
  { id: 'starwhale', name: 'Starwhale Calf', spot: 3, rarity: 4, kg: [10.0, 30.0], coins: 980, str: 2.1, c: ['#1e40af', '#dbeafe', '#fbbf24'], pattern: 'speckles', shape: 0.42, blurb: 'Carries a whole constellation on its back.' },
];

export const BOSS = {
  id: 'leviathan', name: 'The Gilded Leviathan', spot: -1, rarity: 4,
  kg: [18.0, 42.0], coins: 1500, str: 2.4,
  c: ['#f5b301', '#fff7d6', '#b45309'], pattern: 'bands', shape: 0.4,
  blurb: 'The old gold of the tide itself. Ease off on every surge.',
};

export function speciesById(id) {
  if (id === BOSS.id) return BOSS;
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// Weighted pick for a spot. luck (bait + weather + golden hour) lifts rarity.
export function rollSpecies(spot, luck, rng) {
  const pool = SPECIES.filter((s) => s.spot === spot);
  const weights = pool.map((s) => {
    const base = [100, 55, 24, 9, 3][s.rarity];
    return base * Math.pow(1 + luck, s.rarity);
  });
  let total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < pool.length; i += 1) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[0];
}

export function rollWeight(sp, rng) {
  const t = Math.pow(rng(), 1.6); // big ones are rare
  return sp.kg[0] + (sp.kg[1] - sp.kg[0]) * t;
}
export function catchValue(sp, kg, combo) {
  const sizeBonus = 0.7 + 0.6 * ((kg - sp.kg[0]) / Math.max(0.01, sp.kg[1] - sp.kg[0]));
  return Math.round(sp.coins * sizeBonus * (1 + Math.min(combo, 10) * 0.06));
}

// Procedural fish portrait. dir: 1 faces right, -1 faces left. size = body length px.
export function drawFish(ctx, sp, x, y, size, dir = 1, t = 0, opts = {}) {
  const h = size * sp.shape;
  const wag = Math.sin(t * 6 + (opts.phase || 0)) * size * 0.05;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  const main = opts.silhouette ? '#9db8c4' : sp.c[0];
  const belly = opts.silhouette ? '#c3d5dd' : sp.c[1];
  const fin = opts.silhouette ? '#87a5b3' : sp.c[2];
  // tail
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-size * 0.38, 0);
  ctx.lineTo(-size * 0.62, -h * 0.62 + wag);
  ctx.lineTo(-size * 0.56, wag * 0.4);
  ctx.lineTo(-size * 0.62, h * 0.62 + wag);
  ctx.closePath();
  ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-size * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(size * 0.02, -h * 0.95, size * 0.22, -h * 0.4);
  ctx.quadraticCurveTo(0, -h * 0.28, -size * 0.18, -h * 0.42);
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, main);
  grad.addColorStop(0.62, main);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-size * 0.44, 0);
  ctx.quadraticCurveTo(-size * 0.1, -h * 0.58, size * 0.3, -h * 0.34);
  ctx.quadraticCurveTo(size * 0.52, -h * 0.1, size * 0.52, 0);
  ctx.quadraticCurveTo(size * 0.52, h * 0.14, size * 0.3, h * 0.36);
  ctx.quadraticCurveTo(-size * 0.1, h * 0.58, -size * 0.44, 0);
  ctx.fill();
  // pattern, clipped to the body
  ctx.save();
  ctx.clip();
  ctx.fillStyle = fin;
  ctx.globalAlpha *= opts.silhouette ? 0.35 : 0.75;
  if (sp.pattern === 'stripes') {
    for (let i = 0; i < 4; i += 1) {
      const px = -size * 0.28 + i * size * 0.17;
      ctx.beginPath();
      ctx.ellipse(px, 0, size * 0.045, h * 0.6, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'bands') {
    for (let i = 0; i < 3; i += 1) {
      ctx.fillRect(-size * 0.3 + i * size * 0.26, -h, size * 0.11, h * 2);
    }
  } else if (sp.pattern === 'spots' || sp.pattern === 'speckles') {
    const n = sp.pattern === 'spots' ? 7 : 16;
    const r = sp.pattern === 'spots' ? size * 0.07 : size * 0.028;
    for (let i = 0; i < n; i += 1) {
      const px = -size * 0.36 + ((i * 37) % 80) / 100 * size;
      const py = (((i * 53) % 70) / 100 - 0.35) * h;
      ctx.beginPath();
      ctx.arc(px, py, r * (0.7 + ((i * 29) % 10) / 16), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  // pectoral fin
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(size * 0.08, h * 0.12);
  ctx.quadraticCurveTo(-size * 0.06, h * 0.55 + wag * 0.5, size * 0.2, h * 0.42);
  ctx.closePath();
  ctx.fill();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(8,59,76,0.35)';
  ctx.lineWidth = Math.max(1.5, size * 0.02);
  ctx.beginPath();
  ctx.arc(size * 0.24, 0, h * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(size * 0.36, -h * 0.12, Math.max(2.5, size * 0.055), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10222b';
  ctx.beginPath(); ctx.arc(size * 0.375, -h * 0.12, Math.max(1.4, size * 0.03), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(8,59,76,0.55)';
  ctx.beginPath();
  ctx.arc(size * 0.5, h * 0.06, size * 0.045, 0.4, 2.2);
  ctx.stroke();
  if (sp.rarity >= 3 && !opts.silhouette) {
    ctx.fillStyle = 'rgba(255,215,80,0.9)';
    for (let i = 0; i < 3; i += 1) {
      const sx = -size * 0.2 + i * size * 0.22;
      const sy = -h * 0.55 + Math.sin(t * 4 + i * 2) * 3;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 6); ctx.lineTo(sx + 2, sy - 2); ctx.lineTo(sx + 6, sy);
      ctx.lineTo(sx + 2, sy + 2); ctx.lineTo(sx, sy + 6); ctx.lineTo(sx - 2, sy + 2);
      ctx.lineTo(sx - 6, sy); ctx.lineTo(sx - 2, sy - 2);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}
