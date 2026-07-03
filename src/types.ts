export interface Task {
  id: string;
  title: string;
  estimatedPomodoros: number;
  completedPomodoros: number;
  isComplete: boolean;
  createdAt: number;
}

export interface GameState {
  tasks: Task[];
  xp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  lastSessionDate: string | null;
  totalSessions: number;
}

export interface LevelInfo {
  currentLevel: number;
  currentLevelXp: number;
  xpToNextLevel: number;
  progress: number;
}

export type GameAction =
  | { type: 'LOAD_STATE'; payload: GameState }
  | { type: 'ADD_TASK'; payload: { title: string; estimatedPomodoros: number } }
  | { type: 'UPDATE_TASK'; payload: { id: string; title: string; estimatedPomodoros: number } }
  | { type: 'DELETE_TASK'; payload: { id: string } }
  | { type: 'COMPLETE_POMODORO'; payload: { taskId: string } };

export type RootStackParamList = {
  TaskList: undefined;
  FocusTimer: { taskId: string };
  Stats: undefined;
};
