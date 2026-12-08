import React, { useId } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { ElementEffects } from '../../../../types/project';
import { ImageArtwork } from '../ImageArtwork';
import { getReflectionFadeAxis, getReflectionLayout } from './reflectionLayout';

type ReflectionValue = NonNullable<ElementEffects['reflection']>;

type Props = {
  uri: string;
  fit?: 'cover' | 'contain' | 'fill';
  width: number;
  height: number;
  canvasScale: number;
  reflection?: ReflectionValue;
  effects?: ElementEffects;
  borderWidth?: number;
  borderColor?: string;
  borderStyle?: 'solid' | 'dashed' | 'dotted';
  backgroundColor: string;
  fadeAllowed: boolean;
};

export function ReflectionImage({
  uri,
  fit,
  width,
  height,
  canvasScale,
  reflection,
  effects,
  borderWidth,
  borderColor,
  borderStyle,
  backgroundColor,
  fadeAllowed,
}: Props) {
  if (!reflection?.enabled) return null;

  const reactId = useId();
  const id = `reflection-image-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const fade = Math.max(0, Math.min(100, reflection.fade));
  const opacity = Math.max(0, Math.min(100, reflection.opacity)) / 100;
  const position = reflection.position ?? 'below';
  const horizontal = position === 'left' || position === 'right';
  const fadeAxis = getReflectionFadeAxis(position);

  return (
    <View
      pointerEvents="none"
      style={[
        getReflectionLayout(position, reflection.distance, canvasScale),
        {
          overflow: 'hidden',
          opacity,
          transform: horizontal
            ? [{ scaleX: -1 }]
            : [{ scaleY: -1 }],
        },
      ]}
    >
      <ImageArtwork
        uri={uri}
        fit={fit}
        canvasScale={canvasScale}
        effects={effects}
        borderWidth={borderWidth}
        borderColor={borderColor}
        borderStyle={borderStyle}
      />

      {fadeAllowed && fade > 0 && (
        <Svg
          pointerEvents="none"
          width="100%"
          height="100%"
          viewBox={`0 0 ${width} ${height}`}
          style={{ position: 'absolute', left: 0, top: 0 }}
        >
          <Defs>
            <LinearGradient id={`${id}-fade`} {...fadeAxis}>
              <Stop offset="0%" stopColor={backgroundColor} stopOpacity="0" />
              <Stop offset={`${fade}%`} stopColor={backgroundColor} stopOpacity="1" />
              <Stop offset="100%" stopColor={backgroundColor} stopOpacity="1" />
            </LinearGradient>
          </Defs>
          <Rect
            x="0"
            y="0"
            width={width}
            height={height}
            fill={`url(#${id}-fade)`}
          />
        </Svg>
      )}
    </View>
  );
}
