// Buildings, decorations and roads. Values follow verified Tapped Out data where
// available (see research/RESEARCH.md). Footprints are compacted and long build
// times are capped at 5 minutes for browser balance.

export const CATEGORIES = [
  { id: 'all', name: 'All', icon: '★' },
  { id: 'residential', name: 'Homes', icon: '🏠' },
  { id: 'commercial', name: 'Shops', icon: '🏪' },
  { id: 'community', name: 'Town', icon: '🏛️' },
  { id: 'decor', name: 'Decor', icon: '🌳' },
  { id: 'premium', name: 'Premium', icon: '🍩' },
];

export const CONFORM_CATS = {
  indolence: 'Indolence', consumerism: 'Consumerism', gluttony: 'Gluttony',
  vanity: 'Vanity', tree_hugging: 'Tree-Hugging', obedience: 'Obedience',
  righteousness: 'Righteousness',
};

// Star thresholds for the Conform-o-meter (total conform points → stars 0..5).
export const CONFORM_STARS = [0, 40, 120, 280, 520, 900];

const RAW = [
  // ---------------- HOMES ----------------
  {
    id: 'simpson_house', name: 'Simpson House', cat: 'residential', size: [4, 4],
    cost: 135, buildTime: 6, level: 1, unique: true,
    income: { cash: 3, xp: 1, interval: 45 }, unlocks: ['lisa'],
    conform: { cat: 'indolence', points: 10 },
    art: { kind: 'house', walls: '#f3d7a3', roof: '#b5651d', door: '#7a3b1c', trim: '#ffffff', garage: true, chimney: true, stories: 1, garageColor: '#e7c58d' },
    desc: 'Home sweet home. Income Tax every 45 seconds.',
  },
  {
    id: 'brown_house', name: 'Brown House', cat: 'residential', size: [3, 3],
    cost: 355, buildTime: 12, level: 3, income: { cash: 6, xp: 1, interval: 300 }, conform: { cat: 'indolence', points: 10 },
    art: { kind: 'house', walls: '#9c6b3d', roof: '#5e3d22', door: '#3d2614', trim: '#f4ead6', chimney: true },
    desc: 'A cozy brown home. Income Tax every 5 minutes.',
  },
  {
    id: 'flanders_house', name: 'Flanders House', cat: 'residential', size: [3, 3],
    cost: 540, buildTime: 90, level: 4, unique: true,
    income: { cash: 10, xp: 1, interval: 600 }, unlocks: ['ned'],
    conform: { cat: 'indolence', points: 10 },
    art: { kind: 'house', walls: '#d7eccb', roof: '#7a4a2a', door: '#8a2f2f', trim: '#ffffff', chimney: true, tidy: true },
    desc: 'Neat, tidy and suspiciously friendly. Income Tax every 10 minutes.',
  },
  {
    id: 'purple_house', name: 'Purple House', cat: 'residential', size: [3, 3],
    cost: 1000, buildTime: 300, level: 6, income: { cash: 75, xp: 7, interval: 10800 }, conform: { cat: 'indolence', points: 10 },
    art: { kind: 'house', walls: '#b48ad6', roof: '#4b3a63', door: '#3a2c4f', trim: '#ffffff', garage: true, garageColor: '#c9a6e6' },
    desc: 'Income Tax every 3 hours: $75 and 7 XP.',
  },
  {
    id: 'blue_house', name: 'Blue House', cat: 'residential', size: [3, 3],
    cost: 1800, buildTime: 300, level: 7, income: { cash: 150, xp: 13, interval: 28800 }, conform: { cat: 'indolence', points: 10 },
    art: { kind: 'house', walls: '#8fbde6', roof: '#3f5f86', door: '#2f4a6b', trim: '#ffffff', chimney: true },
    desc: 'Income Tax every 8 hours: $150 and 13 XP.',
  },
  {
    id: 'van_houten_house', name: 'Van Houten House', cat: 'residential', size: [3, 3],
    cost: 3000, buildTime: 300, level: 8, unique: true,
    income: { cash: 35, xp: 4, interval: 3600 }, unlocks: ['milhouse'],
    conform: { cat: 'indolence', points: 10 },
    art: { kind: 'house', walls: '#d9c9a8', roof: '#7b6b5a', door: '#5b4636', trim: '#ffffff' },
    desc: 'Income Tax every hour: $35 and 4 XP.',
  },
  {
    id: 'pink_house', name: 'Pink House', cat: 'residential', size: [3, 3],
    cost: 3000, buildTime: 300, level: 8, income: { cash: 120, xp: 12, interval: 21600 }, conform: { cat: 'indolence', points: 10 },
    art: { kind: 'house', walls: '#f2a7c3', roof: '#b04a74', door: '#8a3459', trim: '#ffffff', chimney: true },
    desc: 'Income Tax every 6 hours: $120 and 12 XP.',
  },
  {
    id: 'white_house', name: 'White House', cat: 'residential', size: [3, 3],
    cost: 3200, buildTime: 300, level: 9, income: { cash: 200, xp: 20, interval: 43200 }, conform: { cat: 'indolence', points: 10 },
    art: { kind: 'house', walls: '#f7f4ea', roof: '#9aa3ad', door: '#3b4c63', trim: '#dfe6ee', stories: 2 },
    desc: 'Income Tax every 12 hours: $200 and 20 XP.',
  },
  {
    id: 'willie_shack', name: "Willie's Shack", cat: 'residential', size: [2, 2],
    cost: 4500, buildTime: 300, level: 10, unique: true,
    income: { cash: 120, xp: 12, interval: 21600 }, unlocks: ['willie'], conform: { cat: 'indolence', points: 10 },
    art: { kind: 'shack', walls: '#9c7b4f', roof: '#6b4a2b', door: '#4a3018' },
    desc: 'A modest shack with a big attitude. Income Tax every 6 hours.',
  },
  {
    id: 'orange_house', name: 'Orange House', cat: 'residential', size: [3, 3],
    cost: 7000, buildTime: 300, level: 13, income: { cash: 250, xp: 25, interval: 57600 }, conform: { cat: 'indolence', points: 10 },
    art: { kind: 'house', walls: '#f5a64a', roof: '#a85a1f', door: '#6b3a12', trim: '#ffffff', garage: true, garageColor: '#f7bd74', stories: 2 },
    desc: 'Income Tax every 16 hours: $250 and 25 XP.',
  },
  {
    id: 'muntz_house', name: 'Muntz House', cat: 'residential', size: [3, 3],
    cost: 1100, buildTime: 300, level: 6, income: { cash: 60, xp: 6, interval: 7200 }, conform: { cat: 'indolence', points: 10 },
    art: { kind: 'house', walls: '#cfc6b4', roof: '#5e6f5a', door: '#3b3b3b', trim: '#f4f0e4', messy: true },
    desc: 'Dated furniture, broken appliances. Income Tax every 2 hours.',
  },

  // ---------------- SHOPS ----------------
  {
    id: 'cletus_farm', name: "Cletus's Farm", cat: 'commercial', size: [3, 3],
    cost: 1200, buildTime: 300, level: 6, unique: true,
    income: { cash: 75, xp: 18, interval: 7200 }, unlocks: ['cletus'],
    conform: { cat: 'gluttony', points: 20 },
    art: { kind: 'farm', walls: '#b8352b', roof: '#7d2a22', silo: '#cfd6da' },
    desc: 'Plant Crops. Income every 2 hours: $75 and 18 XP.',
  },
  {
    id: 'kwik_e_mart', name: 'Kwik-E-Mart', cat: 'commercial', size: [3, 3],
    cost: 220, buildTime: 30, level: 2, unique: true,
    income: { cash: 175, xp: 45, interval: 14400 }, unlocks: ['apu'],
    conform: { cat: 'consumerism', points: 20 },
    art: { kind: 'shop', walls: '#f2efe4', awning: '#e86a1c', sign: '#2e8b3d', signText: 'KWIK-E-MART', trim: '#2e8b3d' },
    desc: 'Marking Up Prices every 4 hours: $175 and 45 XP.',
  },
  {
    id: 'java_server', name: 'The Java Server', cat: 'commercial', size: [3, 3],
    cost: 9000, buildTime: 300, level: 12, income: { cash: 275, xp: 70, interval: 28800 }, conform: { cat: 'consumerism', points: 20 },
    art: { kind: 'shop', walls: '#5a4632', awning: '#c49a6c', sign: '#3a2a1a', signText: 'JAVA SERVER', trim: '#c49a6c', cyber: true },
    desc: 'Getting Wired every 8 hours: $275 and 70 XP.',
  },
  {
    id: 'moes_tavern', name: "Moe's Tavern", cat: 'commercial', size: [3, 3],
    cost: 10500, buildTime: 300, level: 13, unique: true,
    income: { cash: 275, xp: 70, interval: 28800 }, unlocks: ['moe'],
    conform: { cat: 'gluttony', points: 20 },
    art: { kind: 'tavern', walls: '#7b3f2a', roof: '#4a2a1c', sign: '#ffd90f', signText: "MOE'S" },
    desc: 'A dimly lit bar. Income every 8 hours: $275 and 70 XP.',
  },
  {
    id: 'gilded_truffle', name: 'The Gilded Truffle', cat: 'commercial', size: [3, 3],
    cost: 10000, buildTime: 300, level: 14, income: { cash: 300, xp: 60, interval: 28800 }, conform: { cat: 'gluttony', points: 20 },
    art: { kind: 'civic', walls: '#f6e7c8', roof: '#6b2a4a', trim: '#d4af37', signText: 'GILDED TRUFFLE', sign: '#6b2a4a', columns: true },
    desc: 'Fine dining. Income every 8 hours: $300 and 60 XP.',
  },
  {
    id: 'springfield_downs', name: 'Springfield Downs', cat: 'commercial', size: [3, 3],
    cost: 11000, buildTime: 300, level: 14, income: { cash: 330, xp: 70, interval: 28800 }, conform: { cat: 'gluttony', points: 20 },
    art: { kind: 'billboard_building', walls: '#c9d6c0', roof: '#3f6b3a', sign: '#ffd90f', signText: 'SPRINGFIELD DOWNS' },
    desc: 'Place a Bet. Income every 8 hours: $330 and 70 XP.',
  },

  // ---------------- TOWN / COMMUNITY ----------------
  {
    id: 'springfield_library', name: 'Springfield Library', cat: 'community', size: [3, 3],
    cost: 6500, buildTime: 300, level: 8, income: { cash: 110, xp: 11, interval: 21600 }, conform: { cat: 'obedience', points: 20 },
    art: { kind: 'civic', walls: '#e9dcc0', roof: '#8a3b2f', trim: '#ffffff', signText: 'LIBRARY', sign: '#5a2a22', columns: true },
    desc: 'Quiet please. Income every 6 hours: $110 and 11 XP.',
  },
  {
    id: 'springfield_observatory', name: 'Springfield Observatory', cat: 'community', size: [3, 3],
    cost: 7000, buildTime: 300, level: 10, income: { cash: 120, xp: 12, interval: 21600 }, conform: { cat: 'obedience', points: 20 },
    art: { kind: 'observatory', walls: '#d8d2c4', dome: '#b8c4d4', signText: 'OBSERVATORY' },
    desc: 'Income every 6 hours: $120 and 12 XP.',
  },
  {
    id: 'springfield_school', name: 'Springfield Elementary', cat: 'community', size: [4, 3],
    cost: 5200, buildTime: 300, level: 9, unique: true,
    income: { cash: 150, xp: 13, interval: 28800 }, unlocks: ['skinner'],
    conform: { cat: 'obedience', points: 30 },
    art: { kind: 'school', walls: '#e6b85c', roof: '#8a3b2f', trim: '#ffffff', signText: 'ELEMENTARY' },
    desc: 'We Do Need Yes Education. Income every 8 hours: $150 and 13 XP.',
  },
  {
    id: 'cooling_towers', name: 'Cooling Towers', cat: 'community', size: [3, 3],
    cost: 5500, buildTime: 300, level: 11, unique: true,
    income: { cash: 260, xp: 26, interval: 36000 }, unlocks: ['burns'],
    conform: { cat: 'obedience', points: 30 },
    art: { kind: 'industrial', walls: '#b9b3a6', accent: '#8f897c', glow: '#9be86b' },
    desc: 'Springfield Nuclear Power Plant. Income every 10 hours: $260 and 26 XP.',
  },
  {
    id: 'reactor_core', name: 'Reactor Core', cat: 'community', size: [3, 3],
    cost: 6000, buildTime: 300, level: 11, income: { cash: 300, xp: 30, interval: 43200 }, conform: { cat: 'obedience', points: 30 },
    art: { kind: 'reactor', walls: '#a9a396', glow: '#7dff5c' },
    desc: 'Perfectly safe. Probably. Income every 12 hours: $300 and 30 XP.',
  },
  {
    id: 'control_building', name: 'Control Building', cat: 'community', size: [3, 3],
    cost: 5500, buildTime: 300, level: 11, income: { cash: 260, xp: 26, interval: 36000 }, conform: { cat: 'obedience', points: 30 },
    art: { kind: 'control', walls: '#c9c2b2', accent: '#ffb300', signText: 'SECTOR 7G' },
    desc: 'Homer works here. Income every 10 hours: $260 and 26 XP.',
  },
  {
    id: 'first_church', name: 'First Church of Springfield', cat: 'community', size: [3, 3],
    cost: 7500, buildTime: 300, level: 12, unique: true,
    income: { cash: 150, xp: 13, interval: 28800 }, unlocks: ['lovejoy'],
    conform: { cat: 'righteousness', points: 30 },
    art: { kind: 'tower', walls: '#f1ead8', roof: '#8a5a2b', trim: '#ffffff', cross: '#d4af37' },
    desc: 'Collection Plate every 8 hours: $150 and 13 XP.',
  },
  {
    id: 'police_station', name: 'Police Station', cat: 'community', size: [3, 3],
    cost: 8000, buildTime: 300, level: 15, unique: true,
    income: { cash: 275, xp: 70, interval: 28800 }, unlocks: ['wiggum'],
    conform: { cat: 'obedience', points: 30 },
    art: { kind: 'civic', walls: '#8fa9c4', roof: '#3a4f6b', trim: '#ffffff', signText: 'POLICE', sign: '#263b57', columns: true, badge: true },
    desc: 'Income every 8 hours: $275 and 70 XP.',
  },
  {
    id: 'retirement_castle', name: 'Retirement Castle', cat: 'community', size: [3, 3],
    cost: 8000, buildTime: 300, level: 16, unique: true,
    income: { cash: 150, xp: 13, interval: 28800 }, unlocks: ['grampa'],
    conform: { cat: 'obedience', points: 30 },
    art: { kind: 'civic', walls: '#d9c9a8', roof: '#6b5b4a', trim: '#ffffff', signText: 'RETIREMENT CASTLE', sign: '#4a3b2a', columns: false, crenels: true },
    desc: 'The Greying of Springfield. Income every 8 hours: $150 and 13 XP.',
  },
  {
    id: 'springfield_penitentiary', name: 'Springfield Penitentiary', cat: 'community', size: [4, 3],
    cost: 9000, buildTime: 300, level: 17, income: { cash: 330, xp: 70, interval: 28800 }, conform: { cat: 'obedience', points: 30 },
    art: { kind: 'prison', walls: '#9c968a', roof: '#6b665c' },
    desc: 'Serving Time. Income every 8 hours: $330 and 70 XP.',
  },

  // ---------------- PREMIUM (DONUTS) ----------------
  {
    id: 'duff_brewery', name: 'Duff Brewery', cat: 'premium', size: [4, 3],
    cost: 190, currency: 'donut', buildTime: 60, level: 5,
    income: { cash: 300, xp: 30, interval: 43200 }, conform: { cat: 'consumerism', points: 40 },
    art: { kind: 'brewery', walls: '#c9a24a', accent: '#d94141', sign: '#d94141', signText: 'DUFF' },
    desc: 'Bottling Duff every 12 hours: $300 and 30 XP.',
  },
  {
    id: 'frinks_lab', name: "Frink's Lab", cat: 'premium', size: [3, 3],
    cost: 150, currency: 'donut', buildTime: 30, level: 6, unique: true,
    income: { cash: 260, xp: 26, interval: 36000 }, unlocks: ['frink'],
    conform: { cat: 'vanity', points: 40 },
    art: { kind: 'lab', walls: '#cdd6e0', accent: '#4fd1c5', signText: 'FRINK LABS' },
    desc: 'Performing Experiments every 10 hours: $260 and 26 XP. Unlocks Professor Frink.',
  },
  {
    id: 'lard_lad', name: 'Lard Lad Donuts', cat: 'premium', size: [3, 3],
    cost: 110, currency: 'donut', buildTime: 30, level: 8,
    income: { cash: 200, xp: 22, interval: 28800 }, conform: { cat: 'gluttony', points: 40 },
    art: { kind: 'donut', walls: '#e85d75', awning: '#ffffff', signText: 'LARD LAD' },
    desc: 'Twisting Crullers every 8 hours: $200 and 22 XP.',
  },
  {
    id: 'aztec_theatre', name: 'Aztec Theatre', cat: 'premium', size: [3, 3],
    cost: 80, currency: 'donut', buildTime: 30, level: 9,
    income: { cash: 200, xp: 22, interval: 28800 }, conform: { cat: 'vanity', points: 40 },
    art: { kind: 'theatre', walls: '#c98a5a', accent: '#ffd90f', signText: 'AZTEC' },
    desc: 'Popping Corn every 8 hours: $200 and 22 XP.',
  },
  {
    id: 'volcano_lair', name: 'Volcano Lair', cat: 'premium', size: [4, 4],
    cost: 200, currency: 'donut', buildTime: 120, level: 15,
    income: { cash: 300, xp: 33, interval: 43200 }, conform: { cat: 'vanity', points: 60 },
    art: { kind: 'lair', rock: '#6b5a4a', lava: '#ff7a1a' },
    desc: 'Unleashing Doomsday Devices every 12 hours: $300 and 33 XP.',
  },

  // ---------------- DECORATIONS ----------------
  { id: 'road', name: 'Road Tile', cat: 'decor', kind: 'road', size: [1, 1], cost: 10, buildTime: 0, level: 1, walkable: true, blocking: false, conform: null, art: { kind: 'road' }, desc: 'Paved road. Characters like to walk on it.' },
  { id: 'pavement', name: 'Pavement Tile', cat: 'decor', kind: 'road', size: [1, 1], cost: 5, buildTime: 0, level: 1, walkable: true, blocking: false, conform: null, art: { kind: 'pavement' }, desc: 'Sidewalk tile.' },
  { id: 'oak_tree', name: 'Oak Tree', cat: 'decor', size: [1, 1], cost: 25, buildTime: 0, level: 1, conform: { cat: 'tree_hugging', points: 4 }, art: { kind: 'tree_round', size: 1.0, colors: ['#4e9a3a', '#63b54a', '#3f8230'] }, desc: 'A leafy oak.' },
  { id: 'big_tree', name: 'Big Maple', cat: 'decor', size: [1, 1], cost: 60, buildTime: 0, level: 1, conform: { cat: 'tree_hugging', points: 8 }, art: { kind: 'tree_round', size: 1.35, colors: ['#d9772b', '#f09a3e', '#b85a1c'] }, desc: 'A big autumn maple.' },
  { id: 'pine_tree', name: 'Pine Tree', cat: 'decor', size: [1, 1], cost: 40, buildTime: 0, level: 1, conform: { cat: 'tree_hugging', points: 6 }, art: { kind: 'tree_pine', colors: ['#2f7d4a', '#3f9a5c', '#25633a'] }, desc: 'Evergreen pine.' },
  { id: 'bush', name: 'Bush', cat: 'decor', size: [1, 1], cost: 15, buildTime: 0, level: 1, blocking: false, conform: { cat: 'tree_hugging', points: 2 }, art: { kind: 'bush' }, desc: 'A round green bush.' },
  { id: 'flowers', name: 'Flower Patch', cat: 'decor', size: [1, 1], cost: 20, buildTime: 0, level: 1, blocking: false, conform: { cat: 'vanity', points: 3 }, art: { kind: 'flowers' }, desc: 'Colorful flowers.' },
  { id: 'hedge', name: 'Hedge', cat: 'decor', size: [1, 1], cost: 30, buildTime: 0, level: 1, conform: { cat: 'vanity', points: 4 }, art: { kind: 'hedge' }, desc: 'A trimmed hedge.' },
  { id: 'fence', name: 'Picket Fence', cat: 'decor', size: [1, 1], cost: 25, buildTime: 0, level: 1, blocking: false, conform: { cat: 'vanity', points: 3 }, art: { kind: 'fence' }, desc: 'A white picket fence.' },
  { id: 'bench', name: 'Park Bench', cat: 'decor', size: [1, 1], cost: 40, buildTime: 0, level: 1, conform: { cat: 'vanity', points: 4 }, art: { kind: 'bench' }, desc: 'Sit down for a while.' },
  { id: 'streetlamp', name: 'Street Lamp', cat: 'decor', size: [1, 1], cost: 60, buildTime: 0, level: 1, blocking: false, conform: { cat: 'vanity', points: 5 }, art: { kind: 'lamp' }, desc: 'Lights up the street.' },
  { id: 'fountain', name: 'Town Fountain', cat: 'decor', size: [1, 1], cost: 1200, buildTime: 0, level: 4, conform: { cat: 'vanity', points: 25 }, art: { kind: 'fountain' }, desc: 'A splashing fountain.' },
  { id: 'statue', name: 'Founder Statue', cat: 'decor', size: [1, 1], cost: 900, buildTime: 0, level: 5, conform: { cat: 'vanity', points: 20 }, art: { kind: 'statue' }, desc: 'Jebediah Springfield, probably.' },
  { id: 'billboard', name: 'Billboard', cat: 'decor', size: [1, 1], cost: 500, buildTime: 0, level: 3, conform: { cat: 'consumerism', points: 10 }, art: { kind: 'billboard' }, desc: 'SPRINGFIELD: A Perfectly Cromulent Town.' },
  { id: 'gold_statue', name: 'Golden Donut Statue', cat: 'premium', size: [1, 1], cost: 15, currency: 'donut', buildTime: 0, level: 1, conform: { cat: 'vanity', points: 40 }, art: { kind: 'gold_statue' }, desc: 'Shiny. Very shiny.' },
  { id: 'donut_balloon', name: 'Donut Balloon', cat: 'premium', size: [1, 1], cost: 10, currency: 'donut', buildTime: 0, level: 1, blocking: false, conform: { cat: 'vanity', points: 25 }, art: { kind: 'balloon' }, desc: 'A floating pink donut.' },
];

