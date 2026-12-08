import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../theme/ThemeProvider';
import type { ThemeColors } from '../../../theme/themes';
import type { TextElement } from '../../../types/project';
import { FontPicker } from './FontPicker';

type Props = {
  value: TextElement;
  onChange: (patch: Partial<TextElement>) => void;
};

const weights = ['400', '500', '600', '700', '800', '900'] as const;
const transforms = [
  { value: 'none', label: 'Aa' },
  { value: 'uppercase', label: 'AA' },
  { value: 'lowercase', label: 'aa' },
  { value: 'capitalize', label: 'Ab' },
] as const;

export function TextTypographyControls({ value, onChange }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const spacing = value.letterSpacing ?? 0;
  const leading = value.lineHeight ?? 1.2;
  const weight = value.fontWeight ?? '700';
  const style = value.fontStyle ?? 'normal';
  const decoration = value.textDecoration ?? 'none';
  const transform = value.textTransform ?? 'none';

  const chip = (
    label: string,
    active: boolean,
    action: () => void,
    key: string,
  ) => (
    <Pressable
      key={key}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={action}
      style={[styles.chip, active && styles.activeChip]}
    >
      <Text style={[styles.chipText, active && styles.activeText]}>{label}</Text>
    </Pressable>
  );

  const adjuster = (
    label: string,
    display: string,
    decrease: () => void,
    increase: () => void,
  ) => (
    <View style={styles.adjustRow}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.adjuster}>
        <Pressable style={styles.adjustButton} onPress={decrease}>
          <Text style={styles.adjustText}>−</Text>
        </Pressable>
        <Text style={styles.value}>{display}</Text>
        <Pressable style={styles.adjustButton} onPress={increase}>
          <Text style={styles.adjustText}>+</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.panel}>
      <Text style={styles.title}>TYPOGRAPHY</Text>

      <FontPicker
        value={value.fontFamily}
        onSelect={(fontFamily) => onChange({ fontFamily })}
      />


      {adjuster(
        'LETTER SPACING',
        `${spacing.toFixed(1)} px`,
        () => onChange({ letterSpacing: Math.max(-5, spacing - 0.5) }),
        () => onChange({ letterSpacing: Math.min(30, spacing + 0.5) }),
      )}

      {adjuster(
        'LINE HEIGHT',
        `${leading.toFixed(2)}×`,
        () => onChange({ lineHeight: Math.max(0.8, leading - 0.05) }),
        () => onChange({ lineHeight: Math.min(2.5, leading + 0.05) }),
      )}

      <Text style={styles.label}>FONT WEIGHT</Text>
      <View style={styles.row}>
        {weights.map(item =>
          chip(item, weight === item, () => onChange({ fontWeight: item }), item)
        )}
      </View>

      <Text style={styles.label}>FONT STYLE</Text>
      <View style={styles.row}>
        {chip('NORMAL', style === 'normal', () => onChange({ fontStyle: 'normal' }), 'normal')}
        {chip('ITALIC', style === 'italic', () => onChange({ fontStyle: 'italic' }), 'italic')}
      </View>

      <Text style={styles.label}>DECORATION</Text>
      <View style={styles.row}>
        {chip('NONE', decoration === 'none', () => onChange({ textDecoration: 'none' }), 'none')}
        {chip('UNDERLINE', decoration === 'underline', () => onChange({ textDecoration: 'underline' }), 'underline')}
        {chip('STRIKE', decoration === 'line-through', () => onChange({ textDecoration: 'line-through' }), 'strike')}
      </View>

      <Text style={styles.label}>LETTER CASE</Text>
      <View style={styles.row}>
        {transforms.map(item =>
          chip(
            item.label,
            transform === item.value,
            () => onChange({ textTransform: item.value }),
            item.value,
          )
        )}
      </View>
    </View>
  );
}

function createStyles(theme: ThemeColors) {
  return StyleSheet.create({
  panel: {
    backgroundColor: theme.panel,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    marginBottom: 12,
    gap: 10,
  },
  title: {
    color: theme.white,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 2,
  },
  label: {
    color: theme.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    minHeight: 32,
    minWidth: 42,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
    backgroundColor: theme.panel2,
    borderWidth: 1,
    borderColor: theme.border,
  },
  activeChip: {
    backgroundColor: theme.lime,
    borderColor: theme.lime,
  },
  chipText: {
    color: theme.muted,
    fontSize: 9,
    fontWeight: '800',
  },
  activeText: {
    color: theme.bg,
  },
  adjustRow: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  adjuster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  adjustButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: theme.panel2,
  },
  adjustText: {
    color: theme.white,
    fontSize: 18,
    fontWeight: '600',
  },
  value: {
    minWidth: 58,
    color: theme.white,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  });
}
