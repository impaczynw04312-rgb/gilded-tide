// Four fishing spots and the painted world: sky, water, dock, fisher, weather.
// Everything is drawn with canvas paths — bright dawn/teal/gold, full frame.
import { makeRng, clamp, TAU } from './util.js';

export const WATER_Y = 308;
export const W = 1280;
export const H = 720;

export const SPOTS = [
  {
    id: 'dawn-pier', name: 'Dawn Pier', unlock: 0, tag: 'Home water · gentle fish',
    sky: ['#ffe3a3', '#ffb37a', '#8fe3f2'], water: ['#2ec4b6', '#0e7c9c', '#075a7d'],
    hill: '#5aa98c', sand: '#f2d492', accent: '#ff7a59',
  },
  {
    id: 'coral-shallows', name: 'Coral Shallows', unlock: 350, tag: 'Reef colour · lively bites',
    sky: ['#b8f1ff', '#7fe0f2', '#fff3b0'], water: ['#3fd9c0', '#12a5b8', '#0a6e96'],
    hill: '#3fae8a', sand: '#ffe8b8', accent: '#ff5d8f',
  },
  {
    id: 'mangrove-mirror', name: 'Mangrove Mirror', unlock: 900, tag: 'Still green water · heavy fish',
    sky: ['#fff0b3', '#cdeeb0', '#8fd8c8'], water: ['#35b58f', '#0f7d74', '#0a5560'],
    hill: '#2e7d5b', sand: '#e6d29a', accent: '#f2b705',
  },
  {
    id: 'aurora-deep', name: 'Aurora Deep', unlock: 2000, tag: 'Ribbon light · giants below',
    sky: ['#8ec9ff', '#6a8fe8', '#b388ff'], water: ['#2a9fd8', '#1668b0', '#0b3f7d'],
    hill: '#4a6fa5', sand: '#c9d8ea', accent: '#7CFC9B',
  },
];

export const WEATHERS = [
  { id: 'sunny', name: 'Sunny', icon: '☀', bite: 1.0, luck: 0.0, note: 'steady bites' },
  { id: 'breeze', name: 'Sea Breeze', icon: '≋', bite: 1.25, luck: 0.1, note: 'fish on the move' },
  { id: 'rain', name: 'Warm Rain', icon: '☂', bite: 1.45, luck: 0.25, note: 'surface feeding frenzy' },
  { id: 'golden', name: 'Golden Hour', icon: '✦', bite: 1.15, luck: 0.55, note: 'rare fish rise' },
];

// Deterministic decoration fields per spot (clouds, plants, rocks, sparkles).
const decor = SPOTS.map((_, i) => {
  const rng = makeRng(9000 + i * 777);
  return {
    clouds: Array.from({ length: 7 }, () => ({ x: rng() * W, y: 30 + rng() * 130, s: 0.6 + rng() * 1.1, v: 2 + rng() * 5 })),
    plants: Array.from({ length: 26 }, () => ({ x: 330 + rng() * 920, h: 30 + rng() * 95, ph: rng() * TAU, hue: rng() })),
    rocks: Array.from({ length: 12 }, () => ({ x: 320 + rng() * 940, r: 12 + rng() * 34 })),
    sparkles: Array.from({ length: 46 }, () => ({ x: 320 + rng() * 940, y: WATER_Y + 14 + rng() * 330, ph: rng() * TAU })),
    birds: Array.from({ length: 5 }, () => ({ x: rng() * W, y: 60 + rng() * 110, v: 14 + rng() * 16, ph: rng() * TAU })),
  };
});

function cloud(ctx, x, y, s, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 24], [-34, 8, 22], [12, -12, 24]]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y + dy * s, r * s * 1.35, r * s * 0.62, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function hills(ctx, spot, t) {
  ctx.fillStyle = spot.hill;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, WATER_Y - 46 - Math.sin(x * 0.006 + 2) * 34 - Math.sin(x * 0.017) * 12);
  ctx.lineTo(W, WATER_Y);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.moveTo(560, WATER_Y);
  for (let x = 560; x <= W; x += 40) ctx.lineTo(x, WATER_Y - 20 - Math.sin(x * 0.011 + 5) * 22);
  ctx.lineTo(W, WATER_Y);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  void t;
}

