// Level progression data. Values verified from Wikisimpsons (levels 1–17) and the
// GameFAQs guide (18+). Index = current level, value = XP needed for the next level.
// "Level 1: 40 XP" in the sources means 40 XP to go from level 1 to level 2.
export const XP_TO_NEXT = [
  0,
  40, 75, 85, 120, 250, 800, 1800, 3200, 4000, 5000,
  7000, 8500, 9000, 10050, 11000, 12500, 13000, 14000, 17000, 19000,
  22000, 25000, 28000, 31000, 34000, 37000, 40000, 44000, 48000, 52000,
];

/** XP needed to go from `level` to `level + 1`. */
export function xpToNext(level) {
  if (level < XP_TO_NEXT.length) return XP_TO_NEXT[level];
  return 56000 + (level - 30) * 6000;
}

/** Donuts awarded when the player REACHES this level (verified 2–17). */
export function donutsForLevel(level) {
  const table = { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 2, 9: 1, 10: 1, 11: 2, 12: 1, 13: 2, 14: 1, 15: 1, 16: 1, 17: 2, 18: 2, 19: 1, 20: 2 };
  if (table[level] != null) return table[level];
  return level > 20 ? 2 : 0;
}

/** Short paraphrased level-up lines (the original shows a character quote). */
export const LEVEL_QUOTES = {
  2: { who: 'Bart', text: 'Hey, you actually put the house where it told you. Nice.' },
  3: { who: 'Apu', text: 'You have been reborn at a new level. Thank you, tap again.' },
  4: { who: 'Homer', text: 'Woo-hoo! I bet leveling up is always this easy.' },
  5: { who: 'Barney', text: "It's always level five somewhere!" },
  6: { who: 'Burns', text: 'Excellent. Celebrate by spending your money on donuts.' },
  7: { who: 'Wiggum', text: 'All that hard work finally paid off.' },
  8: { who: 'Luigi', text: 'Now that is a well-salted achievement.' },
  9: { who: 'Lisa', text: 'If life were a game, leveling up would be like birthdays. Happy birthday!' },
  10: { who: 'Otto', text: 'Do these levels take longer every time, or is it just me?' },
  11: { who: 'Krusty', text: 'All this for two lousy donuts?!' },
  12: { who: 'Marge', text: "You clearly don't have a family to look after." },
  13: { who: 'Skinner', text: 'Congratulations. A difficult but ultimately meaningless milestone.' },
  14: { who: 'Sea Captain', text: 'Arr! You must be playing on a long voyage.' },
  15: { who: 'Lenny and Carl', text: "What a great pal! He's already at level fifteen." },
  16: { who: 'Comic Book Guy', text: 'Worst. Level. Ever.' },
  17: { who: 'Grampa', text: 'The game is like life. The fun ends, but you have to keep going.' },
};

export const MAX_LEVEL = 40;
