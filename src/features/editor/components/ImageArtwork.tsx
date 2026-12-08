import React from 'react';
import { Image, View } from 'react-native';
import type { ElementEffects } from '../../../types/project';
import { DepthImage } from './effects/DepthImage';
import { ShadowImage } from './effects/ShadowImage';
import { GlowImage } from './effects/GlowImage';

type Props = {
  uri: string;
  fit?: 'cover' | 'contain' | 'fill';
  canvasScale: number;
  effects?: ElementEffects;
  borderWidth?: number;
  borderColor?: string;
  borderStyle?: 'solid' | 'dashed' | 'dotted';
  cornerRadius?: number;
};

export function ImageArtwork({
  uri,
  fit,
  canvasScale,
  effects,
  borderWidth,
  borderColor,
  borderStyle,
  cornerRadius = 0,
}: Props) {
  return (
    <View
      style={{
        width: '100%',
        height: '100%',
        overflow: 'visible',
      }}
    >
      <DepthImage
        uri={uri}
        fit={fit}
        depth={effects?.depth}
        canvasScale={canvasScale}
      />
      <ShadowImage
        uri={uri}
        fit={fit}
        shadow={effects?.shadow}
        canvasScale={canvasScale}
      />
      <GlowImage
        uri={uri}
        fit={fit}
        glow={effects?.glow}
        canvasScale={canvasScale}
      />
      <Image
        source={{ uri }}
        resizeMode={fit === 'fill' ? 'stretch' : fit ?? 'contain'}
        style={{
          width: '100%',
          height: '100%',
          borderWidth: borderWidth ?? 0,
          borderColor: borderColor ?? 'transparent',
          borderStyle: borderStyle ?? 'solid',
          borderRadius: cornerRadius,
        }}
      />
    </View>
  );
}
