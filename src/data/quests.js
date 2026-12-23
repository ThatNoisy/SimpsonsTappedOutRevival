// Quest chains. Every step maps to a real gameplay action and is checked against
// live game state (see src/core/quests.js for the evaluators).
// Dialogue lines are newly written for this project.

export const QUESTS = [
  {
    id: 'square_one', name: 'Square One', level: 1, requires: [],
    steps: [
      { type: 'haveBuilding', id: 'simpson_house', desc: 'Build the Simpson House from the Build menu' },
      { type: 'task', char: 'homer', taskId: 'cleanup', desc: 'Send Homer to Clean Up the Backyard' },
    ],
    reward: { cash: 100, xp: 60, donuts: 1 },
    intro: [
      { who: 'homer', text: "D'oh! I really messed up this time. The whole town is gone!" },
      { who: 'homer', text: 'Let us rebuild it, starting with my house. Tap the Build button and pick the Simpson House.' },
    ],
    outro: [
      { who: 'lisa', text: 'Thanks for finding me! I will help you rebuild Springfield, one building at a time.' },
    ],
  },
  {
    id: 'who_needs_kwik', name: 'Who Needs the Kwik-E-Mart', level: 2, requires: [],
    steps: [
      { type: 'haveBuilding', id: 'kwik_e_mart', desc: 'Build the Kwik-E-Mart' },
      { type: 'task', char: 'apu', taskId: 'mark_up', desc: 'Have Apu Mark Up Prices (4 hours)' },
    ],
    reward: { cash: 250, xp: 120, donuts: 1 },
    intro: [
      { who: 'apu', text: 'Thank you, come again! A town without a convenience store is just a very long walk.' },
    ],
    outro: [
      { who: 'apu', text: 'The shelves are stocked and the prices are... adjusted. A pleasure doing business with you.' },
    ],
  },
  {
    id: 'evergreen_1', name: 'The New Evergreen Terrace Pt. 1', level: 3, requires: [],
    steps: [
      { type: 'haveBuilding', id: 'brown_house', desc: 'Build the Brown House' },
      { type: 'collectIncome', n: 2, desc: 'Collect income from buildings 2 times (tap a building with a $ bubble)' },
    ],
    reward: { cash: 300, xp: 150 },
    intro: [
      { who: 'homer', text: 'A neighborhood needs neighbors. Let us put up a few more houses on Evergreen Terrace.' },
    ],
    outro: [
      { who: 'homer', text: 'Look at that. Houses, lawns, property values. I feel more suburban already.' },
    ],
  },
  {
    id: 'evergreen_2', name: 'The New Evergreen Terrace Pt. 2', level: 4, requires: ['evergreen_1'],
    steps: [
      { type: 'haveBuilding', id: 'flanders_house', desc: 'Build the Flanders House' },
      { type: 'task', char: 'ned', taskId: 'mow', desc: 'Have Ned Mow the Lawn' },
      { type: 'collectIncome', n: 3, desc: 'Collect building income 3 times' },
    ],
    reward: { cash: 450, xp: 250 },
    intro: [
      { who: 'ned', text: 'Hi-diddly-ho, neighborino! Sorry about the mess. I brought my own rake.' },
    ],
    outro: [
      { who: 'ned', text: 'Say, this neighborhood is looking downright pleasant. Okay, that is enough pride for one day.' },
    ],
  },
  {
    id: 'bart_menace', name: 'The Bart Menace', level: 5, requires: [],
    steps: [
      { type: 'placeDecor', n: 3, desc: 'Place 3 decorations (trees, bushes, flowers, roads...)' },
      { type: 'collectIncome', n: 3, desc: 'Collect building income 3 times' },
    ],
    reward: { cash: 400, xp: 220, donuts: 1, unlockChars: ['bart'] },
    intro: [
      { who: 'bart', text: 'Ay caramba! Is this town really as boring as it looks? Let me fix that.' },
    ],
    outro: [
      { who: 'bart', text: 'Eat my shorts! I am moving in. Try not to ruin everything while I am here.' },
    ],
  },
  {
    id: 'slack_jawed', name: 'Slack-Jawed Yokel', level: 6, requires: [],
    steps: [
      { type: 'haveBuilding', id: 'cletus_farm', desc: "Build Cletus's Farm" },
      { type: 'task', char: 'cletus', taskId: 'plant_crops', desc: 'Have Cletus Plant Crops (1 hour)' },
    ],
    reward: { cash: 500, xp: 320, donuts: 1 },
    intro: [
      { who: 'cletus', text: 'Howdy! I heard there was dirt going spare. I brought seeds. And more seeds.' },
    ],
    outro: [
      { who: 'cletus', text: 'The crops are in. Some of them might even be legal.' },
    ],
  },
  {
    id: 'evergreen_3', name: 'The New Evergreen Terrace Pt. 3', level: 6, requires: ['evergreen_2'],
    steps: [
      { type: 'haveBuilding', id: 'purple_house', desc: 'Build the Purple House' },
      { type: 'collectIncome', n: 5, desc: 'Collect building income 5 times' },
    ],
    reward: { cash: 700, xp: 420 },
    intro: [
      { who: 'marge', text: 'Hmm. A purple house would brighten up the street. Maybe add a nice hedge.' },
    ],
    outro: [
      { who: 'marge', text: 'It looks lovely. Now if only everyone would pick up after themselves.' },
    ],
  },
  {
    id: 'evergreen_4', name: 'The New Evergreen Terrace Pt. 4', level: 7, requires: ['evergreen_3'],
    steps: [
      { type: 'haveBuilding', id: 'blue_house', desc: 'Build the Blue House' },
      { type: 'task', char: 'homer', taskId: 'nap', desc: 'Have Homer Nap on the Couch (2 hours)' },
    ],
    reward: { cash: 850, xp: 520 },
    intro: [
      { who: 'homer', text: 'Blue house, brown house, purple house... a nap would really tie the neighborhood together.' },
    ],
    outro: [
      { who: 'homer', text: 'That was a great nap. I dreamed about a street where every house has a couch.' },
    ],
  },
  {
    id: 'thrillhouse', name: 'Thrillhouse', level: 8, requires: [],
    steps: [
      { type: 'haveBuilding', id: 'van_houten_house', desc: 'Build the Van Houten House' },
      { type: 'task', char: 'milhouse', taskId: 'video_games', desc: 'Have Milhouse Play Video Games (1 hour)' },
      { type: 'task', char: 'bart', taskId: 'prank', desc: 'Have Bart Pull a Prank (30 minutes)' },
    ],
    reward: { cash: 900, xp: 600, donuts: 1 },
    intro: [
      { who: 'milhouse', text: 'My glasses! Oh wait, they are on my face. Is there room for my parents too?' },
    ],
    outro: [
      { who: 'milhouse', text: 'Bart and I are back together. Nothing can possibly go wrong. Ever.' },
    ],
  },
  {
    id: 'read_all_about_it', name: 'Read All About It', level: 8, requires: [],
    steps: [
      { type: 'haveBuilding', id: 'springfield_library', desc: 'Build the Springfield Library' },
      { type: 'task', char: 'lisa', taskId: 'help_library', desc: 'Have Lisa Volunteer at the Library (30 minutes)' },
    ],
    reward: { cash: 700, xp: 450, donuts: 1 },
    intro: [
      { who: 'lisa', text: 'A town without a library is just a parking lot with opinions. Can we build one?' },
    ],
    outro: [
      { who: 'lisa', text: 'The library is open! Please keep your voice down and your late fees paid.' },
    ],
  },
  {
    id: 'evergreen_5', name: 'The New Evergreen Terrace Pt. 5', level: 9, requires: ['evergreen_4'],
    steps: [
      { type: 'haveBuilding', id: 'pink_house', desc: 'Build the Pink House' },
      { type: 'haveBuilding', id: 'white_house', desc: 'Build the White House' },
      { type: 'collectIncome', n: 8, desc: 'Collect building income 8 times' },
    ],
    reward: { cash: 1300, xp: 850, donuts: 1 },
    intro: [
      { who: 'homer', text: 'Pink and white! That is a street I would pay to live on. Good thing I live here for free.' },
    ],
    outro: [
      { who: 'homer', text: 'Evergreen Terrace is complete. Somebody call a magazine about lawns.' },
    ],
  },
  {
    id: 'night_observatory', name: 'Night at the Observatory', level: 10, requires: [],
    steps: [
      { type: 'haveBuilding', id: 'springfield_observatory', desc: 'Build the Springfield Observatory' },
      { type: 'collectFrom', id: 'springfield_observatory', n: 2, desc: 'Collect income from the Observatory 2 times' },
    ],
    reward: { cash: 900, xp: 650 },
    intro: [
      { who: 'lisa', text: 'The stars are the original reality show. Let us build an observatory and watch them properly.' },
    ],
    outro: [
      { who: 'lisa', text: 'I saw a comet, a satellite, and what I am fairly sure was a flying donut.' },
    ],
  },
  {
    id: 'schoolhouse', name: 'Schoolhouse Crock', level: 9, requires: [],
    steps: [
      { type: 'haveBuilding', id: 'springfield_school', desc: 'Build Springfield Elementary' },
      { type: 'task', char: 'skinner', taskId: 'principal', desc: 'Have Skinner do Principal Duties (4 hours)' },
      { type: 'task', char: 'willie', taskId: 'fix', desc: 'Have Willie Fix the Boiler (4 hours)' },
    ],
    reward: { cash: 1500, xp: 950, donuts: 2 },
    intro: [
      { who: 'skinner', text: 'Education is the backbone of this town. Also, the boiler is making that noise again.' },
    ],
    outro: [
      { who: 'skinner', text: 'The school is running smoothly, which is deeply suspicious. Thank you.' },
    ],
  },
  {
    id: 'nuclear', name: "It's Pronounced Nu-cular", level: 11, requires: [],
    steps: [
      { type: 'haveBuilding', id: 'cooling_towers', desc: 'Build the Cooling Towers' },
      { type: 'haveBuilding', id: 'control_building', desc: 'Build the Control Building' },
      { type: 'task', char: 'homer', taskId: 'plant_shift', desc: 'Have Homer Work a Shift at the Power Plant (8 hours)' },
      { type: 'task', char: 'burns', taskId: 'hounds', desc: 'Have Mr. Burns Release the Hounds (1 hour)' },
    ],
    reward: { cash: 2600, xp: 1600, donuts: 2 },
    intro: [
      { who: 'burns', text: 'The plant must reopen immediately. I cannot afford to lose a single kilowatt of profit.' },
    ],
    outro: [
      { who: 'burns', text: 'Excellent. The reactor is humming and nobody has grown a third arm. Yet.' },
    ],
  },
  {
    id: 'al_coholic', name: 'Is There an Al Coholic Here?', level: 13, requires: [],
    steps: [
      { type: 'haveBuilding', id: 'moes_tavern', desc: "Build Moe's Tavern" },
      { type: 'task', char: 'moe', taskId: 'tend_bar', desc: 'Have Moe Tend Bar (4 hours)' },
      { type: 'task', char: 'marge', taskId: 'clean_house', desc: 'Have Marge Clean the House (4 hours)' },
    ],
    reward: { cash: 3000, xp: 2000, donuts: 2 },
    intro: [
      { who: 'moe', text: 'Hey! A town without a bar is just a very thirsty place. Let us open up.' },
    ],
    outro: [
      { who: 'moe', text: 'Business is booming. Nobody remembers last night. Perfect.' },
    ],
  },
  {
    id: 'passion_flanders', name: 'Passion of the Flanders', level: 13, requires: ['evergreen_2'],
    steps: [
      { type: 'haveBuilding', id: 'first_church', desc: 'Build the First Church of Springfield' },
      { type: 'task', char: 'lovejoy', taskId: 'sermon', desc: 'Have Reverend Lovejoy Give a Sermon (4 hours)' },
      { type: 'task', char: 'ned', taskId: 'church', desc: 'Have Ned Attend Church (3 hours)' },
    ],
    reward: { cash: 3000, xp: 2000, donuts: 2 },
    intro: [
      { who: 'lovejoy', text: 'A new church, and a congregation to fill it. I do hope they bring casseroles.' },
    ],
    outro: [
      { who: 'lovejoy', text: 'A full house. I feel almost... inspired.' },
    ],
  },
  {
    id: 'miranda', name: 'Miranda Rights', level: 15, requires: [],
    steps: [
      { type: 'haveBuilding', id: 'police_station', desc: 'Build the Police Station' },
      { type: 'task', char: 'wiggum', taskId: 'patrol', desc: 'Have Wiggum Patrol the Streets (4 hours)' },
      { type: 'collectIncome', n: 10, desc: 'Collect building income 10 times' },
    ],
    reward: { cash: 4000, xp: 3000, donuts: 2 },
    intro: [
      { who: 'wiggum', text: 'Apolice station! Now I have somewhere to take my afternoon nap. Legally.' },
    ],
    outro: [
      { who: 'wiggum', text: 'Crime is down! Mostly because I am asleep. Either way, a win for Springfield.' },
    ],
  },
  {
    id: 'greying', name: 'The Greying of Springfield', level: 16, requires: [],
    steps: [
      { type: 'haveBuilding', id: 'retirement_castle', desc: 'Build the Retirement Castle' },
      { type: 'task', char: 'grampa', taskId: 'bingo', desc: 'Have Grampa Play Bingo (4 hours)' },
      { type: 'task', char: 'grampa', taskId: 'story', desc: 'Have Grampa Tell a Long Story (1 hour)' },
    ],
    reward: { cash: 4500, xp: 3500, donuts: 3 },
    intro: [
      { who: 'grampa', text: 'Back in my day we did not have towns. We had dirt, and we liked it!' },
    ],
    outro: [
      { who: 'grampa', text: 'I won at bingo and told a story nobody asked for. A perfect day.' },
    ],
  },
];

export const QUEST_MAP = Object.fromEntries(QUESTS.map((q) => [q.id, q]));
