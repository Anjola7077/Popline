import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../../theme/ThemeProvider';
import type { ThemeColors } from '../../../../theme/themes';
import type { ElementEffects } from '../../../../types/project';

type ShadowValue = NonNullable<ElementEffects['shadow']>;
type Props = {
  value?: ShadowValue;
  onChange: (value: ShadowValue) => void;
};

const defaults: ShadowValue = {
  enabled: false,
  color: '#000000',
  opacity: 35,
  blur: 12,
  distance: 8,
  angle: 135,
};

const swatches = ['#000000', '#20242C', '#52606D', '#FFFFFF', '#C8F36B', '#FF6B6B'];

export function ShadowControls({ value, onChange }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const shadow = { ...defaults, ...value };

  const update = (patch: Partial<ShadowValue>) =>
    onChange({ ...shadow, ...patch });

  const controls = [
    { key: 'opacity' as const, label: 'OPACITY', min: 0, max: 100, step: 5, suffix: '%' },
    { key: 'blur' as const, label: 'BLUR', min: 0, max: 40, step: 1, suffix: ' px' },
    { key: 'distance' as const, label: 'DISTANCE', min: 0, max: 60, step: 1, suffix: ' px' },
    { key: 'angle' as const, label: 'ANGLE', min: 0, max: 360, step: 15, suffix: '°' },
  ];

  return (
    <View style={styles.panel}>
      <View style={styles.heading}>
        <View>
          <Text style={styles.title}>SHADOW</Text>
          <Text style={styles.subtitle}>Add depth to this element</Text>
        </View>
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: shadow.enabled }}
          onPress={() => update({ enabled: !shadow.enabled })}
          style={[styles.toggle, shadow.enabled && styles.toggleActive]}
        >
          <Text style={[styles.toggleText, shadow.enabled && styles.toggleTextActive]}>
            {shadow.enabled ? 'ON' : 'OFF'}
          </Text>
        </Pressable>
      </View>

      {shadow.enabled ? (
        <>
          <Text style={styles.label}>SHADOW COLOUR</Text>
          <View style={styles.swatches}>
            {swatches.map(color => (
              <Pressable
                key={color}
                accessibilityRole="button"
                accessibilityLabel={`Shadow colour ${color}`}
                onPress={() => update({ color })}
                style={[
                  styles.swatch,
                  { backgroundColor: color },
                  shadow.color === color && styles.swatchSelected,
                ]}
              />
            ))}
          </View>

          {controls.map(control => (
            <View key={control.key} style={styles.controlRow}>
              <Text style={styles.label}>{control.label}</Text>
              <View style={styles.adjuster}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => update({
                    [control.key]: Math.max(control.min, shadow[control.key] - control.step),
                  })}
                  style={styles.adjustButton}
                >
                  <Text style={styles.adjustText}>−</Text>
                </Pressable>
                <Text style={styles.value}>
                  {shadow[control.key]}{control.suffix}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => update({
                    [control.key]: Math.min(control.max, shadow[control.key] + control.step),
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
        <Text style={styles.hint}>
          Turn on to edit colour, opacity, blur, distance and angle.
        </Text>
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
  title: { color: theme.white, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  subtitle: { color: theme.muted, fontSize: 10, marginTop: 4 },
  toggle: {
    minWidth: 54,
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: theme.panel2,
  },
  toggleActive: { backgroundColor: theme.lime },
  toggleText: { color: theme.muted, fontSize: 10, fontWeight: '800' },
  toggleTextActive: { color: theme.accentText },
  label: { color: theme.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.7 },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10, marginBottom: 14 },
  swatch: { width: 25, height: 25, borderRadius: 13, borderWidth: 1, borderColor: theme.border },
  swatchSelected: { borderColor: theme.lime, borderWidth: 3 },
  controlRow: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  adjuster: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  adjustButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: theme.panel2,
  },
  adjustText: { color: theme.white, fontSize: 18, fontWeight: '600' },
  value: { minWidth: 52, textAlign: 'center', color: theme.white, fontSize: 11, fontWeight: '700' },
  hint: { color: theme.muted, fontSize: 11, lineHeight: 17 },
  });
}
