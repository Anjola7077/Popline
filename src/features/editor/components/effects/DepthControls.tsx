import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../../theme/ThemeProvider';
import type { ThemeColors } from '../../../../theme/themes';
import type { ElementEffects } from '../../../../types/project';
import { ColorPicker } from '../ColorPicker';

type DepthValue = NonNullable<ElementEffects['depth']>;

type Props = {
  value?: DepthValue;
  onChange: (value: DepthValue) => void;
  onEyedropper?: (onPick: (color: string) => void) => void;
};

const defaults: DepthValue = {
  enabled: false,
  color: '#20242C',
  distance: 16,
  angle: 45,
  opacity: 65,
  steps: 8,
};

const swatches = [
  '#000000',
  '#20242C',
  '#52606D',
  '#FFFFFF',
  '#C8F36B',
  '#FF6B6B',
];

export function DepthControls({ value, onChange, onEyedropper }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const depth = { ...defaults, ...value };

  const update = (patch: Partial<DepthValue>) =>
    onChange({ ...depth, ...patch });

  const controls = [
    {
      key: 'opacity' as const,
      label: 'OPACITY',
      min: 0,
      max: 100,
      step: 5,
      suffix: '%',
    },
    {
      key: 'distance' as const,
      label: 'DISTANCE',
      min: 1,
      max: 80,
      step: 1,
      suffix: ' px',
    },
    {
      key: 'angle' as const,
      label: 'ANGLE',
      min: 0,
      max: 360,
      step: 15,
      suffix: '°',
    },
    {
      key: 'steps' as const,
      label: 'DEPTH LAYERS',
      min: 1,
      max: 20,
      step: 1,
      suffix: '',
    },
  ];

  return (
    <View style={styles.panel}>
      <View style={styles.heading}>
        <View>
          <Text style={styles.title}>DEPTH</Text>
          <Text style={styles.subtitle}>
            Extrude this element into layered depth
          </Text>
        </View>

        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: depth.enabled }}
          onPress={() => update({ enabled: !depth.enabled })}
          style={[styles.toggle, depth.enabled && styles.toggleActive]}
        >
          <Text
            style={[
              styles.toggleText,
              depth.enabled && styles.toggleTextActive,
            ]}
          >
            {depth.enabled ? 'ON' : 'OFF'}
          </Text>
        </Pressable>
      </View>

      {depth.enabled ? (
        <>
          <Text style={styles.label}>DEPTH COLOUR</Text>
          <View style={styles.swatches}>
            {swatches.map(color => (
              <Pressable
                key={color}
                accessibilityRole="button"
                accessibilityLabel={`Depth colour ${color}`}
                onPress={() => update({ color })}
                style={[
                  styles.swatch,
                  { backgroundColor: color },
                  depth.color === color && styles.swatchSelected,
                ]}
              />
            ))}
          </View>

          <ColorPicker
            label="CUSTOM DEPTH COLOUR"
            color={depth.color}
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
                        depth[control.key] - control.step,
                      ),
                    })
                  }
                  style={styles.adjustButton}
                >
                  <Text style={styles.adjustText}>−</Text>
                </Pressable>

                <Text style={styles.value}>
                  {depth[control.key]}{control.suffix}
                </Text>

                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    update({
                      [control.key]: Math.min(
                        control.max,
                        depth[control.key] + control.step,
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
          Turn on to control the extrusion colour, direction, distance,
          opacity and layer count.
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
