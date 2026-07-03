import { GameState, LevelInfo, Task } from './types';
import { XP_PER_SESSION, getLevelThreshold, getLevelForXp } from './constants';

export function getLevelInfo(xp: number): LevelInfo {
  const currentLevel = getLevelForXp(xp);
  const currentLevelXpBase = getLevelThreshold(currentLevel);
  const nextLevelXpBase = getLevelThreshold(currentLevel + 1);
  const currentLevelXp = xp - currentLevelXpBase;
  const xpToNextLevel = nextLevelXpBase - xp;
  const levelSpan = nextLevelXpBase - currentLevelXpBase;
  const progress = levelSpan > 0 ? currentLevelXp / levelSpan : 0;

  return { currentLevel, currentLevelXp, xpToNextLevel, progress };
}

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDaysBetween(dateStr1: string, dateStr2: string): number {
  const d1 = new Date(dateStr1 + 'T00:00:00');
  const d2 = new Date(dateStr2 + 'T00:00:00');
  return Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
}

export function updateStreak(
  currentStreak: number,
  longestStreak: number,
  lastSessionDate: string | null,
  today: string,
): { currentStreak: number; longestStreak: number } {
  if (lastSessionDate === null) {
    const newCurrent = 1;
    return { currentStreak: newCurrent, longestStreak: Math.max(longestStreak, newCurrent) };
  }

  if (lastSessionDate === today) {
    const newCurrent = currentStreak > 0 ? currentStreak : 1;
    return { currentStreak: newCurrent, longestStreak: Math.max(longestStreak, newCurrent) };
  }

  const diff = getDaysBetween(lastSessionDate, today);

  if (diff === 1) {
    const newCurrent = currentStreak + 1;
    return { currentStreak: newCurrent, longestStreak: Math.max(longestStreak, newCurrent) };
  }

  const newCurrent = 1;
  return { currentStreak: newCurrent, longestStreak: Math.max(longestStreak, newCurrent) };
}

export function generateTaskId(): string {
  return `task_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function awardSessionComplete(state: GameState, taskId: string): GameState {
  const today = getTodayDateString();
  const newTasks = state.tasks.map((task) => {
    if (task.id !== taskId) return task;
    const completedPomodoros = task.completedPomodoros + 1;
    const isComplete = completedPomodoros >= task.estimatedPomodoros;
    return { ...task, completedPomodoros, isComplete };
  });

  const newXp = state.xp + XP_PER_SESSION;
  const newLevel = getLevelForXp(newXp);
  const { currentStreak, longestStreak } = updateStreak(
    state.currentStreak,
    state.longestStreak,
    state.lastSessionDate,
    today,
  );

  return {
    ...state,
    tasks: newTasks,
    xp: newXp,
    level: newLevel,
    currentStreak,
    longestStreak,
    lastSessionDate: today,
    totalSessions: state.totalSessions + 1,
  };
}
