import React, { useId } from 'react';
import { View } from 'react-native';
import Svg, {
  Defs,
  G,
  LinearGradient,
  Mask,
  Rect,
  Stop,
} from 'react-native-svg';
import type { ElementEffects, TextElement } from '../../../../types/project';
import { TextArtwork } from '../TextArtwork';
import {
  getReflectionFadeAxis,
  getReflectionLayout,
  getReflectionTransform,
} from './reflectionLayout';

type ReflectionValue = NonNullable<ElementEffects['reflection']>;

type Props = {
  element: TextElement;
  canvasScale: number;
  reflection?: ReflectionValue;
};

export function ReflectionText({
  element,
  canvasScale,
  reflection,
}: Props) {
  if (!reflection?.enabled) return null;

  const reactId = useId();
  const id = `reflection-text-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const width = element.width ?? 280;
  const height = element.height ?? 100;
  const fade = Math.max(0, Math.min(100, reflection.fade));
  const opacity = Math.max(0, Math.min(100, reflection.opacity)) / 100;
  const position =
    reflection.position === 'above' ? 'above' : 'below';
  const fadeAxis = getReflectionFadeAxis(position);

  return (
    <View
      pointerEvents="none"
      style={getReflectionLayout(position, reflection.distance * 0.25, canvasScale)}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        style={{ overflow: 'visible' }}
      >
        <Defs>
          <LinearGradient id={`${id}-fade`} {...fadeAxis}>
            <Stop offset="0%" stopColor="white" stopOpacity="1" />
            <Stop offset={`${fade}%`} stopColor="white" stopOpacity="0" />
            <Stop offset="100%" stopColor="white" stopOpacity="0" />
          </LinearGradient>
          <Mask id={`${id}-mask`}>
            <Rect
              x="0"
              y="0"
              width={width}
              height={height}
              fill={`url(#${id}-fade)`}
            />
          </Mask>
        </Defs>
        <G
          transform={getReflectionTransform(position, width, height)}
          opacity={opacity}
          mask={`url(#${id}-mask)`}
        >
          <TextArtwork
            element={element}
            instanceId={`${element.id}-reflection`}
          />
        </G>
      </Svg>
    </View>
  );
}
