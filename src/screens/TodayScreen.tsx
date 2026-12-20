import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DatePickerModal } from '../components/DatePickerModal';
import { TaskCard } from '../components/TaskCard';
import { WeekStrip } from '../components/WeekStrip';
import { addDays, formatLongDate, greetingForNow, todayISO } from '../dates';
import { occurrencesForDate } from '../taskLogic';
import { useTasks } from '../TaskContext';
import { colors, radius } from '../theme';
import { TaskOccurrence } from '../types';

type TodayScreenProps = {
  onAdd: () => void;
  onEdit: (task: TaskOccurrence) => void;
};

export function TodayScreen({ onAdd, onEdit }: TodayScreenProps) {
  const { tasks, completions, selectedDate, setSelectedDate, toggleOccurrence } = useTasks();
  const [pickerOpen, setPickerOpen] = useState(false);
  const items = useMemo(
    () => occurrencesForDate(tasks, completions, selectedDate),
    [tasks, completions, selectedDate],
  );
  const doneCount = items.filter((item) => item.done).length;
  const isToday = selectedDate === todayISO();

  return (
    <View style={styles.screen}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>{isToday ? greetingForNow() : 'Your plan'}</Text>
        <Text style={styles.title}>{isToday ? 'Let’s make today bright' : 'Here’s that day'}</Text>
        <View style={styles.dateRow}>
          <Pressable onPress={() => setPickerOpen(true)} style={styles.datePress}>
            <Text style={styles.date}>{formatLongDate(selectedDate)}  ▾</Text>
          </Pressable>
          <Pressable
            onPress={() => setSelectedDate(todayISO())}
            style={[styles.todayBtn, isToday && styles.todayBtnActive]}
          >
            <Text style={[styles.todayBtnText, isToday && styles.todayBtnTextActive]}>Today</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.weekNav}>
        <Pressable onPress={() => setSelectedDate(addDays(selectedDate, -7))} style={styles.navBtn}>
          <Text style={styles.navText}>‹</Text>
        </Pressable>
        <View style={styles.strip}>
          <WeekStrip selectedDate={selectedDate} onSelect={setSelectedDate} />
        </View>
        <Pressable onPress={() => setSelectedDate(addDays(selectedDate, 7))} style={styles.navBtn}>
          <Text style={styles.navText}>›</Text>
        </Pressable>
      </View>

      <View style={styles.progressCard}>
        <Text style={styles.progressTitle}>
          {items.length === 0 ? 'A fresh page' : `${doneCount} of ${items.length} little wins`}
        </Text>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${items.length === 0 ? 0 : (doneCount / items.length) * 100}%` },
            ]}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {items.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🌼</Text>
            <Text style={styles.emptyTitle}>Nothing planned yet</Text>
            <Text style={styles.emptyText}>Add a task, a gym block, or a repeating habit.</Text>
          </View>
        ) : (
          items.map((task) => (
            <TaskCard
              key={`${task.id}-${task.occurrenceDate}`}
              task={task}
              onToggle={() => toggleOccurrence(task.id, task.occurrenceDate)}
              onPress={() => onEdit(task)}
            />
          ))
        )}
      </ScrollView>

      <Pressable onPress={onAdd} style={styles.fab}>
        <Text style={styles.fabText}>＋</Text>
      </Pressable>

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
    color: colors.coral,
    fontWeight: '800',
    fontSize: 14,
  },
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900',
  },
  dateRow: {
    marginTop: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  datePress: {
    flex: 1,
  },
  date: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: '700',
  },
  todayBtn: {
    backgroundColor: colors.coral,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  todayBtnActive: {
    backgroundColor: colors.coralSoft,
  },
  todayBtnText: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 13,
  },
  todayBtnTextActive: {
    color: colors.coral,
  },
  weekNav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginTop: 16,
    gap: 6,
  },
  navBtn: {
    width: 28,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 26,
    color: colors.ink,
  },
  strip: {
    flex: 1,
  },
  progressCard: {
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: 14,
  },
  progressTitle: {
    fontWeight: '800',
    color: colors.ink,
    marginBottom: 8,
  },
  progressTrack: {
    height: 10,
    borderRadius: 8,
    backgroundColor: colors.sunSoft,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.mint,
  },
  list: {
    padding: 20,
    paddingBottom: 110,
    gap: 12,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 36,
    gap: 6,
  },
  emptyEmoji: {
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.ink,
  },
  emptyText: {
    color: colors.muted,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 22,
    bottom: 18,
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.coral,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  fabText: {
    color: colors.white,
    fontSize: 34,
    marginTop: -2,
  },
});
