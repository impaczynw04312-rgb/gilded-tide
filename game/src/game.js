// Gilded Tide — a bright little fishing game.
// Cast with aim + power, read the nibbles, hook on the bite, then reel inside
// the safe tension zone while the fish surges. Four spots, 24 species, a tackle
// shop, harbour contracts, a timed derby, and one very golden legend.
import { makeRng, clamp, lerp, fmt, clockLabel, roundRect, panel, text, TAU } from './util.js';
import { SPECIES, BOSS, RARITY, rollSpecies, rollWeight, catchValue, drawFish, speciesById } from './fish.js';
import { SPOTS, WEATHERS, WATER_Y, W, H, drawScene, drawDockAndFisher } from './world.js';
import { RODS, BAITS, LINES, ACHIEVEMENTS, DERBY_RIVALS, makeQuest, dayRating } from './systems.js';
import { sfx, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const rng = makeRng(Number(params.get('seed')) || 20261213);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
let viewScale = 1; let viewX = 0; let viewY = 0;
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  viewScale = Math.min(canvas.width / W, canvas.height / H);
  viewX = (canvas.width - W * viewScale) / 2;
  viewY = (canvas.height - H * viewScale) / 2;
}
addEventListener('resize', resize);
resize();

// ---------- persistent save ----------
const SAVE_KEY = 'gilded-tide-save-v1';
function freshSave() {
  return {
    coins: 140, rod: 0, bait: 0, line: 0, unlocked: [true, false, false, false],
    journal: {}, achievements: [], totalCaught: 0, bestDay: 0, muted: false, days: 1,
  };
}
let save = freshSave();
try {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw && !shot) save = { ...freshSave(), ...JSON.parse(raw) };
} catch { /* private mode: play unsaved */ }
function persist() {
  if (shot) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* ignore */ }
}
setMuted(!!save.muted);

// ---------- session state ----------
const G = {
  t: 0, phase: 'aim', panel: null, paused: false,
  spot: 0, day: save.days || 1, minutes: 392, weather: 0, weatherTimer: 80,
  score: 0, dayCaught: 0, dayKg: 0, dayCoins: 0, bestFish: null,
  combo: 0, bestCombo: 0, legendMeter: 18,
  angle: -0.72, power: 0.55, chargeDir: 1,
  bobber: null, lureDepth: 120, pending: null, biteTimer: 0, biteWindow: 0,
  nibbleAt: [], nibbleIdx: 0, fight: null, catchCard: null, cardTimer: 0,
  quests: [makeQuest(rng), makeQuest(rng), makeQuest(rng)],
  log: [], toasts: [], particles: [], floaters: [], buttons: [],
  derby: null, derbyResult: null, summary: null, banner: null,
  ambient: [], mouse: { x: 800, y: 300, down: false }, keys: {},
  reelClick: 0, message: '', messageTimer: 0, casts: 0,
};
window.__game = G;

function say(msg) { G.message = msg; G.messageTimer = 3.2; statusEl.textContent = msg; }
function toast(title, sub, color = '#e08a00') {
  G.toasts.push({ title, sub, color, ttl: 3.6 });
  if (G.toasts.length > 3) G.toasts.shift();
}
function floater(x, y, str, color = '#083b4c', size = 22) {
  G.floaters.push({ x, y, str, color, size, ttl: 1.6 });
}
function burst(x, y, n, colors, speed = 160, gravity = 420) {
  for (let i = 0; i < n; i += 1) {
    const a = rng() * TAU; const v = speed * (0.35 + rng() * 0.85);
    G.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.55,
      ttl: 0.6 + rng() * 0.8, max: 1.4, r: 2 + rng() * 4,
      color: colors[Math.floor(rng() * colors.length)], gravity,
    });
  }
}
function splash(x, big = false) {
  burst(x, WATER_Y + 4, big ? 42 : 20, ['#ffffff', '#bdf3ff', '#7fe0f2'], big ? 240 : 150);
  sfx.splash(big);
}
function rod() { return RODS[save.rod]; }
function bait() { return BAITS[save.bait]; }
function lineGear() { return LINES[save.line]; }
function weather() { return WEATHERS[G.weather]; }
function goldenTime() { return G.minutes < 500 || G.minutes > 990; }
function luck() {
  return bait().luck + weather().luck + (goldenTime() ? 0.22 : 0)
    + (G.bobber && G.bobber.x > 920 ? 0.18 : G.bobber && G.bobber.x > 640 ? 0.08 : 0)
    + (G.lureDepth > 190 ? 0.14 : 0);
}
function journalCount() { return Object.keys(save.journal).filter((id) => id !== BOSS.id).length; }

function spawnAmbient() {
  G.ambient = [];
  const pool = SPECIES.filter((s) => s.spot === G.spot);
  for (let i = 0; i < 9; i += 1) {
    const sp = pool[Math.floor(rng() * pool.length)];
    G.ambient.push({
      sp, x: 380 + rng() * 850, y: 370 + rng() * 260,
      dir: rng() < 0.5 ? 1 : -1, speed: 22 + rng() * 42,
      size: 44 + rng() * 54, ph: rng() * TAU,
    });
  }
}
spawnAmbient();

// ---------- achievements & quests ----------
function award(id) {
  if (save.achievements.includes(id)) return;
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  if (!a) return;
  save.achievements.push(id);
  toast(`${a.icon} Achievement: ${a.name}`, a.desc, '#9b4dca');
  sfx.quest();
  persist();
}
function checkAchievements(catchInfo) {
  if (save.totalCaught >= 1) award('first');
  if (save.totalCaught >= 10) award('ten');
  if (save.totalCaught >= 50) award('fifty');
  if (catchInfo) {
    if (catchInfo.kg > 10) award('heavy');
    if (catchInfo.kg > 20) award('giant');
    if (catchInfo.sp.rarity >= 2) award('rare');
    if (catchInfo.sp.rarity >= 3) award('epic');
    if (catchInfo.sp.rarity >= 4 && catchInfo.sp.id !== BOSS.id) award('legend');
    if (catchInfo.sp.id === BOSS.id) award('boss');
    if (catchInfo.perfect) award('perfect');
  }
  if (G.bestCombo >= 5) award('combo5');
  if (journalCount() >= 12) award('album12');
  if (journalCount() >= 24) award('album24');
  if (save.coins >= 2000) award('rich');
  if (save.unlocked.every(Boolean)) award('explorer');
}
function questProgress(kind, amount) {
  for (let i = 0; i < G.quests.length; i += 1) {
    const q = G.quests[i];
    if (q.kind !== kind) continue;
    q.progress = kind === 'combo' ? Math.max(q.progress, amount) : q.progress + amount;
    if (q.progress >= q.goal) {
      save.coins += q.reward;
      G.dayCoins += q.reward;
      G.score += q.reward;
      toast(`${q.icon} Contract complete!`, `${q.label} · +${q.reward} coins`, '#1f9d63');
      sfx.quest();
      G.quests[i] = makeQuest(rng, Math.min(2, Math.floor(G.dayCaught / 6)));
      persist();
    }
  }
}

