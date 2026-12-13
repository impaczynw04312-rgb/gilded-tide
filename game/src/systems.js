// Meta systems: tackle shop tiers, harbour contracts, achievements, derby rivals.
export const RODS = [
  { name: 'Bamboo Rod', price: 0, power: 1.0, control: 1.0, color: '#8a5a30', note: 'Grandma-approved.' },
  { name: 'Cedar Rod', price: 250, power: 1.18, control: 1.15, color: '#a05a2c', note: '+cast range, steadier tension' },
  { name: 'Carbon Rod', price: 750, power: 1.36, control: 1.32, color: '#274156', note: 'Feather-light, surge-proof grip' },
  { name: 'Gilded Rod', price: 1800, power: 1.55, control: 1.55, color: '#d99a06', note: 'The tide itself approves' },
];
export const BAITS = [
  { name: 'Worms', price: 0, bite: 1.0, luck: 0.0, icon: '🪱', note: 'Honest worms.' },
  { name: 'Shrimp Bits', price: 180, bite: 1.3, luck: 0.12, icon: '🦐', note: 'Faster bites' },
  { name: 'Glow Lure', price: 550, bite: 1.55, luck: 0.3, icon: '✨', note: 'Rare fish notice' },
  { name: 'Royal Roe', price: 1400, bite: 1.85, luck: 0.55, icon: '👑', note: 'Legends come to dinner' },
];
export const LINES = [
  { name: 'Twine Line', price: 0, strength: 1.0, note: 'Hope and twine.' },
  { name: 'Braided Line', price: 300, strength: 1.35, note: 'Forgives a heavy hand' },
  { name: 'Titan Line', price: 1000, strength: 1.8, note: 'Nearly unbreakable' },
];

// Harbour contracts: three on the board at once, refreshed as they complete.
export const QUEST_TEMPLATES = [
  { kind: 'catch', label: (q) => `Catch ${q.goal} fish`, goal: [3, 5, 8], reward: [60, 110, 190], icon: '🎣' },
  { kind: 'weight', label: (q) => `Land ${q.goal} kg total`, goal: [6, 12, 20], reward: [80, 150, 260], icon: '⚖' },
  { kind: 'rare', label: (q) => `Catch ${q.goal} Rare+ fish`, goal: [1, 2, 3], reward: [120, 240, 420], icon: '💎' },
  { kind: 'combo', label: (q) => `Reach a ×${q.goal} combo`, goal: [3, 5, 8], reward: [90, 180, 340], icon: '🔥' },
  { kind: 'species', label: (q) => `Log ${q.goal} new species`, goal: [1, 2, 3], reward: [100, 220, 400], icon: '📖' },
  { kind: 'perfect', label: (q) => `Hook ${q.goal} PERFECT bites`, goal: [1, 2, 4], reward: [90, 190, 360], icon: '◎' },
];
export function makeQuest(rng, tier = 0) {
  const tpl = QUEST_TEMPLATES[Math.floor(rng() * QUEST_TEMPLATES.length)];
  const i = Math.min(2, tier + (rng() < 0.4 ? 1 : 0));
  return { kind: tpl.kind, icon: tpl.icon, goal: tpl.goal[i], reward: tpl.reward[i], progress: 0, label: tpl.label({ goal: tpl.goal[i] }) };
}

export const ACHIEVEMENTS = [
  { id: 'first', name: 'First Cast', desc: 'Land your first fish', icon: '🎣' },
  { id: 'ten', name: 'Full Creel', desc: 'Land 10 fish', icon: '🧺' },
  { id: 'fifty', name: 'Harbour Regular', desc: 'Land 50 fish', icon: '⚓' },
  { id: 'heavy', name: 'Heavy Haul', desc: 'Land a fish over 10 kg', icon: '⚖' },
  { id: 'giant', name: 'Dock Legend', desc: 'Land a fish over 20 kg', icon: '🏆' },
  { id: 'rare', name: 'Shiny!', desc: 'Catch a Rare or better', icon: '💎' },
  { id: 'epic', name: 'Epic Tide', desc: 'Catch an Epic or better', icon: '🔮' },
  { id: 'legend', name: 'Living Legend', desc: 'Catch a Legendary', icon: '👑' },
  { id: 'combo5', name: 'On Fire', desc: 'Reach a ×5 combo', icon: '🔥' },
  { id: 'perfect', name: 'Perfect Hook', desc: 'Hook a bite perfectly', icon: '◎' },
  { id: 'album12', name: 'Half the Album', desc: 'Log 12 species', icon: '📖' },
  { id: 'album24', name: 'Master Angler', desc: 'Log all 24 species', icon: '🌟' },
  { id: 'rich', name: 'Gilded Pocket', desc: 'Hold 2,000 coins', icon: '🪙' },
  { id: 'derby', name: 'Derby Champion', desc: 'Win a timed derby', icon: '🏁' },
  { id: 'boss', name: 'Leviathan Slayer', desc: 'Land the Gilded Leviathan', icon: '🐉' },
  { id: 'explorer', name: 'Four Waters', desc: 'Unlock every spot', icon: '🗺' },
];

export const DERBY_RIVALS = [
  { name: 'Marina', icon: '🦩', pace: 0.85 },
  { name: 'Old Tomas', icon: '🧔', pace: 0.7 },
  { name: 'Pip', icon: '🐥', pace: 0.55 },
  { name: 'Captain Rue', icon: '🦜', pace: 1.0 },
  { name: 'Suki', icon: '🦊', pace: 0.78 },
];

export function dayRating(score) {
  if (score >= 2600) return { grade: 'S', title: 'Legend of the Tide' };
  if (score >= 1700) return { grade: 'A', title: 'Master Angler' };
  if (score >= 1000) return { grade: 'B', title: 'Harbour Favourite' };
  if (score >= 450) return { grade: 'C', title: 'Solid Day Out' };
  return { grade: 'D', title: 'The Fish Send Regards' };
}