function landmark(ctx, spotIdx, t) {
  if (spotIdx === 0) {
    // striped lighthouse on the far point
    const x = 1136; const y = WATER_Y;
    ctx.fillStyle = '#8a6a4a';
    ctx.beginPath(); ctx.ellipse(x + 20, y + 2, 95, 18, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = i % 2 ? '#ffffff' : '#e63946';
      const wTop = 26 - i * 2;
      ctx.fillRect(x - wTop / 2, y - 18 - (i + 1) * 26, wTop, 26);
    }
    ctx.fillStyle = '#274156';
    ctx.fillRect(x - 15, y - 164, 30, 18);
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath(); ctx.arc(x, y - 155, 7 + Math.sin(t * 2) * 1.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 18, y - 164); ctx.lineTo(x, y - 186); ctx.lineTo(x + 18, y - 164); ctx.closePath();
    ctx.fillStyle = '#e63946'; ctx.fill();
  } else if (spotIdx === 1) {
    // palm islet
    const x = 1120; const y = WATER_Y;
    ctx.fillStyle = '#ffe8b8';
    ctx.beginPath(); ctx.ellipse(x, y + 4, 130, 20, 0, 0, TAU); ctx.fill();
    for (const dx of [-40, 26]) {
      ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + dx, y); ctx.quadraticCurveTo(x + dx + 12, y - 70, x + dx + 34, y - 108); ctx.stroke();
      ctx.strokeStyle = '#1f9d63'; ctx.lineWidth = 7;
      for (let i = 0; i < 6; i += 1) {
        const a = -0.3 - i * 0.5;
        ctx.beginPath();
        ctx.moveTo(x + dx + 34, y - 108);
        ctx.quadraticCurveTo(x + dx + 34 + Math.cos(a) * 44, y - 108 + Math.sin(a) * 34 - 16,
          x + dx + 34 + Math.cos(a) * 72, y - 108 + Math.sin(a) * 44 + 14);
        ctx.stroke();
      }
    }
  } else if (spotIdx === 2) {
    // mangrove giants with root cages
    for (const x of [1010, 1150, 1230]) {
      ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 13; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, WATER_Y + 46); ctx.quadraticCurveTo(x + 8, WATER_Y - 60, x - 4, WATER_Y - 118); ctx.stroke();
      ctx.lineWidth = 6;
      for (const dx of [-44, -20, 22, 46]) {
        ctx.beginPath(); ctx.moveTo(x, WATER_Y - 6);
        ctx.quadraticCurveTo(x + dx * 0.6, WATER_Y + 26, x + dx, WATER_Y + 58); ctx.stroke();
      }
      ctx.fillStyle = '#2e9e5b';
      for (const [dx, dy, r] of [[0, -150, 62], [-52, -122, 44], [52, -124, 46], [0, -108, 50]]) {
        ctx.beginPath(); ctx.ellipse(x + dx, WATER_Y + dy, r, r * 0.62, 0, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = '#57c47e';
      ctx.beginPath(); ctx.ellipse(x - 16, WATER_Y - 158, 40, 22, -0.3, 0, TAU); ctx.fill();
    }
  } else {
    // aurora ribbons + snowy point
    for (let band = 0; band < 3; band += 1) {
      ctx.save();
      ctx.globalAlpha = 0.34 - band * 0.07;
      const grad = ctx.createLinearGradient(0, 20, 0, 220);
      grad.addColorStop(0, ['#7CFC9B', '#6ee7ff', '#c084fc'][band]);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(240, 30 + band * 34);
      for (let x = 240; x <= W; x += 32) {
        ctx.lineTo(x, 44 + band * 34 + Math.sin(x * 0.008 + t * 0.6 + band * 1.7) * 26);
      }
      for (let x = W; x >= 240; x -= 32) {
        ctx.lineTo(x, 130 + band * 34 + Math.sin(x * 0.008 + t * 0.6 + band * 1.7) * 26);
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#eaf4ff';
    ctx.beginPath(); ctx.ellipse(1160, WATER_Y + 2, 150, 22, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2e6f8e';
    for (const x of [1085, 1130, 1185, 1235]) {
      ctx.beginPath();
      ctx.moveTo(x - 17, WATER_Y); ctx.lineTo(x, WATER_Y - 62 - (x % 3) * 9); ctx.lineTo(x + 17, WATER_Y);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(x - 7, WATER_Y - 42); ctx.lineTo(x, WATER_Y - 62 - (x % 3) * 9); ctx.lineTo(x + 7, WATER_Y - 42); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2e6f8e';
    }
  }
}

function underwater(ctx, spot, spotIdx, t) {
  const d = decor[spotIdx];
  // god rays
  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = '#fffbe0';
  for (let i = 0; i < 6; i += 1) {
    const x = 420 + i * 150 + Math.sin(t * 0.4 + i) * 18;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y); ctx.lineTo(x + 46, WATER_Y);
    ctx.lineTo(x + 120, H); ctx.lineTo(x + 30, H);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // sand floor
  ctx.fillStyle = spot.sand;
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 668 + Math.sin(x * 0.01 + spotIdx) * 10);
  ctx.lineTo(W, H);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(160,120,60,0.35)';
  for (const r of d.rocks) {
    ctx.beginPath(); ctx.ellipse(r.x, 676, r.r, r.r * 0.42, 0, 0, TAU); ctx.fill();
  }
  // plants / coral
  for (const p of d.plants) {
    const sway = Math.sin(t * 1.4 + p.ph) * 7;
    if (spotIdx === 1) {
      ctx.strokeStyle = p.hue > 0.5 ? '#ff7d9c' : '#ff9d5c';
      ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (const dx of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.moveTo(p.x, 680);
        ctx.quadraticCurveTo(p.x + dx + sway * 0.4, 680 - p.h * 0.6, p.x + dx * 1.6 + sway, 680 - p.h);
        ctx.stroke();
        ctx.fillStyle = '#fff1f6';
        ctx.beginPath(); ctx.arc(p.x + dx * 1.6 + sway, 680 - p.h, 5, 0, TAU); ctx.fill();
      }
    } else {
      ctx.strokeStyle = spotIdx === 3 ? '#3f7fbf' : (p.hue > 0.5 ? '#1f9d63' : '#12b5a5');
      ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (const dx of [-9, 0, 9]) {
        ctx.beginPath();
        ctx.moveTo(p.x + dx, 682);
        ctx.quadraticCurveTo(p.x + dx + sway, 682 - p.h * 0.55, p.x + dx - sway * 0.6, 682 - p.h);
        ctx.stroke();
      }
    }
  }
  // sparkles / plankton
  for (const s of d.sparkles) {
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.6 + s.ph));
    ctx.fillStyle = spotIdx === 3 ? `rgba(150,240,255,${a})` : `rgba(255,255,230,${a * 0.8})`;
    ctx.beginPath(); ctx.arc(s.x, s.y + Math.sin(t + s.ph) * 4, spotIdx === 3 ? 2.6 : 2, 0, TAU); ctx.fill();
  }
}