// ---------- casting & the bite ----------
function startCharge() {
  if (G.phase !== 'aim' || G.panel || G.paused) return;
  G.phase = 'charging';
  G.power = 0.12;
  G.chargeDir = 1;
}
function releaseCast() {
  if (G.phase !== 'charging') return;
  const tip = rodTip();
  const speed = (520 + G.power * 620) * rod().power;
  G.bobber = {
    x: tip.x, y: tip.y,
    vx: Math.cos(G.angle) * speed, vy: Math.sin(G.angle) * speed,
    landed: false,
  };
  G.phase = 'casting';
  G.casts += 1;
  G.minutes += 3;
  sfx.cast();
  say('Cast away!');
}
function rodTip() {
  // Mirrors drawDockAndFisher geometry so the line starts at the drawn tip.
  const bend = G.phase === 'fight' && G.fight ? clamp(G.fight.tension / 100, 0, 1) : 0;
  const gripX = 240; const gripY = 218 + Math.sin(G.t * 2.2) * 1.6;
  return {
    x: gripX + Math.cos(G.angle) * 218,
    y: gripY + Math.sin(G.angle) * 218 + bend * 46,
    gripX, gripY,
  };
}
function landBobber() {
  G.bobber.x = clamp(G.bobber.x, 390, 1236);
  G.bobber.y = WATER_Y + 2;
  G.bobber.landed = true;
  G.phase = 'waiting';
  splash(G.bobber.x, G.power > 0.8);
  const zone = G.bobber.x > 920 ? 'the Deep (+rare)' : G.bobber.x > 640 ? 'the Reef' : 'the Shallows';
  say(`Lure down in ${zone}. Watch the bobber… ↑↓ sets depth.`);
  armBite();
}
function armBite() {
  const bossReady = G.legendMeter >= 100;
  G.pending = bossReady
    ? { sp: BOSS, kg: rollWeight(BOSS, rng), boss: true }
    : { sp: rollSpecies(G.spot, luck(), rng), kg: 0, boss: false };
  if (!G.pending.boss) G.pending.kg = rollWeight(G.pending.sp, rng);
  const rate = bait().bite * weather().bite * (goldenTime() ? 1.2 : 1);
  G.biteTimer = (2.2 + rng() * 4.2) / rate;
  G.nibbleAt = [0.45, 0.75].map((f) => G.biteTimer * f);
  G.nibbleIdx = 0;
  if (bossReady) {
    G.banner = { title: '✦ THE GILDED LEVIATHAN STIRS ✦', sub: 'Something enormous is circling your lure…', ttl: 3 };
  }
}
function startBite() {
  G.phase = 'bite';
  G.biteWindow = G.pending.boss ? 0.95 : 0.85;
  G.biteAge = 0;
  splash(G.bobber.x, true);
  floater(G.bobber.x, WATER_Y - 64, '!', '#e63946', 54);
  sfx.bite();
  say('BITE! Press SPACE / click NOW!');
}
function missBite() {
  G.combo = 0;
  say('It slipped the hook… the lure stays down.');
  floater(G.bobber.x, WATER_Y - 50, 'missed…', '#e63946', 24);
  G.phase = 'waiting';
  armBite();
}
function hookFish() {
  if (G.phase !== 'bite') return;
  const perfect = G.biteAge <= 0.32;
  const sp = G.pending.sp;
  const dist = Math.max(180, G.bobber.x - 352);
  G.fight = {
    sp, kg: G.pending.kg, boss: G.pending.boss, perfect,
    dist, startDist: dist, tension: perfect ? 34 : 52,
    stamina: (0.65 + sp.str * 0.55) * (perfect ? 0.82 : 1),
    maxStamina: 0.65 + sp.str * 0.55,
    integrity: 100, surgeIn: 1.6 + rng() * 2.2, surgeWarn: 0, surging: 0,
    thrash: rng() * TAU,
  };
  G.phase = 'fight';
  splash(G.bobber.x, true);
  floater(G.bobber.x, WATER_Y - 78, perfect ? 'PERFECT HOOK!' : 'HOOKED!', perfect ? '#e08a00' : '#0e7c86', 32);
  sfx.hook(perfect);
  if (perfect) { G.score += 60; questProgress('perfect', 1); }
  say(`${sp.name} on the line! Hold to reel — keep tension in the green, ease off on surges!`);
}
function endFight(caught) {
  const f = G.fight;
  G.fight = null;
  G.bobber = null;
  if (!caught) {
    G.combo = 0;
    if (f.boss) G.legendMeter = 45;
    G.phase = 'aim';
    say(f.integrity <= 0 ? 'The line snapped! A stronger line would forgive that.' : 'It shook free at the dock…');
    floater(640, 300, 'ESCAPED', '#e63946', 40);
    sfx.snap();
    return;
  }
  G.combo += 1;
  G.bestCombo = Math.max(G.bestCombo, G.combo);
  const value = catchValue(f.sp, f.kg, G.combo);
  const isNew = !save.journal[f.sp.id];
  const entry = save.journal[f.sp.id] || { n: 0, best: 0 };
  entry.n += 1;
  entry.best = Math.max(entry.best, f.kg);
  save.journal[f.sp.id] = entry;
  save.coins += value;
  save.totalCaught += 1;
  G.dayCaught += 1;
  G.dayKg += f.kg;
  G.dayCoins += value;
  const gained = value + f.sp.rarity * 90 + (f.perfect ? 60 : 0) + G.combo * 12;
  G.score += gained;
  if (!G.bestFish || f.kg > G.bestFish.kg) G.bestFish = { sp: f.sp, kg: f.kg };
  G.legendMeter = f.boss ? 0 : clamp(G.legendMeter + 5 + f.sp.rarity * 9, 0, 100);
  G.log.unshift({ sp: f.sp, kg: f.kg, value });
  G.log = G.log.slice(0, 6);
  if (G.derby) G.derby.kg += f.kg;
  questProgress('catch', 1);
  questProgress('weight', f.kg);
  if (f.sp.rarity >= 2) questProgress('rare', 1);
  questProgress('combo', G.combo);
  if (isNew && f.sp.id !== BOSS.id) questProgress('species', 1);
  checkAchievements({ sp: f.sp, kg: f.kg, perfect: f.perfect });
  G.catchCard = { sp: f.sp, kg: f.kg, value, isNew, perfect: f.perfect, combo: G.combo, gained };
  G.cardTimer = G.derby ? 1.5 : 3.4;
  G.phase = 'catchcard';
  burst(352, WATER_Y - 30, f.sp.rarity >= 3 ? 70 : 36,
    ['#ffd34d', '#ffffff', '#7fe0f2', f.sp.c[0]], 230);
  sfx.fanfare(f.sp.rarity);
  sfx.coin();
  say(`Caught ${f.sp.name} — ${f.kg.toFixed(1)} kg, +${value} coins!`);
  persist();
}

// ---------- derby & day ----------
function startDerby() {
  if (G.derby || G.phase !== 'aim' || G.panel) return;
  G.derby = {
    timeLeft: 90, kg: 0,
    rivals: DERBY_RIVALS.map((r) => ({ ...r, kg: 0 })),
  };
  G.banner = { title: '🏁 HARBOUR DERBY — 90 SECONDS 🏁', sub: 'Most total weight wins. Cast fast, reel brave!', ttl: 3 };
  sfx.derby();
  say('Derby started! Land as much weight as you can.');
}
function endDerby() {
  const rows = [
    { name: 'You', icon: '🎣', kg: G.derby.kg, you: true },
    ...G.derby.rivals.map((r) => ({ name: r.name, icon: r.icon, kg: r.kg })),
  ].sort((a, b) => b.kg - a.kg);
  const place = rows.findIndex((r) => r.you) + 1;
  const prize = [500, 300, 180, 100, 60, 40][place - 1] || 40;
  save.coins += prize;
  G.dayCoins += prize;
  G.score += prize;
  if (place === 1) award('derby');
  G.derbyResult = { rows, place, prize };
  G.derby = null;
  G.panel = 'derbyResult';
  sfx.fanfare(place === 1 ? 4 : 1);
  persist();
}
function endDay() {
  const rating = dayRating(G.score);
  G.summary = {
    day: G.day, score: G.score, caught: G.dayCaught, kg: G.dayKg,
    coins: G.dayCoins, best: G.bestFish, combo: G.bestCombo,
    rating, species: journalCount(),
  };
  save.bestDay = Math.max(save.bestDay, G.score);
  G.panel = 'summary';
  G.phase = 'aim';
  G.bobber = null;
  G.fight = null;
  persist();
}
function nextDay() {
  G.day += 1;
  save.days = G.day;
  G.minutes = 392;
  G.score = 0; G.dayCaught = 0; G.dayKg = 0; G.dayCoins = 0;
  G.bestFish = null; G.combo = 0; G.bestCombo = 0;
  G.weather = Math.floor(rng() * WEATHERS.length);
  G.quests = [makeQuest(rng), makeQuest(rng), makeQuest(rng)];
  G.panel = null;
  G.phase = 'aim';
  spawnAmbient();
  say(`Day ${G.day} dawns over ${SPOTS[G.spot].name}. ${weather().icon} ${weather().name} — ${weather().note}.`);
  persist();
}
function travelTo(i) {
  if (!save.unlocked[i]) {
    if (save.coins >= SPOTS[i].unlock) {
      save.coins -= SPOTS[i].unlock;
      save.unlocked[i] = true;
      toast(`🗺 Spot unlocked: ${SPOTS[i].name}`, SPOTS[i].tag, '#0e7c86');
      sfx.unlock();
      checkAchievements(null);
      persist();
    } else {
      say(`${SPOTS[i].name} needs ${fmt(SPOTS[i].unlock)} coins to unlock.`);
      return;
    }
  }
  G.spot = i;
  G.phase = 'aim';
  G.bobber = null;
  G.fight = null;
  G.panel = null;
  spawnAmbient();
  say(`Now fishing ${SPOTS[i].name} — ${SPOTS[i].tag}.`);
}

