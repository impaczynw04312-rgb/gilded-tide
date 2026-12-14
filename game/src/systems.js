// Meta systems: tackle shop tiers, harbour contracts, achievements, derby rivals.
export const RODS = [
  { name: 'Bamboo Rod', price: 0, power: 1.0, control: 1.0, color: '#8a5a30', note: 'Grandma-approved.' },
  { name: 'Cedar Rod', price: 250, power: 1.18, control: 1.15, color: '#a05a2c', note: '+cast range, steadier tension' },
  { name: 'Carbon Rod', price: 750, power: 1.36, control: 1.32, color: '#274156', note: 'Feather-light surge grip' },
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

// Boat tiers, bought in the shop and moored beside the dock where you can see
// them: cast range, tension control, and extra derby seconds at the top tier.
export const BOATS = [
  { name: 'Rowboat', price: 0, cast: 1.0, control: 1.0, derby: 0, icon: '🛶', note: 'It floats. Mostly.' },
  { name: 'Sail Skiff', price: 600, cast: 1.08, control: 1.1, derby: 0, icon: '⛵', note: '+cast range, steadier tension' },
  { name: 'Festival Barge', price: 1600, cast: 1.16, control: 1.2, derby: 15, icon: '🚢', note: '+cast, +control, +15s derby, lanterns' },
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
  { id: 'galley', name: 'Harbour Chef', desc: 'Cook your first galley dish', icon: '🍳' },
  { id: 'tank12', name: 'Tidepool Keeper', desc: 'House 12 species in the aquarium', icon: '🪸' },
  { id: 'festival', name: 'Festival Star', desc: 'Serve the Festival Platter', icon: '🎆' },
  { id: 'stylist', name: 'Sharp Angler', desc: 'Restyle your outfit in the shop', icon: '🧣' },
  { id: 'frenzy', name: 'Frenzy Finder', desc: 'Land a fish from a sonar feeding frenzy', icon: '📡' },
  { id: 'captain', name: 'Festival Captain', desc: 'Own the Festival Barge', icon: '🚢' },
];

export const DERBY_RIVALS = [
  { name: 'Marina', icon: '🦩', pace: 0.85 },
  { name: 'Old Tomas', icon: '🧔', pace: 0.7 },
  { name: 'Pip', icon: '🐥', pace: 0.55 },
  { name: 'Captain Rue', icon: '🦜', pace: 1.0 },
  { name: 'Suki', icon: '🦊', pace: 0.78 },
];

// Galley recipes: cook caught fish (pantry counts by rarity tier) for timed buffs.
export const RECIPES = [
  { id: 'skewer', name: 'Sun Skewer', icon: '🍢', need: [3, 0, 0, 0, 0], buff: 'bite', secs: 90,
    desc: 'Bites 60% faster · 90s' },
  { id: 'sashimi', name: 'Reef Sashimi', icon: '🍣', need: [0, 2, 0, 0, 0], buff: 'luck', secs: 120,
    desc: 'Rare-fish luck up · 120s' },
  { id: 'chowder', name: 'Harbour Chowder', icon: '🍲', need: [2, 0, 1, 0, 0], buff: 'control', secs: 120,
    desc: 'Tension control +45% · 120s' },
  { id: 'paella', name: 'Golden Paella', icon: '🥘', need: [0, 0, 0, 1, 0], buff: 'coins', secs: 150,
    desc: 'Catch coins ×1.5 · 150s' },
  { id: 'platter', name: 'Festival Platter', icon: '🎆', need: [1, 1, 1, 0, 0], buff: 'festival', secs: 120,
    desc: 'Luck+bites+coins, fireworks!' },
  { id: 'feast', name: 'Leviathan Feast', icon: '👑', need: [0, 0, 0, 0, 1], buff: 'legend', secs: 0,
    desc: 'Legend meter +55 at once' },
];

// Angler outfit palettes (hat / coat / scarf), cycled in the shop.
export const HATS = [
  { name: 'Harbour Gold', color: '#f2b705' }, { name: 'Coral Red', color: '#e63946' },
  { name: 'Lagoon Teal', color: '#12b5a5' }, { name: 'Violet Dusk', color: '#7c3aed' },
  { name: 'Shell Pink', color: '#ff9db0' },
];
export const COATS = [
  { name: 'Tide Teal', color: '#0e7c86' }, { name: 'Sunset Coral', color: '#ff7a59' },
  { name: 'Deep Navy', color: '#274156' }, { name: 'Kelp Green', color: '#1f9d63' },
  { name: 'Plum', color: '#9b4dca' },
];
export const SCARVES = [
  { name: 'Ember', color: '#ff7a59' }, { name: 'Gold', color: '#ffd34d' },
  { name: 'Sky', color: '#7fe0f2' }, { name: 'Rose', color: '#ff5d8f' },
  { name: 'Mint', color: '#7cfc9b' },
];

export function dayRating(score) {
  if (score >= 2600) return { grade: 'S', title: 'Legend of the Tide' };
  if (score >= 1700) return { grade: 'A', title: 'Master Angler' };
  if (score >= 1000) return { grade: 'B', title: 'Harbour Favourite' };
  if (score >= 450) return { grade: 'C', title: 'Solid Day Out' };
  return { grade: 'D', title: 'The Fish Send Regards' };
}
