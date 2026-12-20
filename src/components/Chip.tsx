import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius } from '../theme';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  color?: string;
  soft?: string;
};

export function Chip({
  label,
  selected = false,
  onPress,
  color = colors.coral,
  soft = colors.coralSoft,
}: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        { backgroundColor: selected ? color : soft, borderColor: selected ? color : 'transparent' },
      ]}
    >
      <Text style={[styles.label, { color: selected ? colors.white : colors.ink }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
});