// ---------- update ----------
const holding = () => !!(G.keys.Space || G.mouse.down);
function update(dt) {
  G.t += dt;
  if (G.messageTimer > 0) G.messageTimer -= dt;
  if (G.banner) { G.banner.ttl -= dt; if (G.banner.ttl <= 0) G.banner = null; }
  for (const t of G.toasts) t.ttl -= dt;
  G.toasts = G.toasts.filter((t) => t.ttl > 0);
  for (const p of G.particles) {
    p.ttl -= dt; p.vy += p.gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt;
  }
  G.particles = G.particles.filter((p) => p.ttl > 0);
  for (const f of G.floaters) { f.ttl -= dt; f.y -= 34 * dt; }
  G.floaters = G.floaters.filter((f) => f.ttl > 0);
  for (const a of G.ambient) {
    a.x += a.dir * a.speed * dt;
    if (a.x > 1260) { a.x = 1260; a.dir = -1; }
    if (a.x < 360) { a.x = 360; a.dir = 1; }
  }
  if (G.paused || G.panel) return;

  // clock & weather (paused during a derby so the race is pure)
  if (!G.derby && !shot) {
    G.minutes += dt * 1.15;
    G.weatherTimer -= dt;
    if (G.weatherTimer <= 0) {
      G.weatherTimer = 75 + rng() * 50;
      G.weather = Math.floor(rng() * WEATHERS.length);
      say(`${weather().icon} Weather turns: ${weather().name} — ${weather().note}.`);
    }
    if (G.minutes >= 1110 && G.phase === 'aim') endDay();
  }
  if (G.derby) {
    G.derby.timeLeft -= dt;
    for (const r of G.derby.rivals) {
      if (rng() < dt * 0.16 * r.pace) r.kg += 0.4 + rng() * 2.6 * r.pace;
    }
    if (G.derby.timeLeft <= 0) { endDerby(); return; }
  }

  if (G.phase === 'aim') {
    if (G.keys.ArrowLeft || G.keys.KeyA) G.angle = clamp(G.angle - dt * 0.9, -1.25, -0.18);
    if (G.keys.ArrowRight || G.keys.KeyD) G.angle = clamp(G.angle + dt * 0.9, -1.25, -0.18);
    if (G.keys.ArrowUp) G.power = clamp(G.power + dt * 0.7, 0.1, 1);
    if (G.keys.ArrowDown) G.power = clamp(G.power - dt * 0.7, 0.1, 1);
  } else if (G.phase === 'charging') {
    G.power += G.chargeDir * dt * 1.15;
    if (G.power >= 1) { G.power = 1; G.chargeDir = -1; }
    if (G.power <= 0.1) { G.power = 0.1; G.chargeDir = 1; }
  } else if (G.phase === 'casting') {
    const b = G.bobber;
    b.vy += 760 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y >= WATER_Y && b.vy > 0) landBobber();
  } else if (G.phase === 'waiting') {
    if (G.keys.ArrowUp) G.lureDepth = clamp(G.lureDepth - dt * 130, 55, 265);
    if (G.keys.ArrowDown) G.lureDepth = clamp(G.lureDepth + dt * 130, 55, 265);
    G.biteTimer -= dt;
    if (G.nibbleIdx < G.nibbleAt.length && G.biteTimer <= G.nibbleAt[G.nibbleIdx]) {
      G.nibbleIdx += 1;
      floater(G.bobber.x + 16, WATER_Y - 34, '…', '#ffffff', 30);
      burst(G.bobber.x, WATER_Y + 2, 6, ['#ffffff', '#bdf3ff'], 80);
      sfx.nibble();
    }
    if (G.biteTimer <= 0) startBite();
  } else if (G.phase === 'bite') {
    G.biteAge += dt;
    if (G.biteAge > G.biteWindow) missBite();
  } else if (G.phase === 'fight') {
    updateFight(dt);
  } else if (G.phase === 'catchcard') {
    G.cardTimer -= dt;
    if (G.cardTimer <= 0) { G.catchCard = null; G.phase = 'aim'; }
  }
}

function updateFight(dt) {
  const f = G.fight;
  const hold = holding();
  const leanPull = G.keys.ArrowRight || G.keys.KeyD;
  const leanEase = G.keys.ArrowLeft || G.keys.KeyA;
  // surge cycle: warning (fish flashes, ease off!) then the run
  if (f.surgeWarn > 0) {
    f.surgeWarn -= dt;
    if (f.surgeWarn <= 0) { f.surging = 1.15; sfx.surge(); floater(880, 250, 'SURGE — EASE OFF!', '#e63946', 30); }
  } else if (f.surging > 0) {
    f.surging -= dt;
    if (f.surging <= 0) f.surgeIn = (2.0 + rng() * 2.4) / (0.7 + f.sp.str * 0.35);
  } else {
    f.surgeIn -= dt;
    if (f.surgeIn <= 0) {
      f.surgeWarn = 0.75;
      floater(880, 250, '⚠ it is about to run…', '#e08a00', 26);
    }
  }
  const surgeFactor = f.surging > 0 ? 1.9 : 1;
  if (hold) {
    f.tension += (30 + f.sp.str * 17) * surgeFactor / rod().control * dt * (leanPull ? 1.3 : 1);
    const inGreen = f.tension >= 32 && f.tension <= 78;
    const reelRate = (46 + rod().power * 30) * (inGreen ? 1.45 : 0.8) * (leanPull ? 1.25 : 1)
      / (0.75 + f.sp.str * 0.45);
    if (f.surging <= 0) {
      f.dist -= reelRate * dt;
      f.stamina -= dt * (inGreen ? 0.16 : 0.09);
    } else {
      f.dist += 26 * f.sp.str * dt; // holding through a surge loses ground
    }
    G.reelClick -= dt;
    if (G.reelClick <= 0) { G.reelClick = 0.09; sfx.reel(); }
  } else {
    f.tension -= (leanEase ? 78 : 56) * dt;
    f.dist += (f.surging > 0 ? 58 * f.sp.str : 13 * f.sp.str) * dt;
    f.stamina = Math.min(f.maxStamina, f.stamina + dt * 0.022);
  }
  // a tired fish comes easier and surges weaker
  if (f.stamina <= 0) {
    f.dist -= 95 * dt;
    f.tension -= 16 * dt;
  }
  f.tension = clamp(f.tension, 0, 112);
  f.dist = clamp(f.dist, 0, f.startDist + 130);
  if (f.tension > 90) {
    f.integrity -= (f.tension - 90) * 1.5 / lineGear().strength * dt;
    if (rng() < dt * 8) floater(880, 300, 'LINE STRAINING!', '#e63946', 24);
  } else if (f.tension < 62) {
    f.integrity = Math.min(100, f.integrity + dt * 3.5);
  }
  if (rng() < dt * 3) {
    const fx = 352 + f.dist;
    burst(fx, WATER_Y + 6, 5, ['#ffffff', '#bdf3ff'], 110);
  }
  if (f.integrity <= 0) endFight(false);
  else if (f.dist <= 6) endFight(true);
  else if (f.dist >= f.startDist + 128) { f.integrity = 1; endFight(false); }
}

