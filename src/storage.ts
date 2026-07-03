import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEY } from './constants';
import { GameState } from './types';

export const DEFAULT_STATE: GameState = {
  tasks: [],
  xp: 0,
  level: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastSessionDate: null,
  totalSessions: 0,
};

export async function loadState(): Promise<GameState> {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    if (!json) return DEFAULT_STATE;
    const parsed = JSON.parse(json) as Partial<GameState>;
    return { ...DEFAULT_STATE, ...parsed };
  } catch (e) {
    console.warn('FocusPivot: Failed to load state from AsyncStorage', e);
    return DEFAULT_STATE;
  }
}

export async function saveState(state: GameState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('FocusPivot: Failed to save state to AsyncStorage', e);
  }
}