// Harbour Festival dressing: bunting swags, paper lanterns and pennant poles
// strung over every spot, swaying gently. Pure decoration, always on.
const FEST = ['#e63946', '#ffd34d', '#12b5a5', '#ff7a59', '#7c3aed', '#37c978', '#ff5d8f'];
export function drawFestival(ctx, t) {
  for (let s = 0; s < 3; s += 1) {
    const x0 = -30 + s * 460; const x1 = x0 + 500;
    const y0 = 66 + (s % 2) * 14; const sag = 52;
    ctx.strokeStyle = 'rgba(90,60,30,0.75)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0); ctx.stroke();
    for (let i = 1; i < 13; i += 1) {
      const f = i / 13;
      const x = x0 + (x1 - x0) * f;
      const y = y0 + sag * 2 * f * (1 - f) * 2 * 0.5 + Math.sin(t * 2.4 + i * 1.3 + s * 4) * 2.5;
      ctx.fillStyle = FEST[(i + s * 3) % FEST.length];
      ctx.beginPath();
      ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y);
      ctx.lineTo(x + Math.sin(t * 3 + i) * 3, y + 30);
      ctx.closePath(); ctx.fill();
    }
    // a glowing lantern at each swag's low point
    const lx = (x0 + x1) / 2; const ly = y0 + sag + 16 + Math.sin(t * 2 + s * 2) * 3;
    ctx.strokeStyle = 'rgba(90,60,30,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lx, ly - 22); ctx.lineTo(lx, ly - 10); ctx.stroke();
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34);
    glow.addColorStop(0, 'rgba(255,220,120,0.85)'); glow.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, 34, 0, TAU); ctx.fill();
    ctx.fillStyle = FEST[s * 2 % FEST.length];
    ctx.beginPath(); ctx.ellipse(lx, ly, 15, 12, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.6;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath(); ctx.ellipse(lx + dx * 0.4, ly, Math.max(2, 15 - Math.abs(dx) * 1.1), 12, 0, 0, TAU); ctx.stroke();
    }
    ctx.fillStyle = '#ffd34d'; ctx.fillRect(lx - 2, ly + 12, 4, 9);
  }
}

