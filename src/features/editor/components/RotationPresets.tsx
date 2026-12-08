import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../../../theme/ThemeProvider';

type Props = {
  value: number;
  onChange: (angle: number) => void;
};

const angles = [0, 45, 90, 135, 180, 225, 270, 315];

export function RotationPresets({ value, onChange }: Props) {
  const { theme } = useTheme();
  const normalized = ((Math.round(value) % 360) + 360) % 360;

  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{
        color: theme.muted,
        fontSize: 10,
        fontWeight: '700',
        marginBottom: 8,
      }}>
        QUICK ROTATION
      </Text>
      <View style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 7,
      }}>
        {angles.map((angle) => {
          const active = normalized === angle;
          return (
            <Pressable
              key={angle}
              onPress={() => onChange(angle)}
              style={{
                minWidth: 48,
                paddingHorizontal: 9,
                paddingVertical: 9,
                alignItems: 'center',
                borderRadius: 9,
                borderWidth: 1,
                borderColor: active ? theme.lime : theme.border,
                backgroundColor: active ? theme.panel2 : theme.panel,
              }}
            >
              <Text style={{
                color: active ? theme.lime : theme.muted,
                fontSize: 11,
                fontWeight: '700',
              }}>
                {angle}°
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
