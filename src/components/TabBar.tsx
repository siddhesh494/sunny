import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../theme';
import { TabId } from '../types';

const TABS: { id: TabId; label: string; emoji: string }[] = [
  { id: 'today', label: 'Today', emoji: '🌞' },
  { id: 'week', label: 'Week', emoji: '📅' },
  { id: 'settings', label: 'You', emoji: '💛' },
];

type TabBarProps = {
  active: TabId;
  onChange: (tab: TabId) => void;
};

export function TabBar({ active, onChange }: TabBarProps) {
  return (
    <View style={styles.bar}>
      {TABS.map((tab) => {
        const selected = tab.id === active;
        return (
          <Pressable
            key={tab.id}
            onPress={() => onChange(tab.id)}
            style={[styles.tab, selected && styles.tabSelected]}
          >
            <Text style={styles.emoji}>{tab.emoji}</Text>
            <Text style={[styles.label, selected && styles.labelSelected]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 6,
    gap: 6,
    shadowColor: colors.shadow,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  tabSelected: {
    backgroundColor: colors.coralSoft,
  },
  emoji: {
    fontSize: 16,
  },
  label: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '700',
    color: colors.muted,
  },
  labelSelected: {
    color: colors.coral,
  },
});
