import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDayLabel, todayISO, weekDates } from '../dates';
import { colors, radius } from '../theme';

type WeekStripProps = {
  selectedDate: string;
  onSelect: (date: string) => void;
};

export function WeekStrip({ selectedDate, onSelect }: WeekStripProps) {
  const days = weekDates(selectedDate);
  const today = todayISO();

  return (
    <View style={styles.row}>
      {days.map((date) => {
        const selected = date === selectedDate;
        const isToday = date === today;
        const [, , day] = date.split('-');
        const weekday = formatDayLabel(date).split(' ')[0];
        return (
          <Pressable
            key={date}
            onPress={() => onSelect(date)}
            style={[styles.day, selected && styles.daySelected, isToday && !selected && styles.dayToday]}
          >
            <Text style={[styles.weekday, selected && styles.selectedText]}>{weekday}</Text>
            <Text style={[styles.date, selected && styles.selectedText]}>{Number(day)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  day: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.sm,
    paddingVertical: 8,
    alignItems: 'center',
  },
  daySelected: {
    backgroundColor: colors.coral,
  },
  dayToday: {
    borderWidth: 1.5,
    borderColor: colors.sun,
  },
  weekday: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted,
  },
  date: {
    marginTop: 2,
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink,
  },
  selectedText: {
    color: colors.white,
  },
});