export function drawScene(ctx, spotIdx, t, weatherId, minutes) {
  const spot = SPOTS[spotIdx];
  const d = decor[spotIdx];
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, spot.sky[0]);
  sky.addColorStop(0.55, spot.sky[1]);
  sky.addColorStop(1, spot.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, WATER_Y + 2);
  // sun travels with the clock (6:00 left-low → 18:00 right-low)
  const dayT = clamp((minutes - 360) / 720, 0, 1);
  const sunX = 180 + dayT * 900;
  const sunY = 238 - Math.sin(dayT * Math.PI) * 168;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  glow.addColorStop(0, 'rgba(255,236,160,0.95)');
  glow.addColorStop(0.25, 'rgba(255,205,90,0.55)');
  glow.addColorStop(1, 'rgba(255,205,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = '#ffdf6b';
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(sunX, sunY, 27, 0, TAU); ctx.fill();
  for (const c of d.clouds) {
    const x = ((c.x + t * c.v) % (W + 260)) - 130;
    cloud(ctx, x, c.y, c.s, weatherId === 'rain' ? 0.75 : 0.92);
  }
  hills(ctx, spot, t);
  landmark(ctx, spotIdx, t);
  drawFestival(ctx, t);
  // birds
  ctx.strokeStyle = 'rgba(20,60,80,0.75)';
  ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const b of d.birds) {
    const x = ((b.x + t * b.v) % (W + 120)) - 60;
    const flap = Math.sin(t * 7 + b.ph) * 5;
    ctx.beginPath();
    ctx.moveTo(x - 11, b.y + flap);
    ctx.quadraticCurveTo(x - 4, b.y - 5, x, b.y);
    ctx.quadraticCurveTo(x + 4, b.y - 5, x + 11, b.y + flap);
    ctx.stroke();
  }
  // water body
  const water = ctx.createLinearGradient(0, WATER_Y, 0, H);
  water.addColorStop(0, spot.water[0]);
  water.addColorStop(0.45, spot.water[1]);
  water.addColorStop(1, spot.water[2]);
  ctx.fillStyle = water;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  underwater(ctx, spot, spotIdx, t);
  // surface waves
  for (let row = 0; row < 3; row += 1) {
    ctx.strokeStyle = `rgba(255,255,255,${0.75 - row * 0.2})`;
    ctx.lineWidth = 3 - row * 0.6;
    ctx.beginPath();
    for (let x = 300; x <= W; x += 16) {
      const y = WATER_Y + 3 + row * 13 + Math.sin(x * 0.045 + t * (2.2 + row * 0.5)) * 3.2;
      if (x === 300) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // sun glitter path
  ctx.fillStyle = 'rgba(255,230,140,0.5)';
  for (let i = 0; i < 26; i += 1) {
    const gx = sunX + Math.sin(i * 37.7 + t * 2) * (26 + i * 2.2);
    const gy = WATER_Y + 10 + i * 7.5;
    if (gx > 315 && gy < 560) ctx.fillRect(gx - 9, gy, 18, 3);
  }
  // weather
  if (weatherId === 'rain') {
    ctx.strokeStyle = 'rgba(220,245,255,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 90; i += 1) {
      const x = ((i * 149 + t * 260) % W);
      const y = ((i * 97 + t * 620) % H);
      ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 18);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 16; i += 1) {
      const x = 340 + ((i * 211 + Math.floor(t * 2) * 67) % 900);
      const r = 4 + ((t * 26 + i * 9) % 15);
      ctx.beginPath(); ctx.ellipse(x, WATER_Y + 16 + (i % 5) * 22, r, r * 0.32, 0, 0, TAU); ctx.stroke();
    }
  } else if (weatherId === 'breeze') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 22; i += 1) {
      const x = ((i * 173 + t * 130) % (W + 80)) - 40;
      const y = 90 + ((i * 61) % 260) + Math.sin(t * 3 + i) * 9;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i);
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.4, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
  } else if (weatherId === 'golden') {
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#ffbe3c';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  // warm tint at the ends of the day
  const edge = Math.max(0, 1 - Math.sin(dayT * Math.PI) * 1.6);
  if (edge > 0.02) {
    ctx.fillStyle = `rgba(255,140,60,${edge * 0.13})`;
    ctx.fillRect(0, 0, W, H);
  }
}