const DEFAULTS = { currency: 'cash', unlockChar: null, kind: 'building', walkable: false, blocking: true };

export const BUILDINGS = {};
export const BUILDING_LIST = RAW.map((r) => {
  const def = { ...DEFAULTS, ...r };
  // Decorations never count as buildings, even when they sit in the premium category.
  if (def.cat === 'decor' && def.kind !== 'road') def.kind = 'decor';
  if (def.cat === 'premium' && !def.income) def.kind = 'decor';
  def.unlocks = def.unlocks || (def.unlockChar ? [def.unlockChar] : []);
  def.buildTime = Math.min(def.buildTime, 300); // cap: original times up to 24h are capped at 5 min
  def.sell = def.currency === 'cash' ? Math.floor(def.cost * 0.25) : 0;
  def.tag = def.currency === 'donut' && def.kind === 'building' ? 'Premium' : null;
  BUILDINGS[def.id] = def;
  return def;
});

/** Footprint [w, d] with rotation applied (rot 1 swaps width and depth). */
export function footprint(def, rot = 0) {
  return rot % 2 === 0 ? [def.size[0], def.size[1]] : [def.size[1], def.size[0]];
}

export const LAND_EXPANSIONS = [
  { level: 5, cost: 1500 },
  { level: 7, cost: 3000 },
  { level: 10, cost: 5000 },
  { level: 13, cost: 8000 },
];
export const BASE_GRID = 22; // starting land is 22×22 tiles, max 30×30
