import React from 'react';
import { G } from 'react-native-svg';
import type { ShapeType, ElementEffects } from '../../../../types/project';
import { ShapeSilhouette } from './ShadowShape';

type GlowValue = NonNullable<ElementEffects['glow']>;

type Vertex = {
  x: number;
  y: number;
};

type Props = {
  type: ShapeType;
  vertices?: Vertex[];
  glow?: GlowValue;
};

const DIRECTIONS = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [0.707, 0.707], [-0.707, 0.707],
  [0.707, -0.707], [-0.707, -0.707],
];

export function GlowShape({ type, vertices, glow }: Props) {
  if (!glow?.enabled) return null;

  const color = glow.color || '#C8F36B';
  const intensity = Math.max(0, Math.min(100, glow.intensity)) / 100;
  const opacity = Math.max(0, Math.min(100, glow.opacity)) / 100;
  const spread = Math.max(0, Math.min(60, glow.spread));

  if (intensity === 0 || opacity === 0 || spread === 0) return null;

  return (
    <G pointerEvents="none">
      {[1, 0.65, 0.3].map((factor, layerIndex) => (
        <G
          key={`glow-shape-${layerIndex}`}
          opacity={opacity * intensity * [0.12, 0.2, 0.32][layerIndex]}
        >
          {DIRECTIONS.map(([x, y], index) => (
            <G
              key={`glow-shape-${layerIndex}-${index}`}
              transform={`translate(${x * spread * factor} ${y * spread * factor})`}
            >
              <ShapeSilhouette type={type} vertices={vertices} color={color} />
            </G>
          ))}
        </G>
      ))}
    </G>
  );
}
