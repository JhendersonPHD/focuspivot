import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useGameState } from '../GameContext';
import { getLevelInfo } from '../gameLogic';
import { RootStackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Stats'>;

interface Props {
  navigation: NavigationProp;
}

export default function StatsScreen({ navigation }: Props) {
  const { state } = useGameState();
  const levelInfo = getLevelInfo(state.xp);
  const completedTasks = state.tasks.filter((t) => t.isComplete).length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>← Tasks</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.pageTitle}>Stats</Text>

      <View style={styles.levelCard}>
        <View style={styles.levelBadge}>
          <Text style={styles.levelNum}>{levelInfo.currentLevel}</Text>
        </View>
        <View style={styles.levelInfo}>
          <Text style={styles.levelLabel}>Level</Text>
          <Text style={styles.levelXp}>{state.xp} total XP</Text>
        </View>
      </View>

      <View style={styles.xpBarSection}>
        <View style={styles.xpBarLabel}>
          <Text style={styles.xpBarText}>Level {levelInfo.currentLevel}</Text>
          <Text style={styles.xpBarText}>{levelInfo.xpToNextLevel} XP to next</Text>
        </View>
        <View style={styles.xpBar}>
          <View style={[styles.xpBarFill, { width: `${Math.min(levelInfo.progress * 100, 100)}%` }]} />
        </View>
        <Text style={styles.xpBarDetail}>
          {levelInfo.currentLevelXp} / {levelInfo.currentLevelXp + levelInfo.xpToNextLevel} XP
        </Text>
      </View>

      <View style={styles.streakRow}>
        <View style={styles.streakCard}>
          <Text style={styles.streakIcon}>🔥</Text>
          <Text style={styles.streakNum}>{state.currentStreak}</Text>
          <Text style={styles.streakLabel}>Current streak</Text>
        </View>
        <View style={styles.streakCard}>
          <Text style={styles.streakIcon}>🏆</Text>
          <Text style={styles.streakNum}>{state.longestStreak}</Text>
          <Text style={styles.streakLabel}>Best streak</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statIcon}>⏱️</Text>
          <Text style={styles.statNum}>{state.totalSessions}</Text>
          <Text style={styles.statLabel}>Sessions done</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statIcon}>✅</Text>
          <Text style={styles.statNum}>{completedTasks}</Text>
          <Text style={styles.statLabel}>Tasks done</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statIcon}>📋</Text>
          <Text style={styles.statNum}>{state.tasks.length}</Text>
          <Text style={styles.statLabel}>Total tasks</Text>
        </View>
      </View>

      <View style={styles.aboutBox}>
        <Text style={styles.aboutTitle}>FocusPivot</Text>
        <Text style={styles.aboutText}>
          {state.totalSessions === 0
            ? 'Complete your first session to start building streaks!'
            : state.currentStreak >= 3
              ? `You're on a ${state.currentStreak}-day streak. Keep it up!`
              : 'Great start. Focus daily to grow your streak!'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  topBar: { paddingTop: 60, marginBottom: 8 },
  backLink: { color: '#e94560', fontSize: 16, fontWeight: '600' },
  pageTitle: { fontSize: 32, fontWeight: 'bold', color: '#e0e0e0', marginBottom: 24 },
  levelCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  levelBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#e94560',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  levelNum: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
  levelInfo: { flex: 1 },
  levelLabel: { fontSize: 14, color: '#888', marginBottom: 4 },
  levelXp: { fontSize: 22, fontWeight: 'bold', color: '#e0e0e0' },
  xpBarSection: { marginBottom: 24 },
  xpBarLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  xpBarText: { fontSize: 13, color: '#888' },
  xpBar: {
    height: 12,
    backgroundColor: '#0f3460',
    borderRadius: 6,
    overflow: 'hidden',
  },
  xpBarFill: { height: '100%', backgroundColor: '#4ecca3', borderRadius: 6 },
  xpBarDetail: { fontSize: 12, color: '#666', marginTop: 4 },
  streakRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  streakCard: {
    flex: 1,
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  streakIcon: { fontSize: 32, marginBottom: 8 },
  streakNum: { fontSize: 36, fontWeight: 'bold', color: '#e0e0e0' },
  streakLabel: { fontSize: 13, color: '#888', marginTop: 4 },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statItem: {
    flex: 1,
    backgroundColor: '#16213e',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  statIcon: { fontSize: 24, marginBottom: 6 },
  statNum: { fontSize: 24, fontWeight: 'bold', color: '#e0e0e0' },
  statLabel: { fontSize: 11, color: '#888', marginTop: 2, textAlign: 'center' },
  aboutBox: {
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  aboutTitle: { fontSize: 18, fontWeight: 'bold', color: '#e94560', marginBottom: 8 },
  aboutText: { fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 20 },
});
