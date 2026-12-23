// Playable characters. Look = original stylised figure drawn procedurally by
// src/render/art.js. Tasks follow the original time → reward curve.

export const CHARACTER_LIST = [
  {
    id: 'homer', name: 'Homer Simpson', title: 'Safety Inspector',
    unlock: { type: 'default' },
    look: { skin: '#ffd90f', hair: 'bald', hairColor: '#6b4a2b', shirt: '#ffffff', pants: '#2f66c4', collar: true, belly: true, shortSleeves: true, shoes: '#6d6a66' },
    tasks: [
      { id: 'cleanup', name: 'Clean Up the Backyard', seconds: 60, cash: 6, xp: 2 },
      { id: 'snack', name: 'Grab a Snack', seconds: 600, cash: 20, xp: 5 },
      { id: 'kwikemart_snack', name: 'Eat at the Kwik-E-Mart', seconds: 1800, cash: 45, xp: 12, building: 'kwik_e_mart' },
      { id: 'nap', name: 'Nap on the Couch', seconds: 7200, cash: 110, xp: 27, building: 'simpson_house' },
      { id: 'moes', name: "Hang Out at Moe's", seconds: 14400, cash: 175, xp: 45, building: 'moes_tavern' },
      { id: 'plant_shift', name: 'Work a Shift at the Power Plant', seconds: 28800, cash: 275, xp: 70, building: 'control_building' },
    ],
  },
  {
    id: 'lisa', name: 'Lisa Simpson', title: 'A Student',
    unlock: { type: 'building', building: 'simpson_house', quest: 'square_one' },
    look: { skin: '#ffd90f', hair: 'spiky_girl', hairColor: '#ffd90f', dressColor: '#f4602e', dress: true, necklace: true, necklaceColor: '#ffffff', kid: true, shoes: '#e04a3a' },
    tasks: [
      { id: 'clean', name: 'Clean Up Springfield', seconds: 60, cash: 6, xp: 2, donutChance: 0.12 },
      { id: 'read', name: 'Read a Book', seconds: 600, cash: 20, xp: 5 },
      { id: 'help_library', name: 'Volunteer at the Library', seconds: 1800, cash: 45, xp: 12, building: 'springfield_library' },
      { id: 'school', name: 'Study Hard', seconds: 7200, cash: 110, xp: 27, building: 'springfield_school' },
      { id: 'church', name: 'Sunday School', seconds: 10800, cash: 140, xp: 35, building: 'first_church' },
      { id: 'clean_long', name: 'Clean Up the Whole Town', seconds: 14400, cash: 175, xp: 45, donutChance: 0.2 },
    ],
  },
  {
    id: 'bart', name: 'Bart Simpson', title: 'Underachiever',
    unlock: { type: 'quest', quest: 'bart_menace' },
    look: { skin: '#ffd90f', hair: 'spiky', hairColor: '#ffd90f', shirt: '#f0602c', pants: '#3a6bc4', shorts: true, shortsColor: '#3a6bc4', socks: '#ffffff', shoes: '#2f6fd0', kid: true, shortSleeves: true },
    tasks: [
      { id: 'skate', name: 'Skateboard Through Town', seconds: 60, cash: 6, xp: 2 },
      { id: 'prank', name: 'Pull a Prank', seconds: 1800, cash: 45, xp: 12 },
      { id: 'arcade', name: 'Hang Out at the Kwik-E-Mart', seconds: 3600, cash: 75, xp: 18, building: 'kwik_e_mart' },
      { id: 'skip', name: 'Skip School', seconds: 7200, cash: 110, xp: 27, building: 'springfield_school' },
      { id: 'tv', name: 'Watch TV on the Couch', seconds: 14400, cash: 175, xp: 45, building: 'simpson_house' },
    ],
  },
  {
    id: 'marge', name: 'Marge Simpson', title: 'Homemaker',
    unlock: { type: 'level', level: 6 },
    look: { skin: '#ffd90f', hair: 'beehive', hairColor: '#3a70b8', dress: true, dressColor: '#8fcf7a', necklace: true, necklaceColor: '#e8352a', shoes: '#e04a3a' },
    tasks: [
      { id: 'cook', name: 'Cook Dinner', seconds: 600, cash: 20, xp: 5, building: 'simpson_house' },
      { id: 'shop', name: 'Do the Groceries', seconds: 3600, cash: 75, xp: 18, building: 'kwik_e_mart' },
      { id: 'church', name: 'Go to Church', seconds: 10800, cash: 140, xp: 35, building: 'first_church' },
      { id: 'clean_house', name: 'Clean the House', seconds: 14400, cash: 175, xp: 45, building: 'simpson_house' },
    ],
  },
  {
    id: 'apu', name: 'Apu Nahasapeemapetilon', title: 'Store Owner',
    unlock: { type: 'building', building: 'kwik_e_mart', quest: 'who_needs_kwik' },
    look: { skin: '#c68642', hair: 'short', hairColor: '#1d1d1d', shirt: '#f4f4f4', pants: '#3b3b3b', apron: '#3e9b4f', mustache: '#1d1d1d', shortSleeves: true },
    tasks: [
      { id: 'restock', name: 'Restock the Shelves', seconds: 1800, cash: 45, xp: 12, building: 'kwik_e_mart' },
      { id: 'mark_up', name: 'Mark Up Prices', seconds: 14400, cash: 175, xp: 45, building: 'kwik_e_mart' },
      { id: 'late_shift', name: 'Work a Late Shift', seconds: 28800, cash: 275, xp: 70, building: 'kwik_e_mart' },
      { id: 'double_shift', name: 'Work a Double Shift', seconds: 43200, cash: 420, xp: 100, building: 'kwik_e_mart' },
    ],
  },
  {
    id: 'ned', name: 'Ned Flanders', title: 'The Neighbor',
    unlock: { type: 'building', building: 'flanders_house', quest: 'evergreen_2' },
    look: { skin: '#ffd90f', hair: 'glasses', hairColor: '#7a4a2b', shirt: '#7cc576', pants: '#6b6b6b', mustache: '#7a4a2b', glasses: true },
    tasks: [
      { id: 'mow', name: 'Mow the Lawn', seconds: 1800, cash: 45, xp: 12 },
      { id: 'bake', name: 'Bake for the Neighbors', seconds: 3600, cash: 75, xp: 18, building: 'flanders_house' },
      { id: 'church', name: 'Attend Church', seconds: 10800, cash: 140, xp: 35, building: 'first_church' },
      { id: 'help', name: 'Help a Neighbor', seconds: 14400, cash: 175, xp: 45 },
    ],
  },
  {
    id: 'cletus', name: 'Cletus Spuckler', title: 'Slack-Jawed Yokel',
    unlock: { type: 'building', building: 'cletus_farm', quest: 'slack_jawed' },
    look: { skin: '#ffd90f', hair: 'cap', hairColor: '#8a5a2b', shirt: '#e9e2c8', pants: '#5d7a3b', beard: '#8a5a2b', hatColor: '#7a5a3a' },
    tasks: [
      { id: 'fish', name: "Go Fishin'", seconds: 1800, cash: 45, xp: 12 },
      { id: 'plant_crops', name: 'Plant Crops', seconds: 3600, cash: 75, xp: 18, building: 'cletus_farm' },
      { id: 'harvest', name: 'Harvest the Crops', seconds: 14400, cash: 175, xp: 45, building: 'cletus_farm' },
      { id: 'tomacco', name: 'Grow Tomacco', seconds: 28800, cash: 350, xp: 80, building: 'cletus_farm' },
    ],
  },
  {
    id: 'milhouse', name: 'Milhouse Van Houten', title: 'Best Friend',
    unlock: { type: 'building', building: 'van_houten_house', quest: 'thrillhouse' },
    look: { skin: '#ffd90f', hair: 'short', hairColor: '#3b6fd4', shirt: '#e85d75', pants: '#4a6fa5', glasses: true, kid: true, shorts: true, shortsColor: '#4a6fa5', socks: '#ffffff', shoes: '#3a56a8', shortSleeves: true },
    tasks: [
      { id: 'library', name: 'Read Comics at the Library', seconds: 1800, cash: 45, xp: 12, building: 'springfield_library' },
      { id: 'video_games', name: 'Play Video Games', seconds: 3600, cash: 75, xp: 18 },
      { id: 'school', name: 'Do Homework', seconds: 7200, cash: 110, xp: 27, building: 'springfield_school' },
      { id: 'hang', name: 'Hang Out with Bart', seconds: 14400, cash: 175, xp: 45 },
    ],
  },
  {
    id: 'willie', name: 'Groundskeeper Willie', title: 'Groundskeeper',
    unlock: { type: 'building', building: 'willie_shack', quest: 'schoolhouse' },
    look: { skin: '#ffd90f', hair: 'cap', hairColor: '#d94141', shirt: '#3a7d3a', pants: '#6b4a2b', beard: '#d94141', hatColor: '#d94141' },
    tasks: [
      { id: 'nap', name: 'Nap in the Tool Shed', seconds: 1800, cash: 45, xp: 12 },
      { id: 'grounds', name: 'Groundskeeping', seconds: 3600, cash: 75, xp: 18, building: 'springfield_school' },
      { id: 'shovel', name: 'Shovel the Yard', seconds: 7200, cash: 110, xp: 27 },
      { id: 'fix', name: 'Fix the Boiler', seconds: 14400, cash: 175, xp: 45, building: 'springfield_school' },
    ],
  },
  {
    id: 'burns', name: 'Mr. Burns', title: 'Power Plant Owner',
    unlock: { type: 'building', building: 'cooling_towers', quest: 'nuclear' },
    look: { skin: '#ffe9a8', hair: 'old', hairColor: '#d9d9d9', shirt: '#2b2b2b', pants: '#2b2b2b', collar: true, suit: true },
    tasks: [
      { id: 'scheme', name: 'Scheme in the Dark', seconds: 1800, cash: 45, xp: 12 },
      { id: 'hounds', name: 'Release the Hounds', seconds: 3600, cash: 75, xp: 18 },
      { id: 'inspect', name: 'Inspect the Reactor', seconds: 14400, cash: 175, xp: 45, building: 'cooling_towers' },
      { id: 'profit', name: 'Count His Money', seconds: 28800, cash: 350, xp: 80, building: 'control_building' },
    ],
  },
  {
    id: 'moe', name: 'Moe Szyslak', title: 'Bartender',
    unlock: { type: 'building', building: 'moes_tavern', quest: 'al_coholic' },
    look: { skin: '#ffd90f', hair: 'short', hairColor: '#6b6b6b', shirt: '#ffffff', pants: '#4a4a4a', apron: '#d94141' },
    tasks: [
      { id: 'clean', name: 'Clean the Bar', seconds: 1800, cash: 45, xp: 12, building: 'moes_tavern' },
      { id: 'brew', name: 'Brew a Secret Recipe', seconds: 7200, cash: 110, xp: 27, building: 'duff_brewery' },
      { id: 'tend_bar', name: 'Tend Bar', seconds: 14400, cash: 175, xp: 45, building: 'moes_tavern' },
      { id: 'long_shift', name: 'Work a Long Shift', seconds: 28800, cash: 275, xp: 70, building: 'moes_tavern' },
    ],
  },
  {
    id: 'lovejoy', name: 'Reverend Lovejoy', title: 'Pastor',
    unlock: { type: 'building', building: 'first_church', quest: 'passion_flanders' },
    look: { skin: '#ffd90f', hair: 'short', hairColor: '#3b3b3b', shirt: '#2b2b2b', pants: '#2b2b2b', collar: true },
    tasks: [
      { id: 'mini_golf', name: 'Play Mini Golf', seconds: 3600, cash: 75, xp: 18 },
      { id: 'counsel', name: 'Give Advice', seconds: 7200, cash: 110, xp: 27 },
      { id: 'sermon', name: 'Give a Sermon', seconds: 14400, cash: 175, xp: 45, building: 'first_church' },
    ],
  },
  {
    id: 'wiggum', name: 'Chief Wiggum', title: 'Police Chief',
    unlock: { type: 'building', building: 'police_station', quest: 'miranda' },
    look: { skin: '#ffd90f', hair: 'cap', hairColor: '#3b3b3b', shirt: '#26559b', pants: '#26559b', hatColor: '#26559b', mustache: '#3b3b3b', belly: true },
    tasks: [
      { id: 'donuts', name: 'Eat Donuts', seconds: 1800, cash: 45, xp: 12 },
      { id: 'patrol', name: 'Patrol the Streets', seconds: 14400, cash: 175, xp: 45, building: 'police_station' },
      { id: 'stakeout', name: 'Go on a Stakeout', seconds: 28800, cash: 275, xp: 70, building: 'police_station' },
    ],
  },
  {
    id: 'skinner', name: 'Principal Skinner', title: 'Principal',
    unlock: { type: 'building', building: 'springfield_school', quest: 'schoolhouse' },
    look: { skin: '#ffd90f', hair: 'short', hairColor: '#5a5a5a', shirt: '#3a6ea5', pants: '#5a4632', collar: true },
    tasks: [
      { id: 'mothers', name: 'Visit His Mother', seconds: 3600, cash: 75, xp: 18 },
      { id: 'detention', name: 'Run Detention', seconds: 7200, cash: 110, xp: 27, building: 'springfield_school' },
      { id: 'principal', name: 'Principal Duties', seconds: 14400, cash: 175, xp: 45, building: 'springfield_school' },
    ],
  },
  {
    id: 'frink', name: 'Professor Frink', title: 'Scientist',
    unlock: { type: 'building', building: 'frinks_lab' },
    look: { skin: '#ffd90f', hair: 'mad', hairColor: '#c9c9c9', shirt: '#f4f4f4', pants: '#6b6b6b', glasses: true, labcoat: true },
    tasks: [
      { id: 'explain', name: 'Explain the Science', seconds: 1800, cash: 90, xp: 24 },
      { id: 'experiment', name: 'Perform Experiments', seconds: 14400, cash: 350, xp: 80, building: 'frinks_lab' },
      { id: 'invent', name: 'Invent Something', seconds: 28800, cash: 550, xp: 140, building: 'frinks_lab' },
    ],
  },
  {
    id: 'grampa', name: 'Grampa Simpson', title: 'Retiree',
    unlock: { type: 'building', building: 'retirement_castle', quest: 'greying' },
    look: { skin: '#ffd90f', hair: 'old', hairColor: '#ececec', shirt: '#f4f4f4', pants: '#6b6b6b', mustache: '#ececec', glasses: true },
    tasks: [
      { id: 'nap2', name: 'Take a Nap', seconds: 1800, cash: 45, xp: 12 },
      { id: 'story', name: 'Tell a Long Story', seconds: 3600, cash: 75, xp: 18 },
      { id: 'bingo', name: 'Play Bingo', seconds: 14400, cash: 175, xp: 45, building: 'retirement_castle' },
    ],
  },
];

export const CHARACTERS = {};
CHARACTER_LIST.forEach((c) => {
  c.tasks.forEach((t) => { t.building = t.building || null; t.donutChance = t.donutChance || 0; });
  CHARACTERS[c.id] = c;
});

export function findTask(charId, taskId) {
  const c = CHARACTERS[charId];
  return c ? c.tasks.find((t) => t.id === taskId) || null : null;
}
