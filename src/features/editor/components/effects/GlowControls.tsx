import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../../theme/ThemeProvider';
import type { ThemeColors } from '../../../../theme/themes';
import type { ElementEffects } from '../../../../types/project';
import { ColorPicker } from '../ColorPicker';

type GlowValue = NonNullable<ElementEffects['glow']>;

type Props = {
  value?: GlowValue;
  onChange: (value: GlowValue) => void;
  onEyedropper?: (onPick: (color: string) => void) => void;
};

const defaults: GlowValue = {
  enabled: false,
  color: '#C8F36B',
  intensity: 70,
  spread: 16,
  opacity: 75,
};

const swatches = [
  '#C8F36B',
  '#FFFFFF',
  '#66C7FF',
  '#A78BFA',
  '#FF6B6B',
  '#FFB86B',
];

export function GlowControls({ value, onChange, onEyedropper }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const glow = { ...defaults, ...value };

  const update = (patch: Partial<GlowValue>) =>
    onChange({ ...glow, ...patch });

  const controls = [
    {
      key: 'intensity' as const,
      label: 'INTENSITY',
      min: 0,
      max: 100,
      step: 5,
      suffix: '%',
    },
    {
      key: 'spread' as const,
      label: 'SPREAD',
      min: 1,
      max: 60,
      step: 1,
      suffix: ' px',
    },
    {
      key: 'opacity' as const,
      label: 'OPACITY',
      min: 0,
      max: 100,
      step: 5,
      suffix: '%',
    },
  ];

  return (
    <View style={styles.panel}>
      <View style={styles.heading}>
        <View>
          <Text style={styles.title}>GLOW</Text>
          <Text style={styles.subtitle}>
            Surround this element with a soft halo
          </Text>
        </View>

        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: glow.enabled }}
          onPress={() => update({ enabled: !glow.enabled })}
          style={[styles.toggle, glow.enabled && styles.toggleActive]}
        >
          <Text
            style={[
              styles.toggleText,
              glow.enabled && styles.toggleTextActive,
            ]}
          >
            {glow.enabled ? 'ON' : 'OFF'}
          </Text>
        </Pressable>
      </View>

      {glow.enabled ? (
        <>
          <Text style={styles.label}>GLOW COLOUR</Text>
          <View style={styles.swatches}>
            {swatches.map(color => (
              <Pressable
                key={color}
                accessibilityRole="button"
                accessibilityLabel={`Glow colour ${color}`}
                onPress={() => update({ color })}
                style={[
                  styles.swatch,
                  { backgroundColor: color },
                  glow.color === color && styles.swatchSelected,
                ]}
              />
            ))}
          </View>

          <ColorPicker
            label="CUSTOM GLOW COLOUR"
            color={glow.color}
            onChange={color => update({ color })}
            onEyedropper={onEyedropper}
          />

          {controls.map(control => (
            <View key={control.key} style={styles.controlRow}>
              <Text style={styles.label}>{control.label}</Text>

              <View style={styles.adjuster}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    update({
                      [control.key]: Math.max(
                        control.min,
                        glow[control.key] - control.step,
                      ),
                    })
                  }
                  style={styles.adjustButton}
                >
                  <Text style={styles.adjustText}>−</Text>
                </Pressable>

                <Text style={styles.value}>
                  {glow[control.key]}{control.suffix}
                </Text>

                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    update({
                      [control.key]: Math.min(
                        control.max,
                        glow[control.key] + control.step,
                      ),
                    })
                  }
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
          Turn on to edit glow colour, intensity, spread and opacity.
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
  swatches: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
    marginBottom: 14,
  },
  swatch: {
    width: 25,
    height: 25,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: theme.border,
  },
  swatchSelected: {
    borderColor: theme.lime,
    borderWidth: 3,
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
    textAlign: 'center',
    color: theme.white,
    fontSize: 11,
    fontWeight: '700',
  },
  hint: {
    color: theme.muted,
    fontSize: 11,
    lineHeight: 17,
  },
  });
}
