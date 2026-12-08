import React, { useMemo } from 'react';
import { useTheme } from '../../../../theme/ThemeProvider';
import type { ThemeColors } from '../../../../theme/themes';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ElementEffects } from '../../../../types/project';

type ReflectionValue = NonNullable<ElementEffects['reflection']>;

type Props = {
  value?: ReflectionValue;
  onChange: (value: ReflectionValue) => void;
  textOnly?: boolean;
};

const defaults: ReflectionValue = {
  enabled: false,
  opacity: 45,
  distance: 8,
  fade: 70,
  position: 'below',
};

export function ReflectionControls({ value, onChange, textOnly = false }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const reflection = { ...defaults, ...value };

  const update = (patch: Partial<ReflectionValue>) =>
    onChange({ ...reflection, ...patch });

  const controls = [
    { key: 'opacity' as const, label: 'OPACITY', min: 0, max: 100, step: 5, suffix: '%' },
    { key: 'distance' as const, label: 'DISTANCE', min: 0, max: 100, step: 1, suffix: ' px' },
    { key: 'fade' as const, label: 'FADE', min: 0, max: 100, step: 5, suffix: '%' },
  ];

  return (
    <View style={styles.panel}>
      <View style={styles.heading}>
        <View>
          <Text style={styles.title}>REFLECTION</Text>
          <Text style={styles.subtitle}>Mirror the artwork and choose its placement</Text>
        </View>

        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: reflection.enabled }}
          onPress={() => update({ enabled: !reflection.enabled })}
          style={[styles.toggle, reflection.enabled && styles.toggleActive]}
        >
          <Text style={[styles.toggleText, reflection.enabled && styles.toggleTextActive]}>
            {reflection.enabled ? 'ON' : 'OFF'}
          </Text>
        </Pressable>
      </View>

      {reflection.enabled ? (
        <>
          <Text style={styles.label}>PLACEMENT</Text>
          <View style={styles.positionRow}>
            {([
              { key: 'below', label: 'BELOW' },
              { key: 'above', label: 'ABOVE' },
              ...(!textOnly
                ? [
                    { key: 'left' as const, label: 'LEFT' },
                    { key: 'right' as const, label: 'RIGHT' },
                  ]
                : []),
            ] as const).map(option => (
              <Pressable
                key={option.key}
                accessibilityRole="button"
                accessibilityState={{ selected: (reflection.position ?? 'below') === option.key }}
                onPress={() => update({ position: option.key })}
                style={[
                  styles.positionButton,
                  (reflection.position ?? 'below') === option.key && styles.positionButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.positionText,
                    (reflection.position ?? 'below') === option.key && styles.positionTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
          {controls.map(control => (
          <View key={control.key} style={styles.controlRow}>
            <Text style={styles.label}>{control.label}</Text>
            <View style={styles.adjuster}>
              <Pressable
                accessibilityRole="button"
                onPress={() => update({
                  [control.key]: Math.max(control.min, reflection[control.key] - control.step),
                })}
                style={styles.adjustButton}
              >
                <Text style={styles.adjustText}>−</Text>
              </Pressable>

              <Text style={styles.value}>
                {reflection[control.key]}{control.suffix}
              </Text>

              <Pressable
                accessibilityRole="button"
                onPress={() => update({
                  [control.key]: Math.min(control.max, reflection[control.key] + control.step),
                })}
                style={styles.adjustButton}
              >
                <Text style={styles.adjustText}>+</Text>
              </Pressable>
            </View>
          </View>
          ))}
        </>
      ) : (
        <Text style={styles.hint}>Turn on to adjust reflection opacity, distance and fade.</Text>
      )}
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
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    color: theme.white,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  subtitle: {
    color: theme.muted,
    fontSize: 10,
    marginTop: 4,
  },
  toggle: {
    minWidth: 54,
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: theme.panel2,
  },
  toggleActive: {
    backgroundColor: theme.lime,
  },
  toggleText: {
    color: theme.muted,
    fontSize: 10,
    fontWeight: '800',
  },
  toggleTextActive: {
    color: theme.accentText,
  },
  label: {
    color: theme.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  positionRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 9,
    marginBottom: 12,
  },
  positionButton: {
    flex: 1,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
    backgroundColor: theme.panel2,
    borderWidth: 1,
    borderColor: theme.border,
  },
  positionButtonActive: {
    backgroundColor: theme.lime,
    borderColor: theme.lime,
  },
  positionText: {
    color: theme.muted,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  positionTextActive: {
    color: theme.accentText,
  },
  controlRow: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  adjuster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
    minWidth: 52,
    color: theme.white,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  hint: {
    color: theme.muted,
    fontSize: 10,
    lineHeight: 16,
  },
  });
}