// The dock, tackle clutter and the fisher. Returns the rod tip position.
export function drawDockAndFisher(ctx, t, rodAngle, bend, reeling, rodColor, outfit = {}) {
  const coatC = outfit.coat || '#0e7c86';
  const scarfC = outfit.scarf || '#ff7a59';
  const hatC = outfit.hat || '#f2b705';
  // posts
  ctx.fillStyle = '#7a5230';
  for (const x of [36, 128, 220, 292]) ctx.fillRect(x, 322, 15, 210);
  ctx.fillStyle = '#8a6238';
  for (const x of [36, 128, 220, 292]) ctx.fillRect(x, 322, 5, 210);
  // deck planks
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = i % 2 ? '#b07a45' : '#c08a50';
    ctx.fillRect(i * 38, 306, 36, 18);
  }
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(0, 322, 344, 7);
  // tackle box, bucket, creel, lantern post
  ctx.fillStyle = '#e63946';
  ctx.fillRect(58, 272, 58, 34);
  ctx.fillStyle = '#b71f2e'; ctx.fillRect(58, 272, 58, 9);
  ctx.strokeStyle = '#7c1420'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(87, 272, 15, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#ffd34d'; ctx.fillRect(80, 286, 14, 10);
  ctx.fillStyle = '#2f7fd0';
  ctx.beginPath(); ctx.moveTo(128, 306); ctx.lineTo(136, 272); ctx.lineTo(168, 272); ctx.lineTo(176, 306); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9be7ff'; ctx.fillRect(134, 272, 36, 7);
  ctx.fillStyle = '#c98d4b';
  ctx.beginPath(); ctx.moveTo(24, 306); ctx.lineTo(30, 268); ctx.lineTo(52, 268); ctx.lineTo(56, 306); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.moveTo(27, 282 + i * 9); ctx.lineTo(55, 282 + i * 9); ctx.stroke(); }
  ctx.fillStyle = '#5d4630'; ctx.fillRect(318, 196, 8, 112);
  ctx.fillStyle = '#274156'; ctx.fillRect(306, 168, 32, 30);
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath(); ctx.arc(322, 183, 9 + Math.sin(t * 5) * 1.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.moveTo(302, 168); ctx.lineTo(322, 150); ctx.lineTo(342, 168); ctx.closePath(); ctx.fill();

  // fisher (feet at 206,306), facing right
  const fx = 206; const fy = 306;
  const bob = Math.sin(t * 2.2) * 1.6;
  ctx.fillStyle = 'rgba(0,40,60,0.22)';
  ctx.beginPath(); ctx.ellipse(fx, fy + 4, 34, 6, 0, 0, TAU); ctx.fill();
  // legs + boots
  ctx.strokeStyle = '#274156'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx - 4, fy - 52); ctx.lineTo(fx - 14, fy - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 6, fy - 52); ctx.lineTo(fx + 18, fy - 4); ctx.stroke();
  ctx.fillStyle = '#e63946';
  ctx.fillRect(fx - 26, fy - 9, 24, 9);
  ctx.fillRect(fx + 8, fy - 9, 26, 9);
  // coat
  ctx.fillStyle = coatC;
  ctx.beginPath();
  ctx.moveTo(fx - 20, fy - 46);
  ctx.quadraticCurveTo(fx - 24, fy - 104 + bob, fx - 6, fy - 112 + bob);
  ctx.lineTo(fx + 18, fy - 110 + bob);
  ctx.quadraticCurveTo(fx + 28, fy - 76, fx + 22, fy - 46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd34d';
  ctx.fillRect(fx - 20, fy - 52, 43, 7);
  // scarf
  ctx.fillStyle = scarfC;
  ctx.beginPath(); ctx.ellipse(fx + 5, fy - 110 + bob, 17, 8, 0.2, 0, TAU); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(fx - 8, fy - 106 + bob);
  ctx.quadraticCurveTo(fx - 26 - Math.sin(t * 3) * 4, fy - 84, fx - 18, fy - 64);
  ctx.lineTo(fx - 4, fy - 70);
  ctx.closePath(); ctx.fill();
  // head + hat
  ctx.fillStyle = '#f2b98a';
  ctx.beginPath(); ctx.arc(fx + 7, fy - 128 + bob, 17, 0, TAU); ctx.fill();
  ctx.fillStyle = '#10222b';
  ctx.beginPath(); ctx.arc(fx + 15, fy - 130 + bob, 2.6, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#a85f3a'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(fx + 14, fy - 120 + bob, 6, 0.2, 1.7); ctx.stroke();
  ctx.fillStyle = 'rgba(255,120,110,0.55)';
  ctx.beginPath(); ctx.arc(fx + 8, fy - 121 + bob, 5, 0, TAU); ctx.fill();
  ctx.fillStyle = hatC;
  ctx.beginPath(); ctx.ellipse(fx + 6, fy - 141 + bob, 30, 8, -0.08, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(fx + 6, fy - 143 + bob, 17, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e63946'; ctx.fillRect(fx - 11, fy - 147 + bob, 34, 6);
  // arms to the rod grip
  const gripX = fx + 34; const gripY = fy - 88 + bob;
  ctx.strokeStyle = coatC; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(fx + 12, fy - 100 + bob); ctx.lineTo(gripX, gripY); ctx.stroke();
  const reelArm = reeling ? Math.sin(t * 16) * 7 : 0;
  ctx.beginPath(); ctx.moveTo(fx + 8, fy - 92 + bob); ctx.lineTo(gripX - 4, gripY + 16 + reelArm); ctx.stroke();
  ctx.fillStyle = '#f2b98a';
  ctx.beginPath(); ctx.arc(gripX, gripY, 6.5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 16 + reelArm, 6, 0, TAU); ctx.fill();
  // rod: quadratic with bend toward the water when a fish pulls
  const rodLen = 218;
  const tipX = gripX + Math.cos(rodAngle) * rodLen;
  const tipY = gripY + Math.sin(rodAngle) * rodLen + bend * 46;
  const midX = gripX + Math.cos(rodAngle) * rodLen * 0.55;
  const midY = gripY + Math.sin(rodAngle) * rodLen * 0.55 + bend * 14;
  ctx.strokeStyle = rodColor || '#8a5a30';
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(gripX - Math.cos(rodAngle) * 26, gripY - Math.sin(rodAngle) * 26);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
  for (const f of [0.35, 0.62, 0.86]) {
    const gx = gripX + (tipX - gripX) * f;
    const gy = gripY + (tipY - gripY) * f + bend * 10 * f;
    ctx.beginPath(); ctx.arc(gx, gy + 5, 4, 0, TAU); ctx.stroke();
  }
  // reel
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath(); ctx.arc(gripX - 2, gripY + 15, 10, 0, TAU); ctx.fill();
  ctx.fillStyle = '#274156';
  ctx.beginPath(); ctx.arc(gripX - 2, gripY + 15, 4.5, 0, TAU); ctx.fill();
  return { tipX, tipY, gripX, gripY };
}
