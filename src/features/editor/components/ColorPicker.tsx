import React, { useEffect, useId, useRef, useState } from 'react';
import { PanResponder, Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../../../theme/ThemeProvider';

type HSV = { h: number; s: number; v: number };

const hexToHSV = (hex: string): HSV => {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return { h: 0, s: 0, v: 1 };
  }

  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === r) h = 60 * (((g - b) / delta) % 6);
    else if (max === g) h = 60 * ((b - r) / delta + 2);
    else h = 60 * ((r - g) / delta + 4);
  }

  if (h < 0) h += 360;

  return {
    h,
    s: max === 0 ? 0 : delta / max,
    v: max,
  };
};

const hsvToHex = ({ h, s, v }: HSV): string => {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;

  let rgb: number[];
  if (h < 60) rgb = [c, x, 0];
  else if (h < 120) rgb = [x, c, 0];
  else if (h < 180) rgb = [0, c, x];
  else if (h < 240) rgb = [0, x, c];
  else if (h < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];

  return '#' + rgb
    .map((value) =>
      Math.round((value + m) * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')
    .toUpperCase();
};

type ColorPickerProps = {
  label: string;
  color: string;
  onChange: (color: string) => void;
  onEyedropper?: (onPick: (color: string) => void) => void;
};

export const ColorPicker = ({ label, color, onChange, onEyedropper }: ColorPickerProps) => {
  const { theme } = useTheme();
  const pickerId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [hsv, setHsv] = useState<HSV>(() => hexToHSV(color));
  const [hexDraft, setHexDraft] = useState(color.toUpperCase());

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const hsvRef = useRef(hsv);
  hsvRef.current = hsv;

  const widthRef = useRef(1);
  const heightRef = useRef(1);
  const hueWidthRef = useRef(1);

  useEffect(() => {
    const next = hexToHSV(color);
    hsvRef.current = next;
    setHsv(next);
    setHexDraft(color.toUpperCase());
  }, [color]);

  const changeHue = (x: number) => {
    const next = {
      ...hsvRef.current,
      h: Math.max(0, Math.min(359, (x / hueWidthRef.current) * 360)),
    };

    hsvRef.current = next;
    setHsv(next);
    onChangeRef.current(hsvToHex(next));
  };

  const changeField = (x: number, y: number) => {
    const next = {
      ...hsvRef.current,
      s: Math.max(0, Math.min(1, x / widthRef.current)),
      v: 1 - Math.max(0, Math.min(1, y / heightRef.current)),
    };

    hsvRef.current = next;
    setHsv(next);
    onChangeRef.current(hsvToHex(next));
  };

  const hueResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (event) =>
        changeHue(event.nativeEvent.locationX),
      onPanResponderMove: (event) =>
        changeHue(event.nativeEvent.locationX),
    })
  ).current;

  const fieldResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (event) =>
        changeField(
          event.nativeEvent.locationX,
          event.nativeEvent.locationY
        ),
      onPanResponderMove: (event) =>
        changeField(
          event.nativeEvent.locationX,
          event.nativeEvent.locationY
        ),
    })
  ).current;

  const hueColor = `hsl(${hsv.h}, 100%, 50%)`;
  const currentColor = hsvToHex(hsv);

  return (
    <View style={{ marginBottom: 14 }}>
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
      }}>
        <Text style={{
          color: theme.muted,
          fontSize: 10,
          fontWeight: '700',
        }}>
          {label}
        </Text>
        {onEyedropper ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pick colour from canvas"
            onPress={() => onEyedropper((picked) => onChangeRef.current(picked))}
            hitSlop={8}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              paddingHorizontal: 9,
              paddingVertical: 6,
              borderRadius: 8,
              backgroundColor: theme.panel2,
              borderWidth: 1,
              borderColor: theme.border,
            }}
          >
            <Ionicons name="eyedrop-outline" size={14} color={theme.lime} />
            <Text style={{ color: theme.lime, fontSize: 10, fontWeight: '700' }}>
              PICK FROM CANVAS
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View
        {...fieldResponder.panHandlers}
        onLayout={(event) => {
          widthRef.current = event.nativeEvent.layout.width;
          heightRef.current = event.nativeEvent.layout.height;
        }}
        style={{
          height: 145,
          borderRadius: 10,
          overflow: 'hidden',
          backgroundColor: hueColor,
          marginBottom: 12,
        }}
      >
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient
              id={`${pickerId}-white`}
              x1="0%" y1="0%" x2="100%" y2="0%"
            >
              <Stop offset="0%" stopColor="#FFFFFF" />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </LinearGradient>
            <LinearGradient
              id={`${pickerId}-black`}
              x1="0%" y1="0%" x2="0%" y2="100%"
            >
              <Stop offset="0%" stopColor="#000000" stopOpacity="0" />
              <Stop offset="100%" stopColor="#000000" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${pickerId}-white)`} />
          <Rect width="100%" height="100%" fill={`url(#${pickerId}-black)`} />
        </Svg>

        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: `${hsv.s * 100}%`,
            top: `${(1 - hsv.v) * 100}%`,
            width: 18,
            height: 18,
            borderRadius: 9,
            borderWidth: 2,
            borderColor: '#FFFFFF',
            backgroundColor: 'transparent',
            marginLeft: -9,
            marginTop: -9,
          }}
        />
      </View>

      <View
        {...hueResponder.panHandlers}
        onLayout={(event) => {
          hueWidthRef.current = event.nativeEvent.layout.width;
        }}
        style={{
          height: 18,
          borderRadius: 9,
          overflow: 'hidden',
          marginBottom: 12,
        }}
      >
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient
              id={`${pickerId}-hue`}
              x1="0%" y1="0%" x2="100%" y2="0%"
            >
              <Stop offset="0%" stopColor="#FF0000" />
              <Stop offset="17%" stopColor="#FFFF00" />
              <Stop offset="33%" stopColor="#00FF00" />
              <Stop offset="50%" stopColor="#00FFFF" />
              <Stop offset="67%" stopColor="#0000FF" />
              <Stop offset="83%" stopColor="#FF00FF" />
              <Stop offset="100%" stopColor="#FF0000" />
            </LinearGradient>
          </Defs>
          <Rect
            width="100%"
            height="100%"
            fill={`url(#${pickerId}-hue)`}
          />
        </Svg>
      </View>

      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
      }}>
        <View style={{
          width: 38,
          height: 38,
          borderRadius: 9,
          backgroundColor: currentColor,
          borderWidth: 1,
          borderColor: theme.border,
        }} />
        <View style={{ flex: 1 }}>
          <Text style={{
            color: theme.muted,
            fontSize: 9,
            fontWeight: '700',
            marginBottom: 4,
          }}>
            HEX COLOUR
          </Text>
          <TextInput
            value={hexDraft}
            onChangeText={setHexDraft}
            onEndEditing={() => {
              const clean = hexDraft.trim().replace(/^#/, '');
              if (/^[0-9a-fA-F]{6}$/.test(clean)) {
                const next = `#${clean.toUpperCase()}`;
                setHexDraft(next);
                setHsv(hexToHSV(next));
                onChangeRef.current(next);
              } else {
                setHexDraft(currentColor);
              }
            }}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={7}
            selectTextOnFocus
            style={{
              backgroundColor: theme.panel,
              color: theme.white,
              borderWidth: 1,
              borderColor: theme.border,
              borderRadius: 8,
              paddingHorizontal: 10,
              paddingVertical: 7,
              fontSize: 13,
            }}
          />
        </View>
      </View>
    </View>
  );
};
