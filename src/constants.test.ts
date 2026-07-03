import {
  POMODORO_DURATION_SEC,
  XP_PER_SESSION,
  STORAGE_KEY,
  LEVEL_THRESHOLDS,
  getLevelThreshold,
  getLevelForXp,
} from './constants';

describe('Constants', () => {
  describe('POMODORO_DURATION_SEC', () => {
    it('is 25 minutes in seconds (1500)', () => {
      expect(POMODORO_DURATION_SEC).toBe(25 * 60);
      expect(POMODORO_DURATION_SEC).toBe(1500);
    });
  });

  describe('XP_PER_SESSION', () => {
    it('is 50', () => {
      expect(XP_PER_SESSION).toBe(50);
    });
  });

  describe('STORAGE_KEY', () => {
    it('is a non-empty string with app prefix', () => {
      expect(STORAGE_KEY).toBe('@focuspivot_state');
      expect(STORAGE_KEY.startsWith('@')).toBe(true);
    });
  });

  describe('getLevelThreshold', () => {
    it('returns 0 for level 0', () => {
      expect(getLevelThreshold(0)).toBe(0);
    });

    it('returns correct values for levels within the array', () => {
      expect(getLevelThreshold(1)).toBe(100);
      expect(getLevelThreshold(2)).toBe(250);
      expect(getLevelThreshold(3)).toBe(500);
      expect(getLevelThreshold(4)).toBe(900);
    });

    it('returns 0 for negative levels', () => {
      expect(getLevelThreshold(-1)).toBe(0);
      expect(getLevelThreshold(-5)).toBe(0);
    });

    it('extrapolates correctly for levels beyond the array', () => {
      const lastIndex = LEVEL_THRESHOLDS.length - 1;
      const lastValue = LEVEL_THRESHOLDS[lastIndex];
      const beyond = 2;
      const expected = lastValue + beyond * 1300;
      expect(getLevelThreshold(lastIndex + beyond)).toBe(expected);
    });
  });

  describe('getLevelForXp', () => {
    it('returns level 0 for 0 XP', () => {
      expect(getLevelForXp(0)).toBe(0);
    });

    it('returns level 0 for XP below first threshold', () => {
      expect(getLevelForXp(50)).toBe(0);
      expect(getLevelForXp(99)).toBe(0);
    });

    it('returns level 1 at exactly 100 XP', () => {
      expect(getLevelForXp(100)).toBe(1);
    });

    it('returns level 2 at exactly 250 XP', () => {
      expect(getLevelForXp(250)).toBe(2);
    });

    it('returns level 3 at exactly 500 XP', () => {
      expect(getLevelForXp(500)).toBe(3);
    });

    it('returns level 1 for XP between 100 and 249', () => {
      expect(getLevelForXp(150)).toBe(1);
      expect(getLevelForXp(249)).toBe(1);
    });

    it('handles large XP values', () => {
      expect(getLevelForXp(5000)).toBeGreaterThan(5);
    });
  });
});
