import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { KEEP_DONE_DAYS } from '../taskLogic';
import { useTasks } from '../TaskContext';
import { colors, radius } from '../theme';

export function SettingsScreen() {
  const { tasks, completions, cleanupNow } = useTasks();
  const repeating = tasks.filter((task) => task.recurrence.type !== 'none').length;

  return (
    <View style={styles.screen}>
      <Text style={styles.kicker}>Just for you</Text>
      <Text style={styles.title}>Your sunny tracker</Text>
      <Text style={styles.lead}>
        Tasks are stored in MongoDB. The app keeps a small working copy in memory while you use it,
        then saves changes through the Sunny API.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>What’s stored right now</Text>
        <Text style={styles.stat}>
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
        </Text>
        <Text style={styles.stat}>
          {repeating} repeating
        </Text>
        <Text style={styles.stat}>
          {completions.length} completed {completions.length === 1 ? 'check-in' : 'check-ins'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>30-day cleanup</Text>
        <Text style={styles.copy}>
          Finished one-time tasks older than {KEEP_DONE_DAYS} days are removed automatically, along
          with old check-ins. Open tasks and repeating habits stay, so MongoDB does not keep a
          growing pile of finished history.
        </Text>
        <Pressable
          style={styles.button}
          onPress={async () => {
            try {
              const removed = await cleanupNow();
              Alert.alert(
                'All tidy',
                removed === 0
                  ? 'Nothing old enough to remove yet.'
                  : `Removed ${removed} old finished item${removed === 1 ? '' : 's'}.`,
              );
            } catch {
              Alert.alert('Could not clean up', 'Check that the MongoDB API is running.');
            }
          }}
        >
          <Text style={styles.buttonText}>Clean up now</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 12,
  },
  kicker: {
    color: colors.sun,
    fontWeight: '800',
    fontSize: 14,
  },
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900',
  },
  lead: {
    color: colors.muted,
    lineHeight: 21,
    marginBottom: 6,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: 16,
    gap: 8,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
  },
  stat: {
    color: colors.ink,
    fontWeight: '700',
  },
  copy: {
    color: colors.muted,
    lineHeight: 21,
  },
  button: {
    marginTop: 6,
    backgroundColor: colors.mint,
    borderRadius: radius.pill,
    alignItems: 'center',
    paddingVertical: 12,
  },
  buttonText: {
    color: colors.white,
    fontWeight: '800',
  },
});
