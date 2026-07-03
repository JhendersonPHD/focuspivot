export const POMODORO_DURATION_SEC = 25 * 60;

export const XP_PER_SESSION = 50;

export const LEVEL_THRESHOLDS = [
  0,
  100,
  250,
  500,
  900,
  1400,
  2000,
  2700,
  3500,
  4500,
  5600,
  6800,
  8100,
  9500,
  11000,
];

export const STORAGE_KEY = '@focuspivot_state';

export function getLevelThreshold(level: number): number {
  if (level < 0) return 0;
  if (level < LEVEL_THRESHOLDS.length) return LEVEL_THRESHOLDS[level];
  const beyond = level - (LEVEL_THRESHOLDS.length - 1);
  return LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1] + beyond * 1300;
}

export function getLevelForXp(xp: number): number {
  let level = 0;
  while (xp >= getLevelThreshold(level + 1)) {
    level++;
  }
  return level;
}
