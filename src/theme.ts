export const colors = {
  background: '#FFF6EE',
  backgroundDeep: '#FFE8D6',
  card: '#FFFFFF',
  ink: '#2C2430',
  muted: '#8A7A72',
  line: '#F0DDD0',
  coral: '#FF6B6B',
  coralSoft: '#FFE3E0',
  sun: '#FFB347',
  sunSoft: '#FFF1D6',
  mint: '#2EC4B6',
  mintSoft: '#D8F6F2',
  lilac: '#9B8CFF',
  lilacSoft: '#ECE8FF',
  sky: '#4D9DE0',
  skySoft: '#DCEEFF',
  success: '#2FBF71',
  successSoft: '#DDF8EA',
  white: '#FFFFFF',
  shadow: '#E8C8B4',
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
};

export const radius = {
  sm: 12,
  md: 18,
  lg: 24,
  pill: 999,
};

export const TIME_BLOCKS = [
  { id: 'morning', label: 'Morning', emoji: '🌅', color: colors.sun, soft: colors.sunSoft },
  { id: 'afternoon', label: 'Afternoon', emoji: '☀️', color: colors.coral, soft: colors.coralSoft },
  { id: 'evening', label: 'Evening', emoji: '🌙', color: colors.lilac, soft: colors.lilacSoft },
  { id: 'gym', label: 'Gym', emoji: '💪', color: colors.mint, soft: colors.mintSoft },
  { id: 'work', label: 'Work', emoji: '💼', color: colors.sky, soft: colors.skySoft },
  { id: 'study', label: 'Study', emoji: '📚', color: colors.lilac, soft: colors.lilacSoft },
  { id: 'personal', label: 'Personal', emoji: '💛', color: colors.coral, soft: colors.coralSoft },
] as const;

export type TimeBlockId = (typeof TIME_BLOCKS)[number]['id'];

export function getTimeBlock(id: TimeBlockId | null) {
  return TIME_BLOCKS.find((block) => block.id === id) ?? null;
}
