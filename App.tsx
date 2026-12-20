import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { TabBar } from './src/components/TabBar';
import { AddTaskScreen } from './src/screens/AddTaskScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { TodayScreen } from './src/screens/TodayScreen';
import { WeekScreen } from './src/screens/WeekScreen';
import { TaskProvider, useTasks } from './src/TaskContext';
import { colors } from './src/theme';
import { TabId, Task, TaskOccurrence } from './src/types';

function SunnyApp() {
  const { ready, error, reload, setSelectedDate } = useTasks();
  const [tab, setTab] = useState<TabId>('today');
  const [composerOpen, setComposerOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.coral} size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.loading}>
        <Text style={styles.errorTitle}>MongoDB is not connected</Text>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable onPress={reload} style={styles.retryBtn}>
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />
      <View style={styles.body}>
        {tab === 'today' ? (
          <TodayScreen
            onAdd={() => {
              setEditing(null);
              setComposerOpen(true);
            }}
            onEdit={(task: TaskOccurrence) => {
              setEditing(task);
              setComposerOpen(true);
            }}
          />
        ) : null}
        {tab === 'week' ? (
          <WeekScreen
            onOpenDay={(date) => {
              setSelectedDate(date);
              setTab('today');
            }}
          />
        ) : null}
        {tab === 'settings' ? <SettingsScreen /> : null}
      </View>
      <SafeAreaView edges={['bottom']} style={styles.tabWrap}>
        <TabBar active={tab} onChange={setTab} />
      </SafeAreaView>
      <AddTaskScreen
        visible={composerOpen}
        editing={editing}
        onClose={() => {
          setComposerOpen(false);
          setEditing(null);
        }}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <TaskProvider>
        <SunnyApp />
      </TaskProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
  },
  tabWrap: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: colors.background,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: 28,
    gap: 10,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'center',
  },
  errorText: {
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 21,
  },
  retryBtn: {
    marginTop: 8,
    backgroundColor: colors.coral,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  retryText: {
    color: colors.white,
    fontWeight: '800',
  },
});
