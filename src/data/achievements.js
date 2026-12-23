import { conformStars } from '../core/economy.js';

// Achievements and the daily challenge pool. Checks take the full game state.
export const ACHIEVEMENTS = [
  { id: 'first_home', name: 'Home Sweet Home', desc: 'Finish building your first building', icon: '🏠', donuts: 1, check: (s) => s.stats.buildingsBuilt >= 1 },
  { id: 'first_job', name: 'Good Help Is Hard To Find', desc: 'Complete your first character task', icon: '⏱️', donuts: 1, check: (s) => s.stats.tasksDone >= 1 },
  { id: 'first_quest', name: 'Story Time', desc: 'Complete your first quest', icon: '📖', donuts: 1, check: (s) => s.stats.questsDone >= 1 },
  { id: 'busy_town', name: 'Busy Town', desc: 'Complete 25 character tasks', icon: '🏃', donuts: 2, check: (s) => s.stats.tasksDone >= 25 },
  { id: 'level_5', name: 'Rising Star', desc: 'Reach level 5', icon: '⭐', donuts: 2, check: (s) => s.level >= 5 },
  { id: 'level_10', name: 'Town Legend', desc: 'Reach level 10', icon: '🌟', donuts: 3, check: (s) => s.level >= 10 },
  { id: 'level_15', name: 'Springfield Icon', desc: 'Reach level 15', icon: '💫', donuts: 3, check: (s) => s.level >= 15 },
  { id: 'saver', name: 'Penny Pincher', desc: 'Hold $5,000 cash', icon: '💰', donuts: 1, check: (s) => s.cash >= 5000 },
  { id: 'tycoon', name: 'Town Tycoon', desc: 'Hold $25,000 cash', icon: '🏦', donuts: 3, check: (s) => s.cash >= 25000 },
  { id: 'town_10', name: 'Growing Town', desc: 'Finish 10 buildings', icon: '🏘️', donuts: 2, check: (s) => s.stats.buildingsBuilt >= 10 },
  { id: 'town_20', name: 'Booming Springfield', desc: 'Finish 20 buildings', icon: '🏙️', donuts: 3, check: (s) => s.stats.buildingsBuilt >= 20 },
  { id: 'decorator', name: 'Interior Decorator', desc: 'Place 20 decorations', icon: '🌳', donuts: 2, check: (s) => s.stats.decorPlaced >= 20 },
  { id: 'road_worker', name: 'Road Crew', desc: 'Lay 20 road or pavement tiles', icon: '🛣️', donuts: 1, check: (s) => s.stats.roadsPlaced >= 20 },
  { id: 'quest_5', name: 'Quest Master', desc: 'Complete 5 quests', icon: '🧭', donuts: 2, check: (s) => s.stats.questsDone >= 5 },
  { id: 'quest_all', name: 'Springfield Historian', desc: 'Complete every quest', icon: '🏆', donuts: 5, check: (s) => s.stats.questsDone >= 17 },
  { id: 'collector', name: 'Tax Collector', desc: 'Collect building income 50 times', icon: '🧾', donuts: 2, check: (s) => s.stats.incomeCollected >= 50 },
  { id: 'five_stars', name: 'Five-Star Town', desc: 'Reach a 5-star Conform-o-meter', icon: '🎖️', donuts: 3, check: (s) => conformStars(s) >= 5 },
  { id: 'people_person', name: 'People Person', desc: 'Unlock 8 characters', icon: '👥', donuts: 3, check: (s) => Object.values(s.chars).filter((c) => c.unlocked).length >= 8 },
  { id: 'doughnut_day', name: 'Doughnut Day', desc: 'Earn 25 donuts in total', icon: '🍩', donuts: 2, check: (s) => s.stats.donutsEarned >= 25 },
];

export const DAILY_POOL = [
  { id: 'collect', name: 'Collect income from @n buildings', n: 6, stat: 'incomeCollected', reward: { cash: 150 } },
  { id: 'tasks', name: 'Complete @n character tasks', n: 3, stat: 'tasksDone', reward: { donuts: 1 } },
  { id: 'earn', name: 'Earn $@n cash', n: 400, stat: 'cashEarned', reward: { cash: 200, donuts: 1 } },
  { id: 'assign', name: 'Send @n characters on jobs', n: 4, stat: 'tasksAssigned', reward: { cash: 120 } },
  { id: 'decor', name: 'Place @n decorations', n: 2, stat: 'decorPlaced', reward: { donuts: 1 } },
  { id: 'build', name: 'Finish @n buildings', n: 1, stat: 'buildingsBuilt', reward: { cash: 100 } },
  { id: 'quests', name: 'Advance quests @n times', n: 2, stat: 'questSteps', reward: { donuts: 1 } },
];
