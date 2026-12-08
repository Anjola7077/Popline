import React from 'react';
import { Image } from 'react-native';
import type { ElementEffects } from '../../../../types/project';

type ShadowValue = NonNullable<ElementEffects['shadow']>;

type Props = {
  uri: string;
  fit?: 'cover' | 'contain' | 'fill';
  shadow?: ShadowValue;
  canvasScale: number;
};

export function ShadowImage({ uri, fit, shadow, canvasScale }: Props) {
  if (!shadow?.enabled) return null;

  const radians = (shadow.angle * Math.PI) / 180;
  const scale = Math.max(0, canvasScale);
  const dx = Math.cos(radians) * shadow.distance * scale;
  const dy = Math.sin(radians) * shadow.distance * scale;
  const color = shadow.color || '#000000';
  const opacity = Math.max(0, Math.min(100, shadow.opacity)) / 100;
  const blur = Math.max(0, Math.min(40, shadow.blur)) * scale;
  const resizeMode = fit === 'fill' ? 'stretch' : fit ?? 'contain';
  const directions = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [0.707, 0.707], [-0.707, 0.707],
    [0.707, -0.707], [-0.707, -0.707],
  ];

  const renderSilhouette = (left: number, top: number, key: string, alpha: number) => (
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
      {blur > 0 && [0.35, 0.7].map((factor, layerIndex) =>
        directions.map(([ox, oy], index) =>
          renderSilhouette(
            dx + ox * blur * factor,
            dy + oy * blur * factor,
            `image-shadow-blur-${layerIndex}-${index}`,
            opacity * (layerIndex === 0 ? 0.16 : 0.08),
          )
        )
      )}
      {renderSilhouette(dx, dy, 'image-shadow-core', opacity)}
    </>
  );
}
