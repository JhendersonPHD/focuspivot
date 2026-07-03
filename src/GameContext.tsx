import React, { createContext, useContext, useEffect, useReducer, useRef, useState } from 'react';
import { GameAction, GameState } from './types';
import { DEFAULT_STATE, loadState, saveState } from './storage';
import { generateTaskId, awardSessionComplete } from './gameLogic';

function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'LOAD_STATE':
      return action.payload;

    case 'ADD_TASK':
      return {
        ...state,
        tasks: [
          {
            id: generateTaskId(),
            title: action.payload.title,
            estimatedPomodoros: action.payload.estimatedPomodoros,
            completedPomodoros: 0,
            isComplete: false,
            createdAt: Date.now(),
          },
          ...state.tasks,
        ],
      };

    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id
            ? {
                ...t,
                title: action.payload.title,
                estimatedPomodoros: action.payload.estimatedPomodoros,
                isComplete: t.completedPomodoros >= action.payload.estimatedPomodoros,
              }
            : t,
        ),
      };

    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.payload.id),
      };

    case 'COMPLETE_POMODORO':
      return awardSessionComplete(state, action.payload.taskId);

    default:
      return state;
  }
}

interface GameContextValue {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  isLoaded: boolean;
}

const GameContext = createContext<GameContextValue | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, DEFAULT_STATE);
  const [isLoaded, setIsLoaded] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    loadState().then((loaded) => {
      dispatch({ type: 'LOAD_STATE', payload: loaded });
      setIsLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    saveState(state);
  }, [state, isLoaded]);

  return (
    <GameContext.Provider value={{ state, dispatch, isLoaded }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGameState(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGameState must be used within GameProvider');
  return ctx;
}
