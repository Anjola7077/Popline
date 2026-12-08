import React from 'react';
import { Image } from 'react-native';
import type { ElementEffects } from '../../../../types/project';

type DepthValue = NonNullable<ElementEffects['depth']>;

type Props = {
  uri: string;
  fit?: 'cover' | 'contain' | 'fill';
  depth?: DepthValue;
  canvasScale: number;
};

export function DepthImage({ uri, fit, depth, canvasScale }: Props) {
  if (!depth?.enabled || depth.steps <= 0) return null;

  const radians = (depth.angle * Math.PI) / 180;
  const scale = Math.max(0, canvasScale);
  const dx = Math.cos(radians) * depth.distance * scale;
  const dy = Math.sin(radians) * depth.distance * scale;
  const color = depth.color || '#20242C';
  const opacity = Math.max(0, Math.min(100, depth.opacity)) / 100;
  const steps = Math.max(1, Math.min(20, Math.floor(depth.steps)));
  const resizeMode = fit === 'fill' ? 'stretch' : fit ?? 'contain';

  return (
    <>
      {Array.from({ length: steps }, (_, index) => {
        const progress = (index + 1) / steps;
        return (
          <Image
            key={`depth-image-${index}`}
            source={{ uri }}
            resizeMode={resizeMode}
            style={{
              position: 'absolute',
              left: dx * progress,
              top: dy * progress,
              width: '100%',
              height: '100%',
              tintColor: color,
              opacity,
            }}
          />
        );
      })}
    </>
  );
}
