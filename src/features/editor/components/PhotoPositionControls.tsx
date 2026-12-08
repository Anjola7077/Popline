import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ShapeFill } from '../../../types/project';

type Props = {
  fill: ShapeFill;
  onChange: (updates: Partial<Pick<ShapeFill, 'scale' | 'offsetX' | 'offsetY'>>) => void;
};

export function PhotoPositionControls({ fill, onChange }: Props) {
  const [largeStep, setLargeStep] = useState(false);

  const scale = fill.scale ?? 1;
  const offsetX = fill.offsetX ?? 0;
  const offsetY = fill.offsetY ?? 0;
  const movement = largeStep ? 20 : 5;

  const zoom = (amount: number) => {
    onChange({
      scale: Math.max(1, Math.min(3, Math.round((scale + amount) * 100) / 100)),
    });
  };

  const move = (x: number, y: number) => {
    onChange({
      offsetX: Math.max(-140, Math.min(140, offsetX + x * movement)),
      offsetY: Math.max(-100, Math.min(100, offsetY + y * movement)),
    });
  };

  const buttonStyle = {
    width: 46,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#1B1E24',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  };

  const iconButton = (
    name: keyof typeof Ionicons.glyphMap,
    onPress: () => void,
    disabled = false,
  ) => (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[buttonStyle, { opacity: disabled ? 0.35 : 1 }]}
    >
      <Ionicons name={name} size={19} color="#C8F36B" />
    </Pressable>
  );

  return (
    <View style={{ marginTop: 16, marginBottom: 14, gap: 13 }}>
      <Text style={{ color: '#C8F36B', fontSize: 11, fontWeight: '800', letterSpacing: 1 }}>
        PHOTO POSITIONING
      </Text>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ color: '#A4A8B0', fontSize: 11, fontWeight: '700' }}>ZOOM</Text>
        <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '800' }}>
          {(scale * 100).toFixed(0)}%
        </Text>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {iconButton('remove', () => zoom(-0.1), scale <= 1)}
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ color: '#8D929D', fontSize: 10 }}>100% to 300%</Text>
        </View>
        {iconButton('add', () => zoom(0.1), scale >= 3)}
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ color: '#A4A8B0', fontSize: 11, fontWeight: '700' }}>MOVE PHOTO</Text>
        <Pressable
          onPress={() => setLargeStep(!largeStep)}
          style={{
            paddingHorizontal: 11,
            paddingVertical: 7,
            borderRadius: 9,
            backgroundColor: largeStep ? '#C8F36B' : '#1B1E24',
          }}
        >
          <Text style={{
            color: largeStep ? '#090A0C' : '#C8F36B',
            fontSize: 10,
            fontWeight: '800',
          }}>
            {largeStep ? 'LARGE STEP · 20' : 'FINE STEP · 5'}
          </Text>
        </Pressable>
      </View>

      <View style={{ alignItems: 'center', gap: 6 }}>
        {iconButton('chevron-up', () => move(0, -1), offsetY <= -100)}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {iconButton('chevron-back', () => move(-1, 0), offsetX <= -140)}
          <Pressable
            onPress={() => onChange({ scale: 1, offsetX: 0, offsetY: 0 })}
            style={[buttonStyle, { width: 58, backgroundColor: '#C8F36B' }]}
          >
            <Ionicons name="scan-outline" size={19} color="#090A0C" />
          </Pressable>
          {iconButton('chevron-forward', () => move(1, 0), offsetX >= 140)}
        </View>
        {iconButton('chevron-down', () => move(0, 1), offsetY >= 100)}
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: '#777D88', fontSize: 10 }}>X: {Math.round(offsetX)} px</Text>
        <Text style={{ color: '#777D88', fontSize: 10 }}>Y: {Math.round(offsetY)} px</Text>
        <Text style={{ color: '#777D88', fontSize: 10 }}>Center resets framing</Text>
      </View>
    </View>
  );
}
