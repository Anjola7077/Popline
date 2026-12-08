import React from 'react';
import { View } from 'react-native';
import type { ElementEffects, ShapeElement } from '../../../../types/project';
import { ShapeArtwork } from '../ShapeArtwork';
import { getReflectionLayout } from './reflectionLayout';

type ReflectionValue = NonNullable<ElementEffects['reflection']>;

type Props = {
  element: ShapeElement;
  canvasScale: number;
  reflection?: ReflectionValue;
};

export function ReflectionShape({
  element,
  canvasScale,
  reflection,
}: Props) {
  if (!reflection?.enabled) return null;

  const position = reflection.position ?? 'below';

  return (
    <View
      pointerEvents="none"
      style={getReflectionLayout(position, reflection.distance, canvasScale)}
    >
      <ShapeArtwork
        element={element}
        reflection={reflection}
        instanceId={`${element.id}-reflection`}
      />
    </View>
  );
}
