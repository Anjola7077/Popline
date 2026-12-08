import React from 'react';
import { Image } from 'react-native';
import type { ElementEffects } from '../../../../types/project';

type GlowValue = NonNullable<ElementEffects['glow']>;

type Props = {
  uri: string;
  fit?: 'cover' | 'contain' | 'fill';
  glow?: GlowValue;
  canvasScale: number;
};

const DIRECTIONS = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [0.707, 0.707], [-0.707, 0.707],
  [0.707, -0.707], [-0.707, -0.707],
];

export function GlowImage({ uri, fit, glow, canvasScale }: Props) {
  if (!glow?.enabled) return null;

  const color = glow.color || '#C8F36B';
  const intensity = Math.max(0, Math.min(100, glow.intensity)) / 100;
  const opacity = Math.max(0, Math.min(100, glow.opacity)) / 100;
  const spread = Math.max(0, Math.min(60, glow.spread)) * Math.max(0, canvasScale);

  if (intensity === 0 || opacity === 0 || spread === 0) return null;

  const resizeMode = fit === 'fill' ? 'stretch' : fit ?? 'contain';

  const renderLayer = (
    left: number,
    top: number,
    key: string,
    alpha: number,
  ) => (
    <Image
      key={key}
      source={{ uri }}
      resizeMode={resizeMode}
      style={{
        position: 'absolute',
        left,
        top,
        width: '100%',
        height: '100%',
        tintColor: color,
        opacity: alpha,
      }}
    />
  );

  return (
    <>
      {[1, 0.65, 0.3].map((factor, layerIndex) =>
        DIRECTIONS.map(([x, y], index) =>
          renderLayer(
            x * spread * factor,
            y * spread * factor,
            `glow-image-${layerIndex}-${index}`,
            opacity * intensity * [0.12, 0.2, 0.32][layerIndex],
          )
        )
      )}
    </>
  );
}