// ---------- input ----------
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const px = (e.clientX - r.left) * (canvas.width / r.width);
  const py = (e.clientY - r.top) * (canvas.height / r.height);
  return { x: (px - viewX) / viewScale, y: (py - viewY) / viewScale };
}
canvas.addEventListener('pointermove', (e) => {
  const p = toGame(e);
  G.mouse.x = p.x; G.mouse.y = p.y;
  if (G.phase === 'aim' && !G.panel && p.x > 300) {
    const tip = { x: 240, y: 218 };
    G.angle = clamp(Math.atan2(p.y - tip.y, p.x - tip.x), -1.25, -0.18);
  }
});
canvas.addEventListener('pointerdown', (e) => {
  const p = toGame(e);
  G.mouse.x = p.x; G.mouse.y = p.y;
  const btn = [...G.buttons].reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (btn) { sfx.click(); btn.action(); return; }
  if (G.panel || G.paused) return;
  G.mouse.down = true;
  if (G.phase === 'aim') startCharge();
  else if (G.phase === 'bite') hookFish();
  else if (G.phase === 'catchcard') { G.catchCard = null; G.phase = 'aim'; }
});
addEventListener('pointerup', () => {
  if (G.mouse.down && G.phase === 'charging') releaseCast();
  G.mouse.down = false;
});
addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  G.keys[e.code] = true;
  const k = e.code;
  if (k === 'KeyM') {
    setMuted(!isMuted());
    save.muted = isMuted();
    say(isMuted() ? 'Sound off.' : 'Sound on.');
    persist();
    return;
  }
  if (k === 'Escape') { G.panel = null; G.paused = false; return; }
  if (k === 'KeyH' || k === 'KeyP') {
    G.paused = !G.paused;
    G.panel = G.paused ? 'help' : null;
    return;
  }
  if (G.panel) {
    if (k === 'Enter' && G.panel === 'summary') nextDay();
    if (k === 'Enter' && G.panel === 'derbyResult') G.panel = null;
    return;
  }
  if (k === 'KeyJ') { G.panel = 'journal'; return; }
  if (k === 'KeyB') { G.panel = 'shop'; return; }
  if (k === 'KeyG') { G.panel = 'map'; return; }
  if (k === 'KeyT') { startDerby(); return; }
  if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(k) && G.phase === 'aim') {
    travelTo(Number(k.slice(-1)) - 1);
    return;
  }
  if (k === 'Space' || k === 'Enter') {
    if (G.phase === 'aim') startCharge();
    else if (G.phase === 'bite') hookFish();
    else if (G.phase === 'catchcard') { G.catchCard = null; G.phase = 'aim'; }
  }
});
addEventListener('keyup', (e) => {
  G.keys[e.code] = false;
  if (e.code === 'Space' && G.phase === 'charging') releaseCast();
});

