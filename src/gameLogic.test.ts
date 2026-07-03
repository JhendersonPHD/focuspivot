import {
  getLevelInfo,
  getTodayDateString,
  getDaysBetween,
  updateStreak,
  generateTaskId,
  awardSessionComplete,
} from './gameLogic';
import { GameState, Task } from './types';
import { XP_PER_SESSION } from './constants';

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task_1',
    title: 'Test Task',
    estimatedPomodoros: 2,
    completedPomodoros: 0,
    isComplete: false,
    createdAt: Date.now(),
    ...overrides,
  };
}

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    tasks: [],
    xp: 0,
    level: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastSessionDate: null,
    totalSessions: 0,
    ...overrides,
  };
}

describe('getLevelInfo', () => {
  it('returns level 0 info for 0 XP', () => {
    const info = getLevelInfo(0);
    expect(info.currentLevel).toBe(0);
    expect(info.xpToNextLevel).toBe(100);
    expect(info.progress).toBe(0);
  });

  it('returns correct progress within level 1', () => {
    const info = getLevelInfo(175);
    expect(info.currentLevel).toBe(1);
    expect(info.currentLevelXp).toBe(75);
    expect(info.xpToNextLevel).toBe(75);
    expect(info.progress).toBeCloseTo(0.5, 1);
  });

  it('returns progress 0 at exact level boundary', () => {
    const info = getLevelInfo(100);
    expect(info.currentLevel).toBe(1);
    expect(info.currentLevelXp).toBe(0);
    expect(info.progress).toBe(0);
  });
});

describe('getTodayDateString', () => {
  it('returns a date string in YYYY-MM-DD format', () => {
    const today = getTodayDateString();
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('matches the current date', () => {
    const now = new Date();
    const expected = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    expect(getTodayDateString()).toBe(expected);
  });
});

describe('getDaysBetween', () => {
  it('returns 0 for the same date', () => {
    expect(getDaysBetween('2026-07-02', '2026-07-02')).toBe(0);
  });

  it('returns 1 for consecutive days', () => {
    expect(getDaysBetween('2026-07-01', '2026-07-02')).toBe(1);
  });

  it('returns positive for future dates', () => {
    expect(getDaysBetween('2026-07-01', '2026-07-10')).toBe(9);
  });

  it('returns negative for past dates', () => {
    expect(getDaysBetween('2026-07-10', '2026-07-01')).toBe(-9);
  });

  it('handles month boundaries', () => {
    expect(getDaysBetween('2026-06-30', '2026-07-01')).toBe(1);
  });

  it('handles year boundaries', () => {
    expect(getDaysBetween('2026-12-31', '2027-01-01')).toBe(1);
  });
});

describe('updateStreak', () => {
  it('sets streak to 1 for first-ever session', () => {
    const result = updateStreak(0, 0, null, '2026-07-02');
    expect(result.currentStreak).toBe(1);
    expect(result.longestStreak).toBe(1);
  });

  it('keeps streak unchanged if same day (already counted)', () => {
    const result = updateStreak(3, 5, '2026-07-02', '2026-07-02');
    expect(result.currentStreak).toBe(3);
    expect(result.longestStreak).toBe(5);
  });

  it('sets streak to 1 if same day but currentStreak is 0', () => {
    const result = updateStreak(0, 0, '2026-07-02', '2026-07-02');
    expect(result.currentStreak).toBe(1);
  });

  it('increments streak for consecutive day', () => {
    const result = updateStreak(3, 5, '2026-07-01', '2026-07-02');
    expect(result.currentStreak).toBe(4);
    expect(result.longestStreak).toBe(5);
  });

  it('updates longestStreak when current exceeds it', () => {
    const result = updateStreak(5, 5, '2026-07-01', '2026-07-02');
    expect(result.currentStreak).toBe(6);
    expect(result.longestStreak).toBe(6);
  });

  it('resets streak to 1 after a gap of more than 1 day', () => {
    const result = updateStreak(5, 7, '2026-06-30', '2026-07-02');
    expect(result.currentStreak).toBe(1);
    expect(result.longestStreak).toBe(7);
  });

  it('resets streak to 1 for a far-future date', () => {
    const result = updateStreak(10, 10, '2026-01-01', '2026-07-02');
    expect(result.currentStreak).toBe(1);
  });
});

describe('generateTaskId', () => {
  it('returns a string starting with "task_"', () => {
    expect(generateTaskId()).toMatch(/^task_/);
  });

  it('generates unique IDs on successive calls', () => {
    const id1 = generateTaskId();
    const id2 = generateTaskId();
    expect(id1).not.toBe(id2);
  });
});

describe('awardSessionComplete', () => {
  it('awards XP_PER_SESSION to the player', () => {
    const state = makeState({ tasks: [makeTask()] });
    const result = awardSessionComplete(state, 'task_1');
    expect(result.xp).toBe(XP_PER_SESSION);
  });

  it('increments completedPomodoros on the matching task', () => {
    const state = makeState({ tasks: [makeTask({ completedPomodoros: 0 })] });
    const result = awardSessionComplete(state, 'task_1');
    expect(result.tasks[0].completedPomodoros).toBe(1);
  });

  it('does not modify other tasks', () => {
    const task1 = makeTask({ id: 'task_1', completedPomodoros: 0 });
    const task2 = makeTask({ id: 'task_2', completedPomodoros: 5 });
    const state = makeState({ tasks: [task1, task2] });
    const result = awardSessionComplete(state, 'task_1');
    expect(result.tasks[1].completedPomodoros).toBe(5);
  });

  it('marks task complete when completedPomodoros reaches estimated', () => {
    const state = makeState({
      tasks: [makeTask({ estimatedPomodoros: 2, completedPomodoros: 1 })],
    });
    const result = awardSessionComplete(state, 'task_1');
    expect(result.tasks[0].isComplete).toBe(true);
  });

  it('does not mark task complete when pomodoros remain', () => {
    const state = makeState({
      tasks: [makeTask({ estimatedPomodoros: 3, completedPomodoros: 0 })],
    });
    const result = awardSessionComplete(state, 'task_1');
    expect(result.tasks[0].isComplete).toBe(false);
  });

  it('increments totalSessions', () => {
    const state = makeState({ totalSessions: 5 });
    const result = awardSessionComplete(state, 'task_1');
    expect(result.totalSessions).toBe(6);
  });

  it('updates the level based on new XP', () => {
    const state = makeState({ xp: 60, tasks: [makeTask()] });
    const result = awardSessionComplete(state, 'task_1');
    expect(result.xp).toBe(110);
    expect(result.level).toBe(1);
  });

  it('sets lastSessionDate to today', () => {
    const state = makeState({ tasks: [makeTask()] });
    const result = awardSessionComplete(state, 'task_1');
    expect(result.lastSessionDate).toBe(getTodayDateString());
  });

  it('updates streak for first session', () => {
    const state = makeState({ tasks: [makeTask()] });
    const result = awardSessionComplete(state, 'task_1');
    expect(result.currentStreak).toBe(1);
    expect(result.longestStreak).toBe(1);
  });

  it('does not mutate the original state', () => {
    const state = makeState({ tasks: [makeTask({ completedPomodoros: 0 })] });
    awardSessionComplete(state, 'task_1');
    expect(state.tasks[0].completedPomodoros).toBe(0);
    expect(state.xp).toBe(0);
  });
});
