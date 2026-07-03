import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, AppState, AppStateStatus } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useGameState } from '../GameContext';
import { RootStackParamList } from '../types';
import { POMODORO_DURATION_SEC, XP_PER_SESSION } from '../constants';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'FocusTimer'>;

interface Props {
  navigation: NavigationProp;
  route: { params: { taskId: string } };
}

export default function FocusTimerScreen({ navigation, route }: Props) {
  const { state, dispatch } = useGameState();
  const taskId = route.params.taskId;
  const task = state.tasks.find((t) => t.id === taskId);

  const [timeRemaining, setTimeRemaining] = useState(POMODORO_DURATION_SEC);
  const [isRunning, setIsRunning] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pausedAtRef = useRef<number | null>(null);
  const endTimestampRef = useRef<number | null>(null);

  const handleComplete = useCallback(() => {
    if (hasCompleted) return;
    setHasCompleted(true);
    setIsRunning(false);
    dispatch({ type: 'COMPLETE_POMODORO', payload: { taskId } });
  }, [hasCompleted, dispatch, taskId]);

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    if (endTimestampRef.current === null) {
      endTimestampRef.current = Date.now() + timeRemaining * 1000;
    }

    intervalRef.current = setInterval(() => {
      if (endTimestampRef.current === null) return;
      const remaining = Math.max(0, Math.round((endTimestampRef.current - Date.now()) / 1000));
      setTimeRemaining(remaining);
      if (remaining <= 0) {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        handleComplete();
      }
    }, 250);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning]);

  useEffect(() => {
    function handleAppStateChange(nextState: AppStateStatus) {
      if (nextState === 'active' && isRunning && endTimestampRef.current !== null) {
        const remaining = Math.max(0, Math.round((endTimestampRef.current - Date.now()) / 1000));
        setTimeRemaining(remaining);
        if (remaining <= 0) handleComplete();
      }
    }
    const sub = AppState.addEventListener('change', handleAppStateChange);
    return () => sub.remove();
  }, [isRunning, handleComplete]);

  if (!task) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Task not found</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>← Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  function handleStart() {
    if (timeRemaining <= 0) return;
    endTimestampRef.current = Date.now() + timeRemaining * 1000;
    setIsRunning(true);
  }

  function handlePause() {
    if (endTimestampRef.current !== null) {
      pausedAtRef.current = endTimestampRef.current;
    }
    setIsRunning(false);
  }

  function handleResume() {
    if (endTimestampRef.current === null && pausedAtRef.current !== null) {
      endTimestampRef.current = Date.now() + timeRemaining * 1000;
    }
    setIsRunning(true);
  }

  function handleReset() {
    setIsRunning(false);
    setTimeRemaining(POMODORO_DURATION_SEC);
    endTimestampRef.current = null;
    pausedAtRef.current = null;
    setHasCompleted(false);
  }

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const progress = 1 - timeRemaining / POMODORO_DURATION_SEC;
  const progressDeg = progress * 360;

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>← Tasks</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.taskTitle}>{task.title}</Text>
      <Text style={styles.taskMeta}>
        Session {task.completedPomodoros + (hasCompleted ? 0 : 1)} of {task.estimatedPomodoros}
      </Text>

      {hasCompleted ? (
        <View style={styles.completeBox}>
          <Text style={styles.completeIcon}>🎉</Text>
          <Text style={styles.completeTitle}>Session Complete!</Text>
          <Text style={styles.completeXp}>+{XP_PER_SESSION} XP earned</Text>

          {task.isComplete ? (
            <Text style={styles.allDoneText}>🏆 Task fully completed!</Text>
          ) : null}

          <View style={styles.completeButtons}>
            <TouchableOpacity style={[styles.btn, styles.secondaryBtn]} onPress={handleReset}>
              <Text style={styles.secondaryBtnText}>New Session</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, styles.primaryBtn]}
              onPress={() => navigation.navigate('Stats')}
            >
              <Text style={styles.primaryBtnText}>View Stats</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.timerSection}>
          <View style={styles.ringContainer}>
            <View style={[styles.ringProgress, { transform: [{ rotate: `${progressDeg}deg` }] }]} />
            <View style={styles.ringInner}>
              <Text style={styles.timeText}>{timeStr}</Text>
              <Text style={styles.statusText}>
                {isRunning ? 'Focusing...' : timeRemaining === POMODORO_DURATION_SEC ? 'Ready' : 'Paused'}
              </Text>
            </View>
          </View>

          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>

          <View style={styles.controls}>
            {!isRunning && timeRemaining === POMODORO_DURATION_SEC && (
              <TouchableOpacity style={[styles.btn, styles.primaryBtn]} onPress={handleStart}>
                <Text style={styles.primaryBtnText}>▶  Start</Text>
              </TouchableOpacity>
            )}
            {!isRunning && timeRemaining < POMODORO_DURATION_SEC && (
              <TouchableOpacity style={[styles.btn, styles.primaryBtn]} onPress={handleResume}>
                <Text style={styles.primaryBtnText}>▶  Resume</Text>
              </TouchableOpacity>
            )}
            {isRunning && (
              <TouchableOpacity style={[styles.btn, styles.secondaryBtn]} onPress={handlePause}>
                <Text style={styles.secondaryBtnText}>⏸  Pause</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={[styles.btn, styles.ghostBtn]} onPress={handleReset}>
              <Text style={styles.ghostBtnText}>↺ Reset</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', alignItems: 'center', paddingTop: 60 },
  topBar: { alignSelf: 'stretch', paddingHorizontal: 20, marginBottom: 20 },
  backLink: { color: '#e94560', fontSize: 16, fontWeight: '600' },
  taskTitle: { fontSize: 24, fontWeight: 'bold', color: '#e0e0e0', textAlign: 'center', paddingHorizontal: 30 },
  taskMeta: { fontSize: 14, color: '#888', marginTop: 6, marginBottom: 40 },
  timerSection: { alignItems: 'center', width: '100%' },
  ringContainer: {
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 8,
    borderColor: '#0f3460',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    overflow: 'hidden',
  },
  ringProgress: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: 'transparent',
    borderTopColor: '#e94560',
    borderWidth: 8,
  },
  ringInner: { justifyContent: 'center', alignItems: 'center' },
  timeText: { fontSize: 64, fontWeight: '200', color: '#e0e0e0', fontVariant: ['tabular-nums'] },
  statusText: { fontSize: 14, color: '#888', marginTop: 8, letterSpacing: 1 },
  progressBar: {
    width: '80%',
    height: 6,
    backgroundColor: '#0f3460',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 40,
  },
  progressFill: { height: '100%', backgroundColor: '#e94560', borderRadius: 3 },
  controls: { flexDirection: 'row', gap: 12 },
  btn: { paddingVertical: 16, paddingHorizontal: 28, borderRadius: 14, minWidth: 130, alignItems: 'center' },
  primaryBtn: { backgroundColor: '#e94560' },
  primaryBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  secondaryBtn: { backgroundColor: '#16213e', borderWidth: 1, borderColor: '#e94560' },
  secondaryBtnText: { color: '#e94560', fontSize: 17, fontWeight: '600' },
  ghostBtn: {},
  ghostBtnText: { color: '#666', fontSize: 16 },
  completeBox: { alignItems: 'center', paddingHorizontal: 30 },
  completeIcon: { fontSize: 72, marginBottom: 16 },
  completeTitle: { fontSize: 28, fontWeight: 'bold', color: '#4ecca3', marginBottom: 8 },
  completeXp: { fontSize: 18, color: '#e94560', fontWeight: '600', marginBottom: 8 },
  allDoneText: { fontSize: 18, color: '#4ecca3', marginBottom: 24 },
  completeButtons: { flexDirection: 'row', gap: 12 },
  errorText: { fontSize: 18, color: '#e0e0e0', marginBottom: 20 },
});
