import type { ElementEffects } from '../../../../types/project';

type ReflectionPosition = NonNullable<ElementEffects['reflection']>['position'];

export function getReflectionLayout(position: ReflectionPosition = 'below', distance = 0, canvasScale = 1) {
  const gap = distance * canvasScale;
  switch (position ?? 'below') {
    case 'above': return { position: 'absolute' as const, left: 0, bottom: '100%' as const, marginBottom: gap, width: '100%' as const, height: '100%' as const };
    case 'left': return { position: 'absolute' as const, right: '100%' as const, top: 0, marginRight: gap, width: '100%' as const, height: '100%' as const };
    case 'right': return { position: 'absolute' as const, left: '100%' as const, top: 0, marginLeft: gap, width: '100%' as const, height: '100%' as const };
    default: return { position: 'absolute' as const, left: 0, top: '100%' as const, marginTop: gap, width: '100%' as const, height: '100%' as const };
  }
}

export function getReflectionTransform(position: ReflectionPosition = 'below', width: number, height: number) {
  return position === 'left' || position === 'right'
    ? `translate(${width} 0) scale(-1 1)`
    : `translate(0 ${height}) scale(1 -1)`;
}

export function getReflectionFadeAxis(position: ReflectionPosition = 'below') {
  switch (position) {
    case 'above': return { x1: '0%', y1: '100%', x2: '0%', y2: '0%' };
    case 'left': return { x1: '100%', y1: '0%', x2: '0%', y2: '0%' };
    case 'right': return { x1: '0%', y1: '0%', x2: '100%', y2: '0%' };
    default: return { x1: '0%', y1: '0%', x2: '0%', y2: '100%' };
  }
}
