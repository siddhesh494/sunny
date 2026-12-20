import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatTime } from '../dates';
import { recurrenceLabel } from '../taskLogic';
import { colors, getTimeBlock, radius } from '../theme';
import { TaskOccurrence } from '../types';

type TaskCardProps = {
  task: TaskOccurrence;
  onToggle: () => void;
  onPress: () => void;
};

export function TaskCard({ task, onToggle, onPress }: TaskCardProps) {
  const block = getTimeBlock(task.timeBlock);
  const repeat = recurrenceLabel(task);

  return (
    <View style={[styles.card, task.done && styles.cardDone]}>
      <Pressable onPress={onToggle} style={[styles.check, task.done && styles.checkDone]}>
        <Text style={styles.checkMark}>{task.done ? '✓' : ''}</Text>
      </Pressable>
      <Pressable onPress={onPress} style={styles.body}>
        <Text style={[styles.title, task.done && styles.titleDone]}>{task.title}</Text>
        {task.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {task.description}
          </Text>
        ) : null}
        <View style={styles.metaRow}>
          {task.time ? <Text style={styles.meta}>{formatTime(task.time)}</Text> : null}
          {block ? (
            <View style={[styles.pill, { backgroundColor: block.soft }]}>
              <Text style={[styles.pillText, { color: block.color }]}>
                {block.emoji} {block.label}
              </Text>
            </View>
          ) : null}
          {repeat ? (
            <View style={[styles.pill, { backgroundColor: colors.sunSoft }]}>
              <Text style={[styles.pillText, { color: colors.sun }]}>↻ {repeat}</Text>
            </View>
          ) : null}
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: 14,
    flexDirection: 'row',
    gap: 12,
    shadowColor: colors.shadow,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  cardDone: {
    opacity: 0.72,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  checkMark: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 14,
  },
  body: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: colors.muted,
  },
  description: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  meta: {
    color: colors.coral,
    fontWeight: '700',
    fontSize: 13,
    paddingVertical: 4,
  },
  pill: {
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
