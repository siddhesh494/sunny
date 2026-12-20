import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DatePickerModal } from '../components/DatePickerModal';
import { addDays, formatWeekRange, todayISO, weekdayIndex, weekdayShort, weekDates } from '../dates';
import { isCompleted, occursOn } from '../taskLogic';
import { useTasks } from '../TaskContext';
import { colors, getTimeBlock, radius } from '../theme';
import { TabId, Task } from '../types';

type WeekScreenProps = {
  onOpenDay: (date: string, tab?: TabId) => void;
};

export function WeekScreen({ onOpenDay }: WeekScreenProps) {
  const { tasks, completions, selectedDate, setSelectedDate } = useTasks();
  const [pickerOpen, setPickerOpen] = useState(false);
  const days = weekDates(selectedDate);
  const today = todayISO();

  const weekTasks = useMemo(() => {
    const seen = new Map<string, Task>();
    for (const day of days) {
      for (const task of tasks) {
        if (occursOn(task, day)) {
          seen.set(task.id, task);
        }
      }
    }
    return Array.from(seen.values()).sort((a, b) => a.title.localeCompare(b.title));
  }, [days, tasks]);

  return (
    <View style={styles.screen}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Weekly table</Text>
        <Text style={styles.title}>See the whole week</Text>
        <View style={styles.rangeRow}>
          <Pressable onPress={() => setSelectedDate(addDays(selectedDate, -7))} style={styles.navBtn}>
            <Text style={styles.navText}>‹</Text>
          </Pressable>
          <Pressable onPress={() => setPickerOpen(true)}>
            <Text style={styles.range}>{formatWeekRange(selectedDate)}  ▾</Text>
          </Pressable>
          <Pressable onPress={() => setSelectedDate(addDays(selectedDate, 7))} style={styles.navBtn}>
            <Text style={styles.navText}>›</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.table}>
            <View style={styles.headerRow}>
              <View style={styles.taskCol}>
                <Text style={styles.headerText}>Task</Text>
              </View>
              {days.map((day) => (
                <Pressable key={day} onPress={() => onOpenDay(day, 'today')} style={styles.dayCol}>
                  <Text style={[styles.headerText, day === today && styles.todayText]}>
                    {weekdayShort(weekdayIndex(day))}
                  </Text>
                  <Text style={[styles.headerDay, day === today && styles.todayText]}>
                    {Number(day.slice(-2))}
                  </Text>
                </Pressable>
              ))}
            </View>

            {weekTasks.length === 0 ? (
              <View style={styles.emptyRow}>
                <Text style={styles.emptyText}>No tasks this week yet. Add one and it will show up here.</Text>
              </View>
            ) : (
              weekTasks.map((task) => {
                const block = getTimeBlock(task.timeBlock);
                return (
                  <View key={task.id} style={styles.bodyRow}>
                    <View style={styles.taskCol}>
                      <Text style={styles.taskName} numberOfLines={2}>
                        {task.title}
                      </Text>
                      {block ? <Text style={styles.block}>{block.emoji}</Text> : null}
                    </View>
                    {days.map((day) => {
                      const active = occursOn(task, day);
                      const done = active && isCompleted(completions, task.id, day);
                      return (
                        <Pressable
                          key={`${task.id}-${day}`}
                          onPress={() => onOpenDay(day, 'today')}
                          style={styles.dayCol}
                        >
                          {!active ? (
                            <Text style={styles.dotMuted}>·</Text>
                          ) : (
                            <View style={[styles.mark, done ? styles.markDone : styles.markOpen]}>
                              <Text style={styles.markText}>{done ? '✓' : ''}</Text>
                            </View>
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                );
              })
            )}
          </View>
        </ScrollView>

        <Text style={styles.hint}>Tap a day to open that day’s list. Pick any date to jump to its week.</Text>
      </ScrollView>

      <DatePickerModal
        visible={pickerOpen}
        value={selectedDate}
        onClose={() => setPickerOpen(false)}
        onSelect={setSelectedDate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  hero: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 4,
  },
  kicker: {
    color: colors.mint,
    fontWeight: '800',
    fontSize: 14,
  },
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900',
  },
  rangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  navBtn: {
    width: 28,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 26,
    color: colors.ink,
  },
  range: {
    color: colors.muted,
    fontWeight: '700',
    fontSize: 15,
  },
  content: {
    padding: 12,
    paddingBottom: 40,
  },
  table: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    overflow: 'hidden',
    minWidth: 354,
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: colors.sunSoft,
    paddingVertical: 10,
  },
  bodyRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    minHeight: 54,
    alignItems: 'center',
  },
  taskCol: {
    width: 88,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
  dayCol: {
    width: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.ink,
  },
  headerDay: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '800',
    color: colors.ink,
  },
  todayText: {
    color: colors.coral,
  },
  taskName: {
    fontWeight: '800',
    color: colors.ink,
    fontSize: 13,
  },
  block: {
    marginTop: 2,
    fontSize: 12,
  },
  mark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markOpen: {
    borderWidth: 2,
    borderColor: colors.coral,
    backgroundColor: colors.coralSoft,
  },
  markDone: {
    backgroundColor: colors.success,
  },
  markText: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 12,
  },
  dotMuted: {
    color: colors.line,
    fontSize: 22,
  },
  emptyRow: {
    padding: 18,
  },
  emptyText: {
    color: colors.muted,
  },
  hint: {
    marginTop: 14,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
});
