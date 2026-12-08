import type { ViewStyle } from 'react-native';
import type { ElementEffects } from '../../../types/project';

type ShadowValue = NonNullable<ElementEffects['shadow']>;

export function getNativeShadowStyle(
  shadow: ShadowValue | undefined,
  canvasScale: number,
  elementOpacity: number,
): ViewStyle | undefined {
  if (!shadow?.enabled) return undefined;

  const radians = (shadow.angle * Math.PI) / 180;
  const scale = Math.max(0, canvasScale);

  return {
    shadowColor: shadow.color,
    shadowOpacity:
      (Math.max(0, Math.min(100, shadow.opacity)) / 100) *
      (Math.max(0, Math.min(100, elementOpacity)) / 100),
    shadowRadius: Math.max(0, shadow.blur * scale),
    shadowOffset: {
      width: Math.cos(radians) * shadow.distance * scale,
      height: Math.sin(radians) * shadow.distance * scale,
    },
    elevation: Math.min(
      24,
      Math.max(0, (shadow.blur + shadow.distance) * scale),
    ),
  };
}