// ---------- rendering ----------
function button(x, y, w, h, label, action, opts = {}) {
  const hover = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  roundRect(ctx, x, y, w, h, 11);
  ctx.fillStyle = opts.disabled ? 'rgba(160,175,185,0.9)'
    : hover ? (opts.hover || '#ffd34d') : (opts.fill || 'rgba(255,252,240,0.95)');
  ctx.fill();
  ctx.strokeStyle = opts.stroke || '#0e6b7a';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 16,
    opts.disabled ? '#5a6b74' : (opts.color || '#083b4c'), 'center', 800);
  if (!opts.disabled) G.buttons.push({ x, y, w, h, action });
}
function chip(x, y, label, fill = 'rgba(8,59,76,0.72)', color = '#ffffff', size = 15) {
  ctx.font = `800 ${size}px "Trebuchet MS", system-ui, sans-serif`;
  const w = ctx.measureText(label).width + 24;
  roundRect(ctx, x, y, w, 30, 15);
  ctx.fillStyle = fill;
  ctx.fill();
  text(ctx, label, x + w / 2, y + 16, size, color, 'center', 800);
  return w;
}
function bar(x, y, w, h, frac, color, bg = 'rgba(8,59,76,0.25)') {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  if (frac > 0) {
    roundRect(ctx, x, y, Math.max(h, w * clamp(frac, 0, 1)), h, h / 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

function drawAimPreview(tip) {
  const speed = (520 + G.power * 620) * rod().power;
  let x = tip.x; let y = tip.y;
  let vx = Math.cos(G.angle) * speed; let vy = Math.sin(G.angle) * speed;
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  for (let i = 0; i < 42; i += 1) {
    const dt = 0.045;
    vy += 760 * dt; x += vx * dt; y += vy * dt;
    if (y > WATER_Y) break;
    if (i % 2 === 0) {
      ctx.beginPath(); ctx.arc(x, y, 4.2 - i * 0.05, 0, TAU); ctx.fill();
    }
  }
  // landing ring + zone label
  const lx = clamp(x, 390, 1236);
  ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(lx, WATER_Y + 6, 30 + Math.sin(G.t * 5) * 5, 9, 0, 0, TAU); ctx.stroke();
  const zone = lx > 920 ? 'DEEP · +rare' : lx > 640 ? 'REEF' : 'SHALLOWS';
  chip(lx - 62, WATER_Y - 44, zone, 'rgba(224,138,0,0.92)', '#ffffff', 14);
}

function drawLineAndBobber(tip) {
  const b = G.bobber;
  if (!b) return;
  let endX = b.x; let endY = b.y;
  if (G.phase === 'waiting' || G.phase === 'bite') {
    endY = WATER_Y + G.lureDepth;
  } else if (G.phase === 'fight' && G.fight) {
    endX = 352 + G.fight.dist;
    endY = WATER_Y + clamp(46 + G.fight.dist * 0.24, 46, 215)
      + Math.sin(G.t * 7 + G.fight.thrash) * 16;
    if (G.fight.stamina <= 0) endY = WATER_Y + 34;
  }
  const tension = G.phase === 'fight' && G.fight ? G.fight.tension : 18;
  const sag = clamp(90 - tension * 0.85, 4, 90);
  for (const [style, width] of [['rgba(8,59,76,0.8)', 5],
    [tension > 90 ? '#e63946' : '#ffffff', tension > 78 ? 3 : 2.4]]) {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + endX) / 2, Math.max(tip.y, endY) + sag * 0.4, endX, endY);
    ctx.stroke();
  }
  if (G.phase === 'casting') {
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(b.x, b.y - 3, 5, 0, TAU); ctx.fill();
  }
  if (G.phase === 'waiting' || G.phase === 'bite') {
    const dip = G.phase === 'bite' ? 13 + Math.sin(G.t * 26) * 4 : Math.sin(G.t * 3.2) * 3;
    // bobber
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(b.x, WATER_Y + dip, 11, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(b.x, WATER_Y + dip, 11, Math.PI, TAU); ctx.fill();
    ctx.strokeStyle = '#083b4c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(b.x, WATER_Y + dip - 11); ctx.lineTo(b.x, WATER_Y + dip - 24); ctx.stroke();
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath(); ctx.arc(b.x, WATER_Y + dip - 27, 5, 0, TAU); ctx.fill();
    // rings
    ctx.strokeStyle = G.phase === 'bite' ? 'rgba(230,57,70,0.9)' : 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 2; i += 1) {
      const r = 20 + ((G.t * 42 + i * 22) % 44);
      ctx.beginPath(); ctx.ellipse(b.x, WATER_Y + 8, r, r * 0.3, 0, 0, TAU); ctx.stroke();
    }
    // lure
    const ly = WATER_Y + G.lureDepth + Math.sin(G.t * 2.6) * 5;
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath(); ctx.ellipse(b.x, ly, 13, 7, 0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(b.x + 8, ly - 4, 4, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(b.x - 4, ly + 10, 6, 0.3, 2.6); ctx.stroke();
    // the approaching fish, circling closer as the bite nears
    if (G.pending) {
      const closeness = G.phase === 'bite' ? 1 : clamp(1 - G.biteTimer / 6, 0.15, 0.92);
      const fx = b.x + Math.cos(G.t * 1.7) * (150 - closeness * 118);
      const fy = ly + Math.sin(G.t * 2.3) * 26;
      const dir = Math.cos(G.t * 1.7) > 0 ? -1 : 1;
      drawFish(ctx, G.pending.sp, fx, fy, G.pending.boss ? 190 : 86, dir, G.t,
        { alpha: G.pending.boss ? 0.55 : 0.92 });
    }
    chip(b.x - 74, WATER_Y + G.lureDepth + 22,
      G.lureDepth > 190 ? 'deep lure · +rare' : G.lureDepth > 110 ? 'mid lure' : 'shallow lure',
      'rgba(8,59,76,0.55)', '#ffffff', 13);
  }
  if (G.phase === 'fight' && G.fight) {
    const f = G.fight;
    const size = clamp(74 + f.kg * 7, 84, 215);
    const flash = f.surgeWarn > 0 && Math.sin(G.t * 18) > 0;
    ctx.save();
    if (flash) { ctx.shadowColor = '#ffd34d'; ctx.shadowBlur = 34; }
    drawFish(ctx, f.sp, endX, endY, size, -1, G.t * 1.7, { phase: f.thrash });
    ctx.restore();
    if (f.surging > 0) {
      burst(endX + size * 0.3, WATER_Y + 6, 2, ['#ffffff', '#bdf3ff'], 150);
    }
  }
}

function drawHud() {
  // top bar
  ctx.fillStyle = 'rgba(255,250,232,0.94)';
  ctx.fillRect(0, 0, W, 56);
  ctx.fillStyle = '#f2b705';
  ctx.fillRect(0, 56, W, 4);
  text(ctx, '🎣 GILDED TIDE', 14, 29, 23, '#083b4c', 'left', 900);
  let x = 228;
  x += chip(x, 13, `🪙 ${fmt(save.coins)}`, '#fff3c4', '#8a5a00', 15) + 6;
  x += chip(x, 13, `Day ${G.day} · ${clockLabel(G.minutes)}`, '#dff6ff', '#083b4c', 14) + 6;
  x += chip(x, 13, `${weather().icon} ${weather().name}`, '#e6ffe9', '#14663c', 14) + 6;
  if (G.combo >= 2) x += chip(x, 13, `🔥 ×${G.combo}`, '#ffe3d3', '#b34700', 14) + 6;
  x += chip(x, 13, `★ ${fmt(G.score)}`, '#efe6ff', '#5b2ea6', 14) + 6;
  // buttons right
  const labels = [
    ['📖 Journal', () => { G.panel = 'journal'; }],
    ['🛒 Shop', () => { G.panel = 'shop'; }],
    ['🗺 Spots', () => { G.panel = 'map'; }],
    ['🏁 Derby', () => startDerby()],
    ['? Help', () => { G.paused = true; G.panel = 'help'; }],
  ];
  let bx = W - 14;
  for (let i = labels.length - 1; i >= 0; i -= 1) {
    const w = 92;
    bx -= w;
    button(bx, 9, w, 38, labels[i][0], labels[i][1], { size: 14 });
    bx -= 7;
  }

  // contracts + tackle card, bottom-left (the fisher owns the top-left)
  panel(ctx, 14, 436, 272, 220, 'rgba(255,252,240,0.93)');
  text(ctx, '📋 CONTRACTS', 28, 458, 15, '#0e6b7a', 'left', 900);
  text(ctx, `📍 ${SPOTS[G.spot].name}`, 272, 458, 13, '#8c2b4f', 'right', 800);
  G.quests.forEach((q, i) => {
    const y = 484 + i * 32;
    text(ctx, `${q.icon} ${q.label}`, 28, y, 14.5, '#083b4c', 'left', 700);
    text(ctx, `+${q.reward}🪙`, 272, y, 13.5, '#8a5a00', 'right', 800);
    bar(28, y + 9, 200, 7, q.progress / q.goal, '#1f9d63');
    text(ctx, `${Math.min(q.goal, Math.floor(q.progress * 10) / 10)}/${q.goal}`, 272, y + 12, 11, '#5a7b8c', 'right', 700);
  });
  text(ctx, `🎣 ${rod().name} · ${bait().icon} ${bait().name}`, 28, 588, 13.5, '#083b4c', 'left', 800);
  text(ctx, `${lineGear().name} · Album ${journalCount()}/24 · caught ${save.totalCaught}`, 28, 610, 12.5, '#5a7b8c', 'left', 700);
  text(ctx, '✦ Legend', 28, 634, 12.5, '#8a5a00', 'left', 900);
  bar(96, 628, 150, 12, G.legendMeter / 100, G.legendMeter >= 100 ? '#e63946' : '#f2b705');
  text(ctx, `${Math.round(G.legendMeter)}%`, 272, 634, 12.5, '#8a5a00', 'right', 900);

  // derby leaderboard
  if (G.derby) {
    const rows = [
      { name: 'You', icon: '🎣', kg: G.derby.kg, you: true },
      ...G.derby.rivals,
    ].sort((a, b) => b.kg - a.kg);
    panel(ctx, W - 252, 72, 238, 196, 'rgba(255,244,214,0.95)', '#e08a00');
    text(ctx, `🏁 DERBY · ${Math.ceil(G.derby.timeLeft)}s`, W - 133, 94, 18, '#8a5a00', 'center', 900);
    rows.forEach((r, i) => {
      const y = 126 + i * 24;
      if (r.you) { roundRect(ctx, W - 242, y - 11, 218, 22, 8); ctx.fillStyle = '#ffd34d'; ctx.fill(); }
      text(ctx, `${i + 1}. ${r.icon} ${r.name}`, W - 234, y, 15, '#083b4c', 'left', r.you ? 900 : 700);
      text(ctx, `${r.kg.toFixed(1)} kg`, W - 32, y, 15, '#083b4c', 'right', 800);
    });
  }

  // fight gauge, right
  if (G.phase === 'fight' && G.fight) {
    const f = G.fight;
    const gx = W - 118; const gy = G.derby ? 284 : 86; const gh = 212;
    panel(ctx, gx - 66, gy - 14, 172, gh + 162, 'rgba(255,252,240,0.94)',
      f.surging > 0 ? '#e63946' : '#0e6b7a');
    text(ctx, f.boss ? '🐉 LEVIATHAN' : f.sp.name.toUpperCase(), gx + 20, gy + 8, 15, '#083b4c', 'center', 900);
    text(ctx, `≈ ${f.kg.toFixed(1)} kg · ${RARITY[f.sp.rarity].name}`, gx + 20, gy + 30, 13, RARITY[f.sp.rarity].color, 'center', 800);
    // tension column with safe zone
    const tx = gx + 6; const ty = gy + 48;
    roundRect(ctx, tx, ty, 30, gh, 14);
    ctx.fillStyle = '#dbe9ee'; ctx.fill();
    const greenY = ty + gh * (1 - 0.78);
    const greenH = gh * (0.78 - 0.32);
    ctx.fillStyle = '#37c978';
    ctx.fillRect(tx, greenY, 30, greenH);
    ctx.fillStyle = '#ffb020';
    ctx.fillRect(tx, ty, 30, gh * 0.1);
    const fillH = gh * clamp(f.tension / 100, 0, 1);
    roundRect(ctx, tx, ty + gh - fillH, 30, fillH, 12);
    ctx.fillStyle = f.tension > 90 ? '#e63946' : f.tension > 78 ? '#ff8c1a' : '#0e7c86';
    ctx.fill();
    ctx.strokeStyle = '#1f9d63'; ctx.lineWidth = 3;
    ctx.strokeRect(tx - 2, greenY, 34, greenH);
    text(ctx, 'TENSION', tx + 15, ty + gh + 18, 12, '#083b4c', 'center', 900);
    text(ctx, 'SAFE', tx + 52, greenY + greenH / 2, 12, '#14663c', 'left', 900);
    text(ctx, 'SNAP!', tx + 52, ty + 14, 12, '#e63946', 'left', 900);
    // stamina + integrity + distance
    const by = ty + gh + 38;
    text(ctx, 'Fish stamina', gx - 52, by, 12.5, '#33586b', 'left', 800);
    bar(gx - 52, by + 10, 140, 10, clamp(f.stamina / f.maxStamina, 0, 1), '#9b4dca');
    text(ctx, 'Line integrity', gx - 52, by + 36, 12.5, '#33586b', 'left', 800);
    bar(gx - 52, by + 46, 140, 10, f.integrity / 100, f.integrity < 35 ? '#e63946' : '#2f7fd0');
    text(ctx, `To dock: ${Math.max(0, Math.round(f.dist / 9))} m`, gx + 20, by + 74, 14, '#083b4c', 'center', 900);
  }

  // bottom log + controls strip
  ctx.fillStyle = 'rgba(255,250,232,0.92)';
  ctx.fillRect(0, H - 52, W, 52);
  ctx.fillStyle = '#f2b705';
  ctx.fillRect(0, H - 52, W, 3);
  text(ctx, '🧺 Creel:', 16, H - 26, 15, '#083b4c', 'left', 900);
  let lx = 96;
  if (G.log.length === 0) text(ctx, 'empty — the tide provides', lx, H - 26, 14, '#5a7b8c', 'left', 600);
  for (const e of G.log) {
    lx += chip(lx, H - 41, `${e.sp.name} ${e.kg.toFixed(1)}kg +${e.value}🪙`,
      e.sp.rarity >= 3 ? '#ffe9b0' : '#dff6ff', '#083b4c', 13) + 7;
    if (lx > 600) break;
  }
  text(ctx, 'SPACE cast/hook/reel · ease on surge · J/B/G/T · M sound',
    W - 16, H - 26, 13.5, '#33586b', 'right', 700);

  // contextual prompt pill
  const prompts = {
    aim: '🎯 Aim with mouse / ←→ · HOLD Space or mouse to charge the cast',
    charging: 'Release to cast — farther water, rarer fish!',
    casting: '…',
    waiting: '👀 Watch the bobber — nibbles first, then the real bite. ↑↓ lure depth',
    bite: '‼ BITE — SPACE / CLICK NOW ‼',
    fight: holding() ? 'Reeling… watch the tension!' : 'HOLD Space / mouse to reel · release to ease tension',
    catchcard: 'Space / click to cast again',
  };
  const prompt = prompts[G.phase];
  if (prompt && !G.panel) {
    ctx.font = '800 19px "Trebuchet MS", system-ui, sans-serif';
    const w = ctx.measureText(prompt).width + 44;
    roundRect(ctx, W / 2 - w / 2, H - 108, w, 42, 21);
    ctx.fillStyle = G.phase === 'bite' ? '#e63946' : 'rgba(8,59,76,0.82)';
    ctx.fill();
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, prompt, W / 2, H - 86, 19, '#ffffff', 'center', 800);
  }
  // power meter while aiming/charging
  if (G.phase === 'aim' || G.phase === 'charging') {
    const px = 352; const py = H - 152;
    text(ctx, 'CAST POWER', px, py - 14, 13, '#ffffff', 'left', 900);
    bar(px, py, 300, 18, G.power, G.power > 0.85 ? '#e63946' : G.power > 0.55 ? '#ffb020' : '#37c978',
      'rgba(8,59,76,0.55)');
    for (const f of [0.33, 0.66]) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 300 * f, py - 3, 3, 24);
    }
  }
  if (G.messageTimer > 0 && G.message) {
    chip(352, 70, G.message, 'rgba(255,252,240,0.94)', '#083b4c', 15);
  }
  // banner
  if (G.banner) {
    const a = clamp(G.banner.ttl, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    panel(ctx, W / 2 - 360, 118, 720, 84, 'rgba(255,243,196,0.96)', '#e08a00');
    text(ctx, G.banner.title, W / 2, 150, 27, '#8a5a00', 'center', 900);
    text(ctx, G.banner.sub, W / 2, 182, 16, '#5a4630', 'center', 700);
    ctx.restore();
  }
  // toasts, bottom-left above strip
  G.toasts.forEach((t, i) => {
    const y = H - 150 - i * 58;
    ctx.save();
    ctx.globalAlpha = clamp(t.ttl, 0, 1);
    panel(ctx, 300, y, 340, 50, 'rgba(255,252,240,0.96)', t.color);
    text(ctx, t.title, 314, y + 17, 15.5, '#083b4c', 'left', 900);
    text(ctx, t.sub, 314, y + 37, 13.5, '#5a7b8c', 'left', 700);
    ctx.restore();
  });
  for (const f of G.floaters) {
    ctx.save();
    ctx.globalAlpha = clamp(f.ttl, 0, 1);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 4;
    ctx.font = `900 ${f.size}px "Trebuchet MS", system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeText(f.str, f.x, f.y);
    text(ctx, f.str, f.x, f.y, f.size, f.color, 'center', 900);
    ctx.restore();
  }
}

function drawCatchCard() {
  const c = G.catchCard;
  if (!c) return;
  const x = W / 2 - 270; const y = 150;
  panel(ctx, x, y, 540, 330, 'rgba(255,252,240,0.97)', RARITY[c.sp.rarity].color);
  text(ctx, c.isNew ? '✦ NEW SPECIES! ✦' : 'CAUGHT!', W / 2, y + 36, 26,
    c.isNew ? '#e08a00' : '#0e6b7a', 'center', 900);
  drawFish(ctx, c.sp, W / 2, y + 128, clamp(190 + c.kg * 8, 200, 330), 1, G.t);
  text(ctx, c.sp.name, W / 2, y + 206, 34, '#083b4c', 'center', 900);
  text(ctx, `${'★'.repeat(RARITY[c.sp.rarity].stars)} ${RARITY[c.sp.rarity].name} · ${c.kg.toFixed(2)} kg`,
    W / 2, y + 240, 19, RARITY[c.sp.rarity].color, 'center', 800);
  text(ctx, c.sp.blurb, W / 2, y + 268, 15, '#5a7b8c', 'center', 600);
  const bits = [`+${c.value} 🪙`];
  if (c.combo >= 2) bits.push(`🔥 combo ×${c.combo}`);
  if (c.perfect) bits.push('◎ perfect hook');
  bits.push(`score +${c.gained}`);
  text(ctx, bits.join('   ·   '), W / 2, y + 300, 18, '#14663c', 'center', 900);
}

function panelShell(title, sub) {
  ctx.fillStyle = 'rgba(10,70,90,0.34)';
  ctx.fillRect(0, 60, W, H - 60);
  panel(ctx, 120, 84, W - 240, H - 176, 'rgba(255,252,240,0.97)');
  text(ctx, title, 156, 122, 30, '#083b4c', 'left', 900);
  if (sub) text(ctx, sub, 156, 152, 15.5, '#5a7b8c', 'left', 700);
  button(W - 252, 104, 96, 38, '✕ Close', () => { G.panel = null; G.paused = false; }, { size: 15 });
}

function drawJournal() {
  panelShell(`📖 Fish Journal — ${journalCount()}/24 species`,
    `Best weights and counts persist between days.  Achievements ${save.achievements.length}/${ACHIEVEMENTS.length}: `
    + ACHIEVEMENTS.filter((a) => save.achievements.includes(a.id)).map((a) => a.icon).join(' '));
  const gx = 150; const gy = 170; const cw = 158; const ch = 100;
  SPECIES.forEach((sp, i) => {
    const col = i % 6; const row = Math.floor(i / 6);
    const x = gx + col * (cw + 8); const y = gy + row * (ch + 7);
    const entry = save.journal[sp.id];
    roundRect(ctx, x, y, cw, ch, 12);
    ctx.fillStyle = entry ? '#eafaf4' : '#e8eef0';
    ctx.fill();
    ctx.strokeStyle = entry ? RARITY[sp.rarity].color : '#b9c9d1';
    ctx.lineWidth = 2.5; ctx.stroke();
    drawFish(ctx, sp, x + cw / 2, y + 34, 100, 1, G.t + i, { silhouette: !entry });
    text(ctx, entry ? sp.name : '???', x + cw / 2, y + 68, 14.5, '#083b4c', 'center', 900);
    text(ctx, entry ? `best ${entry.best.toFixed(1)}kg · ×${entry.n}` : `${SPOTS[sp.spot].name}`,
      x + cw / 2, y + 86, 12, '#5a7b8c', 'center', 700);
    text(ctx, '★'.repeat(RARITY[sp.rarity].stars), x + cw - 8, y + 14, 12,
      RARITY[sp.rarity].color, 'right', 900);
  });
  const bossEntry = save.journal[BOSS.id];
  text(ctx, bossEntry
    ? `🐉 The Gilded Leviathan — landed ×${bossEntry.n}, best ${bossEntry.best.toFixed(1)} kg. The harbour still talks about it.`
    : `🐉 Legend meter ${Math.round(G.legendMeter)}% — rare catches fill it; at 100% the Gilded Leviathan comes for your lure.`,
  W / 2, gy + 4 * (ch + 7) + 12, 15, '#8a5a00', 'center', 800);
}

function shopColumn(x, title, items, current, buy) {
  text(ctx, title, x + 150, 186, 20, '#0e6b7a', 'center', 900);
  items.forEach((it, i) => {
    const y = 206 + i * 98;
    const owned = i <= current;
    const equipped = i === current;
    roundRect(ctx, x, y, 300, 88, 13);
    ctx.fillStyle = equipped ? '#fff3c4' : '#f4faf8';
    ctx.fill();
    ctx.strokeStyle = equipped ? '#e08a00' : '#b9d9de';
    ctx.lineWidth = equipped ? 3.5 : 2; ctx.stroke();
    text(ctx, `${it.icon ? `${it.icon} ` : ''}${it.name}`, x + 16, y + 24, 18, '#083b4c', 'left', 900);
    text(ctx, it.note, x + 16, y + 50, 13.5, '#5a7b8c', 'left', 700);
    if (equipped) chip(x + 16, y + 60, 'EQUIPPED', '#37c978', '#ffffff', 12);
    else if (owned) button(x + 196, y + 56, 88, 30, 'Equip', () => buy(i), { size: 14 });
    else {
      const afford = save.coins >= it.price;
      button(x + 176, y + 56, 108, 30, `🪙 ${fmt(it.price)}`, () => buy(i),
        { size: 14, disabled: !afford, fill: '#ffd34d' });
    }
  });
}
function drawShop() {
  panelShell('🛒 Tackle Shop', `Coins 🪙 ${fmt(save.coins)} — better gear casts farther, bites faster, and forgives surges.`);
  const buy = (kind) => (i) => {
    const items = kind === 'rod' ? RODS : kind === 'bait' ? BAITS : LINES;
    if (i > save[kind]) {
      if (save.coins < items[i].price) { say('Not enough coins yet — contracts pay well!'); return; }
      save.coins -= items[i].price;
      toast(`🛒 ${items[i].name}`, items[i].note, '#e08a00');
      sfx.buy();
    }
    save[kind] = i;
    checkAchievements(null);
    persist();
  };
  shopColumn(152, '🎣 RODS · cast + control', RODS, save.rod, buy('rod'));
  shopColumn(490, '🦐 BAITS · bites + luck', BAITS, save.bait, buy('bait'));
  shopColumn(828, '🧵 LINES · strain armour', LINES.slice(0, 3), save.line, buy('line'));
  text(ctx, 'Tip: Golden Hour + Glow Lure + deep far casts stack luck for Epic and Legendary fish.',
    W / 2, 612, 15, '#8a5a00', 'center', 800);
}

function drawMap() {
  panelShell('🗺 Fishing Spots', 'Each water holds six species. Keys 1–4 travel once unlocked.');
  SPOTS.forEach((spot, i) => {
    const x = 152 + i * 252; const y = 196; const w = 238; const h = 380;
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, spot.sky[0]);
    grad.addColorStop(0.42, spot.sky[2]);
    grad.addColorStop(0.46, spot.water[0]);
    grad.addColorStop(1, spot.water[2]);
    roundRect(ctx, x, y, w, h, 16);
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = G.spot === i ? '#e08a00' : '#0e6b7a';
    ctx.lineWidth = G.spot === i ? 5 : 2.5; ctx.stroke();
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath(); ctx.arc(x + w - 44, y + 52, 22, 0, TAU); ctx.fill();
    const pool = SPECIES.filter((s) => s.spot === i);
    pool.forEach((sp, j) => {
      const entry = save.journal[sp.id];
      drawFish(ctx, sp, x + 62 + (j % 2) * 112, y + 210 + Math.floor(j / 2) * 52,
        82, j % 2 ? -1 : 1, G.t + j * 2, { silhouette: !entry });
    });
    text(ctx, spot.name, x + w / 2, y + 34, 21, '#083b4c', 'center', 900);
    text(ctx, spot.tag, x + w / 2, y + 62, 13, '#33586b', 'center', 700);
    const logged = pool.filter((s) => save.journal[s.id]).length;
    text(ctx, `species logged ${logged}/6`, x + w / 2, y + 88, 14, '#083b4c', 'center', 800);
    if (G.spot === i) chip(x + w / 2 - 62, y + h - 48, '📍 FISHING HERE', '#e08a00', '#ffffff', 14);
    else if (save.unlocked[i]) {
      button(x + 44, y + h - 52, w - 88, 40, `Travel [${i + 1}]`, () => travelTo(i), { fill: '#ffd34d' });
    } else {
      button(x + 34, y + h - 52, w - 68, 40, `🔒 Unlock 🪙 ${fmt(spot.unlock)}`,
        () => travelTo(i), { fill: '#ffd34d', disabled: save.coins < spot.unlock, size: 15 });
    }
  });
}

function drawHelp() {
  panelShell('🎣 How to fish the Gilded Tide', 'A complete day: cast far, read the water, hook on time, reel with judgement.');
  const lines = [
    ['🎯 AIM & CAST', 'Mouse or ←→ aims (dotted arc + landing ring). HOLD Space / mouse to charge power, release to cast. Far DEEP water and a deep lure (↑↓ while waiting) raise rare-fish luck.'],
    ['👀 THE BITE', 'Nibbles (… and ripples) are warnings. On the red ! you have a heartbeat: SPACE / click to hook. Hook inside the first blink for a PERFECT hook — the fish starts tired.'],
    ['💪 THE FIGHT', 'HOLD to reel, release to ease. Keep tension in the green SAFE band to reel 45% faster. When the fish flashes ⚠ it is about to SURGE: release or the line strains. → pulls harder, ← eases faster. A tired fish (purple bar empty) comes quietly.'],
    ['🗺 SPOTS & TIME', 'Four waters, six species each (G / keys 1–4). Dawn and dusk, warm rain and Golden Hour all bend bite rate and luck. The day ends at 6:30 PM with a rated summary.'],
    ['🛒 GEAR & CONTRACTS', 'Rods cast farther and steady tension; baits bite faster and lure rarities; lines forgive strain (B). Harbour contracts (left) pay coins for catches, weight, combos and perfect hooks.'],
    ['🏁 DERBY & LEGEND', 'T starts a 90-second weight derby against five rival anglers. Rare catches fill the ✦ Legend meter — at 100% the Gilded Leviathan itself takes your lure. Ease off on every surge.'],
    ['⌨ KEYS', 'J journal · B shop · G spots · T derby · H/P help+pause · M mute · Esc close. Progress saves automatically.'],
  ];
  lines.forEach(([head, body], i) => {
    const y = 196 + i * 64;
    text(ctx, head, 156, y, 17, '#0e6b7a', 'left', 900);
    // simple word wrap
    const words = body.split(' ');
    let line = ''; let ly = y + 24;
    ctx.font = '600 15px "Trebuchet MS", system-ui, sans-serif';
    for (const word of words) {
      if (ctx.measureText(`${line} ${word}`).width > 950) {
        text(ctx, line, 156, ly, 15, '#33586b', 'left', 600);
        line = word; ly += 20;
      } else line = line ? `${line} ${word}` : word;
    }
    if (line) text(ctx, line, 156, ly, 15, '#33586b', 'left', 600);
  });
}

function drawSummary() {
  const s = G.summary;
  if (!s) return;
  ctx.fillStyle = 'rgba(10,70,90,0.34)';
  ctx.fillRect(0, 60, W, H - 60);
  panel(ctx, 230, 92, 820, 520, 'rgba(255,252,240,0.97)', '#e08a00');
  text(ctx, `🌅 DAY ${s.day} — THE CREEL LEDGER`, W / 2, 140, 30, '#083b4c', 'center', 900);
  // rating medallion
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath(); ctx.arc(400, 268, 74, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#e08a00'; ctx.lineWidth = 5; ctx.stroke();
  text(ctx, s.rating.grade, 400, 258, 76, '#8a5a00', 'center', 900);
  text(ctx, s.rating.title, 400, 368, 19, '#083b4c', 'center', 900);
  text(ctx, `score ★ ${fmt(s.score)}`, 400, 396, 17, '#5b2ea6', 'center', 800);
  const rows = [
    ['🎣 Fish landed', `${s.caught}`],
    ['⚖ Total weight', `${s.kg.toFixed(1)} kg`],
    ['🪙 Coins earned', `${fmt(s.coins)}`],
    ['🔥 Best combo', `×${s.combo}`],
    ['📖 Species in album', `${s.species}/24`],
    ['🏆 Best day score', `★ ${fmt(save.bestDay)}`],
  ];
  rows.forEach(([k, v], i) => {
    const y = 206 + i * 42;
    text(ctx, k, 540, y, 18, '#33586b', 'left', 700);
    text(ctx, v, 990, y, 19, '#083b4c', 'right', 900);
  });
  if (s.best) {
    text(ctx, 'Catch of the day', 500, 456, 16, '#0e6b7a', 'center', 900);
    drawFish(ctx, s.best.sp, 500, 502, clamp(145 + s.best.kg * 2, 155, 205), 1, G.t);
    text(ctx, `${s.best.sp.name} · ${s.best.kg.toFixed(1)} kg`, 845, 502, 20, '#083b4c', 'center', 900);
  }
  button(W / 2 - 140, 548, 280, 46, `☀ Start Day ${s.day + 1} [Enter]`, () => nextDay(),
    { fill: '#ffd34d', size: 18 });
}

function drawDerbyResult() {
  const r = G.derbyResult;
  if (!r) return;
  ctx.fillStyle = 'rgba(10,70,90,0.34)';
  ctx.fillRect(0, 60, W, H - 60);
  panel(ctx, 340, 110, 600, 480, 'rgba(255,252,240,0.97)', '#e08a00');
  text(ctx, r.place === 1 ? '🏆 DERBY CHAMPION!' : `🏁 DERBY — ${['', '1st', '2nd', '3rd', '4th', '5th', '6th'][r.place]} PLACE`,
    W / 2, 162, 32, '#8a5a00', 'center', 900);
  r.rows.forEach((row, i) => {
    const y = 222 + i * 52;
    if (row.you) { roundRect(ctx, 400, y - 22, 480, 44, 12); ctx.fillStyle = '#ffd34d'; ctx.fill(); }
    text(ctx, `${['🥇', '🥈', '🥉', '4.', '5.', '6.'][i]} ${row.icon} ${row.name}`, 430, y, 21, '#083b4c', 'left', row.you ? 900 : 700);
    text(ctx, `${row.kg.toFixed(1)} kg`, 850, y, 21, '#083b4c', 'right', 900);
    bar(430, y + 16, 420, 8, row.kg / Math.max(1, r.rows[0].kg), row.you ? '#e08a00' : '#7fb6c4');
  });
  text(ctx, `Prize +${r.prize} 🪙`, W / 2, 522, 22, '#14663c', 'center', 900);
  button(W / 2 - 110, 540, 220, 42, 'Back to the water', () => { G.panel = null; }, { fill: '#ffd34d' });
}

function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#7fd4e8';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(viewScale, 0, 0, viewScale, viewX, viewY);
  G.buttons = [];
  drawScene(ctx, G.spot, G.t, weather().id, G.minutes);
  // ambient fish under the surface
  for (const a of G.ambient) {
    drawFish(ctx, a.sp, a.x, a.y + Math.sin(G.t * 2 + a.ph) * 8, a.size, a.dir, G.t, { phase: a.ph, alpha: 0.9 });
  }
  // zone markers on the water
  for (const [zx, label] of [[515, 'SHALLOWS'], [780, 'REEF'], [1075, 'DEEP +rare']]) {
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.moveTo(zx + 130, WATER_Y + 14); ctx.lineTo(zx + 130, WATER_Y + 120); ctx.stroke();
    ctx.setLineDash([]);
    text(ctx, label, zx, WATER_Y + 30, 13, 'rgba(255,255,255,0.85)', 'center', 900);
  }
  const fightBend = G.phase === 'fight' && G.fight ? clamp(G.fight.tension / 100, 0, 1) : 0;
  const tipRaw = drawDockAndFisher(ctx, G.t, G.angle, fightBend,
    G.phase === 'fight' && holding(), rod().color);
  const tip = { x: tipRaw.tipX, y: tipRaw.tipY };
  if ((G.phase === 'aim' || G.phase === 'charging') && !G.panel) drawAimPreview(tip);
  drawLineAndBobber(tip);
  for (const p of G.particles) {
    ctx.save();
    ctx.globalAlpha = clamp(p.ttl / p.max, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
    ctx.restore();
  }
  drawHud();
  if (G.phase === 'catchcard') drawCatchCard();
  if (G.panel === 'journal') drawJournal();
  else if (G.panel === 'shop') drawShop();
  else if (G.panel === 'map') drawMap();
  else if (G.panel === 'help') drawHelp();
  else if (G.panel === 'summary') drawSummary();
  else if (G.panel === 'derbyResult') drawDerbyResult();
  if (G.paused && G.panel !== 'help') chip(W / 2 - 60, 76, '⏸ PAUSED', '#e63946', '#ffffff', 16);
}

// ---------- staged screenshots (?shot=cover|journal|shop|summary) ----------
function stageJournal(count) {
  SPECIES.slice(0, count).forEach((sp, i) => {
    save.journal[sp.id] = { n: 1 + (i % 5), best: sp.kg[0] + (sp.kg[1] - sp.kg[0]) * (0.35 + (i % 6) * 0.1) };
  });
}
function stageShot(name) {
  save.coins = 1640;
  save.rod = 2; save.bait = 2; save.line = 1;
  save.unlocked = [true, true, true, true];
  save.totalCaught = 47;
  save.bestDay = 2840;
  save.achievements = ACHIEVEMENTS.slice(0, 9).map((a) => a.id);
  G.day = 4;
  G.score = 1960;
  G.combo = 6; G.bestCombo = 6;
  G.legendMeter = 82;
  G.quests = [
    { kind: 'rare', icon: '💎', goal: 2, reward: 240, progress: 1, label: 'Catch 2 Rare+ fish' },
    { kind: 'weight', icon: '⚖', goal: 12, reward: 150, progress: 8.4, label: 'Land 12 kg total' },
    { kind: 'perfect', icon: '◎', goal: 2, reward: 190, progress: 1, label: 'Hook 2 PERFECT bites' },
  ];
  G.log = [
    { sp: speciesById('bluetanglet'), kg: 2.1, value: 118 },
    { sp: speciesById('clownband'), kg: 0.7, value: 36 },
    { sp: speciesById('parrotwrasse'), kg: 2.4, value: 58 },
    { sp: speciesById('coralchub'), kg: 1.1, value: 21 },
  ];
  if (name === 'cover') {
    G.spot = 1; G.minutes = 1035; G.weather = 3;
    stageJournal(15);
    spawnAmbient();
    G.derby = {
      timeLeft: 47, kg: 9.6,
      rivals: DERBY_RIVALS.map((r, i) => ({ ...r, kg: [8.2, 6.7, 4.9, 10.4, 7.5][i] })),
    };
    const sp = speciesById('reefqueen');
    G.phase = 'fight';
    G.angle = -0.62;
    G.bobber = { x: 940, y: WATER_Y, landed: true };
    G.fight = {
      sp, kg: 7.8, boss: false, perfect: true, dist: 520, startDist: 760,
      tension: 64, stamina: 0.72, maxStamina: 1.42, integrity: 88,
      surgeIn: 9, surgeWarn: 0.6, surging: 0, thrash: 1.3,
    };
    G.message = 'Reef Queen on the line — she is about to surge!';
    G.messageTimer = 99;
    floater(872, 238, '⚠ it is about to run…', '#e08a00', 28);
    burst(872, WATER_Y + 4, 26, ['#ffffff', '#bdf3ff', '#ffd34d'], 200, 420);
    G.particles.forEach((p) => { p.ttl = 1.2; p.max = 1.2; });
  } else if (name === 'journal') {
    G.spot = 0; G.minutes = 560; G.weather = 0;
    stageJournal(18);
    spawnAmbient();
    G.panel = 'journal';
  } else if (name === 'shop') {
    G.spot = 2; G.minutes = 700; G.weather = 1;
    save.rod = 1; save.bait = 1; save.line = 0;
    stageJournal(13);
    spawnAmbient();
    G.panel = 'shop';
  } else if (name === 'summary') {
    G.spot = 3; G.minutes = 1095; G.weather = 3;
    stageJournal(21);
    save.journal[BOSS.id] = { n: 1, best: 31.4 };
    spawnAmbient();
    G.summary = {
      day: 4, score: 3120, caught: 14, kg: 68.4, coins: 2410,
      best: { sp: BOSS, kg: 31.4 }, combo: 8,
      rating: dayRating(3120), species: 21,
    };
    G.panel = 'summary';
  }
  G.t = 12.5;
}
if (shot) stageShot(shot);

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  if (shot) G.t += dt;
  else update(dt);
  draw();
  if (shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if (!shot) {
  say('Dawn on the pier. Aim, hold Space to charge, release to cast!');
}
