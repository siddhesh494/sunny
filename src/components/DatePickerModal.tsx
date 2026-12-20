import React, { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatMonthYear, monthGrid, shiftMonth, todayISO, weekdayShort } from '../dates';
import { colors, radius } from '../theme';

type DatePickerModalProps = {
  visible: boolean;
  value: string;
  onClose: () => void;
  onSelect: (date: string) => void;
};

export function DatePickerModal({ visible, value, onClose, onSelect }: DatePickerModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => undefined}>
          {visible ? <CalendarBody key={value} value={value} onSelect={onSelect} onClose={onClose} /> : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function CalendarBody({
  value,
  onSelect,
  onClose,
}: {
  value: string;
  onSelect: (date: string) => void;
  onClose: () => void;
}) {
  const [cursor, setCursor] = useState(value);
  const cells = useMemo(() => monthGrid(cursor), [cursor]);
  const today = todayISO();

  return (
    <>
      <View style={styles.header}>
        <Pressable onPress={() => setCursor(shiftMonth(cursor, -1))} style={styles.nav}>
          <Text style={styles.navText}>‹</Text>
        </Pressable>
        <Text style={styles.month}>{formatMonthYear(cursor)}</Text>
        <Pressable onPress={() => setCursor(shiftMonth(cursor, 1))} style={styles.nav}>
          <Text style={styles.navText}>›</Text>
        </Pressable>
      </View>
      <View style={styles.weekRow}>
        {[1, 2, 3, 4, 5, 6, 0].map((day) => (
          <Text key={day} style={styles.weekLabel}>
            {weekdayShort(day)}
          </Text>
        ))}
      </View>
      <View style={styles.grid}>
        {cells.map((date, index) => {
          if (!date) {
            return <View key={`empty-${index}`} style={styles.cell} />;
          }
          const selected = date === value;
          const isToday = date === today;
          return (
            <Pressable
              key={date}
              onPress={() => {
                onSelect(date);
                onClose();
              }}
              style={[styles.cell, selected && styles.cellSelected, isToday && !selected && styles.cellToday]}
            >
              <Text style={[styles.cellText, selected && styles.cellTextSelected]}>
                {Number(date.slice(-2))}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(44, 36, 48, 0.35)',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  nav: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.sunSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 24,
    color: colors.ink,
    marginTop: -2,
  },
  month: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.ink,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekLabel: {
    flex: 1,
    textAlign: 'center',
    color: colors.muted,
    fontWeight: '700',
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  cellSelected: {
    backgroundColor: colors.coral,
  },
  cellToday: {
    backgroundColor: colors.sunSoft,
  },
  cellText: {
    fontWeight: '700',
    color: colors.ink,
  },
  cellTextSelected: {
    color: colors.white,
  },
});
