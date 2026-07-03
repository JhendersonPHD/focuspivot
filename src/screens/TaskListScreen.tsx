import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  FlatList,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useGameState } from '../GameContext';
import { RootStackParamList, Task } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'TaskList'>;

interface Props {
  navigation: NavigationProp;
}

export default function TaskListScreen({ navigation }: Props) {
  const { state, dispatch } = useGameState();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [title, setTitle] = useState('');
  const [pomodoroCount, setPomodoroCount] = useState('1');

  function openAddModal() {
    setEditingTask(null);
    setTitle('');
    setPomodoroCount('1');
    setModalVisible(true);
  }

  function openEditModal(task: Task) {
    setEditingTask(task);
    setTitle(task.title);
    setPomodoroCount(String(task.estimatedPomodoros));
    setModalVisible(true);
  }

  function handleSave() {
    const trimmed = title.trim();
    if (!trimmed) {
      Alert.alert('Title required', 'Please enter a task name.');
      return;
    }
    const count = Math.max(1, parseInt(pomodoroCount, 10) || 1);

    if (editingTask) {
      dispatch({
        type: 'UPDATE_TASK',
        payload: { id: editingTask.id, title: trimmed, estimatedPomodoros: count },
      });
    } else {
      dispatch({
        type: 'ADD_TASK',
        payload: { title: trimmed, estimatedPomodoros: count },
      });
    }
    setModalVisible(false);
  }

  function handleDelete(task: Task) {
    Alert.alert(
      'Delete task',
      `"${task.title}" will be removed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => dispatch({ type: 'DELETE_TASK', payload: { id: task.id } }),
        },
      ],
    );
  }

  function renderTask({ item }: { item: Task }) {
    const progress = item.estimatedPomodoros > 0
      ? item.completedPomodoros / item.estimatedPomodoros
      : 0;

    return (
      <TouchableOpacity
        style={styles.taskRow}
        onPress={() => navigation.navigate('FocusTimer', { taskId: item.id })}
        onLongPress={() => openEditModal(item)}
      >
        <View style={styles.taskInfo}>
          <Text style={[styles.taskTitle, item.isComplete && styles.taskTitleDone]}>
            {item.isComplete ? '✓ ' : ''}{item.title}
          </Text>
          <Text style={styles.taskMeta}>
            {item.completedPomodoros} / {item.estimatedPomodoros} sessions
          </Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${Math.min(progress * 100, 100)}%` }]} />
          </View>
        </View>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item)}>
          <Text style={styles.deleteIcon}>✕</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Tasks</Text>
        <TouchableOpacity
          style={styles.statsBtn}
          onPress={() => navigation.navigate('Stats')}
        >
          <Text style={styles.statsBtnText}>📊 Stats</Text>
        </TouchableOpacity>
      </View>

      {state.tasks.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🎯</Text>
          <Text style={styles.emptyText}>No tasks yet</Text>
          <Text style={styles.emptyHint}>Add your first task to start focusing</Text>
        </View>
      ) : (
        <FlatList
          data={state.tasks}
          keyExtractor={(item) => item.id}
          renderItem={renderTask}
          contentContainerStyle={styles.list}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={openAddModal}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingTask ? 'Edit Task' : 'New Task'}</Text>

            <Text style={styles.label}>Task name</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Write essay"
              placeholderTextColor="#666"
              autoFocus
            />

            <Text style={styles.label}>Estimated sessions</Text>
            <View style={styles.stepperRow}>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() =>
                  setPomodoroCount(String(Math.max(1, (parseInt(pomodoroCount, 10) || 1) - 1)))
                }
              >
                <Text style={styles.stepperText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.stepperValue}>{pomodoroCount}</Text>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() =>
                  setPomodoroCount(String((parseInt(pomodoroCount, 10) || 1) + 1))
                }
              >
                <Text style={styles.stepperText}>+</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 12,
  },
  title: { fontSize: 32, fontWeight: 'bold', color: '#e0e0e0' },
  statsBtn: {
    backgroundColor: '#16213e',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statsBtnText: { color: '#e94560', fontSize: 14, fontWeight: '600' },
  list: { paddingHorizontal: 20, paddingBottom: 100 },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16213e',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
  },
  taskInfo: { flex: 1 },
  taskTitle: { fontSize: 17, fontWeight: '600', color: '#e0e0e0', marginBottom: 4 },
  taskTitleDone: { color: '#4ecca3', textDecorationLine: 'line-through' },
  taskMeta: { fontSize: 13, color: '#888', marginBottom: 8 },
  progressBar: {
    height: 6,
    backgroundColor: '#0f3460',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#e94560', borderRadius: 3 },
  deleteBtn: { padding: 8, marginLeft: 8 },
  deleteIcon: { color: '#e94560', fontSize: 16, fontWeight: 'bold' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyText: { fontSize: 20, color: '#e0e0e0', fontWeight: '600', marginBottom: 6 },
  emptyHint: { fontSize: 14, color: '#888' },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e94560',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#e94560',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: { fontSize: 32, color: '#fff', fontWeight: '300', marginTop: -2 },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#16213e',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#e0e0e0', marginBottom: 20 },
  label: { fontSize: 13, color: '#888', marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: '#1a1a2e',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#e0e0e0',
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  stepperBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0f3460',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperText: { fontSize: 24, color: '#e0e0e0' },
  stepperValue: { fontSize: 24, fontWeight: 'bold', color: '#e0e0e0', minWidth: 30, textAlign: 'center' },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 24 },
  modalBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  cancelBtn: { backgroundColor: '#1a1a2e', borderWidth: 1, borderColor: '#333' },
  cancelBtnText: { color: '#888', fontSize: 16, fontWeight: '600' },
  saveBtn: { backgroundColor: '#e94560' },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
