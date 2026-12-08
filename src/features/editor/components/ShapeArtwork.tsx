import React from 'react';
import Svg, {
  Polygon,
  Path,
  Line,
  Rect,
  Circle,
  ClipPath,
  Image as SvgImage,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  G,
  Mask,
  Rect as SvgRect,
} from 'react-native-svg';

import type { ElementEffects, ShapeElement, ShapeType } from '../../../types/project';
import { getReflectionFadeAxis, getReflectionTransform } from './effects/reflectionLayout';
import { GlowShape } from './effects/GlowShape';
import { DepthShape } from './effects/DepthShape';
import { ShadowShape } from './effects/ShadowShape';
import { getExtrusionViewport } from '../utils/extrusionViewport';

type ReflectionValue = NonNullable<ElementEffects['reflection']>;

type Props = {
  element: ShapeElement;
  reflection?: ReflectionValue;
  instanceId?: string;
};

const getGradientId = (id: string) =>
  `popline-fill-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`;

const getGradientColors = (element: ShapeElement) =>
  element.fill?.colors?.length
    ? element.fill.colors
    : [element.color, element.color];

const getGradientDirection = (angle = 135) => {
  const radians = (angle * Math.PI) / 180;
  const dx = Math.cos(radians) * 50;
  const dy = Math.sin(radians) * 50;

  return {
    x1: `${50 - dx}%`,
    y1: `${50 - dy}%`,
    x2: `${50 + dx}%`,
    y2: `${50 + dy}%`,
  };
};

export function ShapeArtwork({ element, reflection, instanceId }: Props) {
  const gradientId = getGradientId(instanceId ?? element.id);
  const reflectionId = `${gradientId}-reflection`;
  const reflectionPosition = reflection?.position ?? 'below';
  const reflectionFade = Math.max(0, Math.min(100, reflection?.fade ?? 50));
  const reflectionOpacity = Math.max(0, Math.min(100, reflection?.opacity ?? 50)) / 100;
  return (
      <Svg
                              {...getExtrusionViewport(
                                element.effects?.depth,
                                element.borderWidth ?? 0,
                                element.effects?.glow?.enabled
                                  ? element.effects.glow.spread
                                  : 0
                              )}
                              preserveAspectRatio="none"
                            >
                              {reflection?.enabled ? (
                                <Defs>
                                  <LinearGradient
                                    id={`${reflectionId}-fade`}
                                    {...getReflectionFadeAxis(reflectionPosition)}
                                  >
                                    <Stop offset="0%" stopColor="white" stopOpacity="1" />
                                    <Stop offset={`${reflectionFade}%`} stopColor="white" stopOpacity="0" />
                                    <Stop offset="100%" stopColor="white" stopOpacity="0" />
                                  </LinearGradient>
                                  <Mask id={`${reflectionId}-mask`}>
                                    <SvgRect
                                      x="-1000"
                                      y="-1000"
                                      width="2000"
                                      height="2000"
                                      fill={`url(#${reflectionId}-fade)`}
                                    />
                                  </Mask>
                                </Defs>
                              ) : null}
                              <G
                                transform={reflection?.enabled
                                  ? getReflectionTransform(reflectionPosition, 280, 200)
                                  : undefined}
                                opacity={reflection?.enabled ? reflectionOpacity : 1}
                                mask={reflection?.enabled ? `url(#${reflectionId}-mask)` : undefined}
                              >

                              <GlowShape
                                type={element.type as ShapeType}
                                vertices={'vertices' in element ? element.vertices : undefined}
                                glow={element.effects?.glow}
                              />
                              <DepthShape
                                type={element.type as ShapeType}
                                vertices={'vertices' in element ? element.vertices : undefined}
                                depth={element.effects?.depth}
                                borderColor={element.borderColor ?? '#FFFFFF'}
                                borderWidth={element.borderWidth ?? 0}
                                borderStyle={element.borderStyle ?? 'solid'}
                                cornerRadius={element.cornerRadius ?? 4}
                                width={element.width}
                                height={element.height}
                              />
                              <ShadowShape
                                type={element.type as ShapeType}
                                vertices={'vertices' in element ? element.vertices : undefined}
                                shadow={element.effects?.shadow}
                              />

                              {(element.fill?.type === 'linear' ||
                                element.fill?.type === 'radial') && (
                                <Defs>
                                  {element.fill.type === 'linear' ? (
                                    <LinearGradient
                                      id={gradientId}
                                      {...getGradientDirection(element.fill?.angle ?? 135)}
                                    >
                                      {getGradientColors(element).map((color, index, all) => (
                                        <Stop
                                          key={`gradient-stop-${index}`}
                                          offset={`${all.length === 1 ? 0 : (index / (all.length - 1)) * 100}%`}
                                          stopColor={color}
                                        />
                                      ))}
                                    </LinearGradient>
                                  ) : (
                                    <RadialGradient
                                      id={gradientId}
                                      cx="50%"
                                      cy="50%"
                                      r="70%"
                                    >
                                      {getGradientColors(element).map((color, index, all) => (
                                        <Stop
                                          key={`gradient-stop-${index}`}
                                          offset={`${all.length === 1 ? 0 : (index / (all.length - 1)) * 100}%`}
                                          stopColor={color}
                                        />
                                      ))}
                                    </RadialGradient>
                                  )}
                                </Defs>
                              )}
                              {element.fill?.type === 'image' &&
                                element.fill.uri && element.type !== 'line' && (
                                  <>
                                    <Defs>
                                      <ClipPath id={`${gradientId}-clip`}>
                                        {element.type === 'rectangle' && (
                                          <Rect
                                            x="0"
                                            y="0"
                                            width="280"
                                            height="200"
                                            rx={Math.min(
                                              140,
                                              ((element.cornerRadius ?? 4) * 280) /
                                                Math.max(1, element.width)
                                            )}
                                            ry={Math.min(
                                              100,
                                              ((element.cornerRadius ?? 4) * 200) /
                                                Math.max(1, element.height)
                                            )}
                                          />
                                        )}
                                        {element.type === 'circle' && (
                                          <Circle cx="140" cy="100" r="98" />
                                        )}
                                        {element.type === 'triangle' && (
                                          <Polygon
                                            points={(element.vertices ?? [
                                              { x: 140, y: 8 },
                                              { x: 272, y: 192 },
                                              { x: 8, y: 192 },
                                            ]).map(point => `${point.x},${point.y}`).join(' ')}
                                          />
                                        )}
                                        {element.type === 'star' && (
                                          <Polygon points="140,5 173,72 247,82 193,134 206,195 140,163 74,195 87,134 33,82 107,72" />
                                        )}
                                        {element.type === 'pentagon' && (
                                          <Polygon
                                            points={(element.vertices ?? [
                                              { x: 140, y: 5 },
                                              { x: 270, y: 100 },
                                              { x: 220, y: 195 },
                                              { x: 60, y: 195 },
                                              { x: 10, y: 100 },
                                            ]).map(point => `${point.x},${point.y}`).join(' ')}
                                          />
                                        )}
                                        {element.type === 'hexagon' && (
                                          <Polygon
                                            points={(element.vertices ?? [
                                              { x: 65, y: 5 },
                                              { x: 215, y: 5 },
                                              { x: 275, y: 100 },
                                              { x: 215, y: 195 },
                                              { x: 65, y: 195 },
                                              { x: 5, y: 100 },
                                            ]).map(point => `${point.x},${point.y}`).join(' ')}
                                          />
                                        )}
                                        {element.type === 'arrow' && (
                                          <Path d="M5 65 H175 V15 L275 100 L175 185 V135 H5 Z" />
                                        )}
                                        {element.type === 'speechBubble' && (
                                          <Path d="M18 12 H262 Q278 12 278 28 V145 Q278 161 262 161 H100 L48 198 L58 161 H18 Q2 161 2 145 V28 Q2 12 18 12 Z" />
                                        )}
                                      </ClipPath>
                                    </Defs>
                                    <SvgImage
                                      href={{ uri: element.fill.uri }}
                                      x={140 - (140 * (element.fill.scale ?? 1)) + (element.fill.offsetX ?? 0)}
                                      y={100 - (100 * (element.fill.scale ?? 1)) + (element.fill.offsetY ?? 0)}
                                      width={280 * (element.fill.scale ?? 1)}
                                      height={200 * (element.fill.scale ?? 1)}
                                      preserveAspectRatio={
                                        element.fill.fit === 'contain'
                                          ? 'xMidYMid meet'
                                          : 'xMidYMid slice'
                                      }
                                      clipPath={`url(#${gradientId}-clip)`}
                                    />
                                    {(element.fill.overlayOpacity ?? 0) > 0 &&
                                      element.fill.overlayColor && (
                                        <SvgRect
                                          x="0"
                                          y="0"
                                          width="280"
                                          height="200"
                                          fill={element.fill.overlayColor}
                                          opacity={Math.max(
                                            0,
                                            Math.min(100, element.fill.overlayOpacity ?? 0)
                                          ) / 100}
                                          clipPath={`url(#${gradientId}-clip)`}
                                        />
                                      )}
                                  </>
                                )}

                              {element.type === 'rectangle' && (
                                <Rect
                                  x="0"
                                  y="0"
                                  width="280"
                                  height="200"
                                  rx={Math.min(
                                    140,
                                    ((element.cornerRadius ?? 4) * 280) /
                                      Math.max(1, element.width)
                                  )}
                                  ry={Math.min(
                                    100,
                                    ((element.cornerRadius ?? 4) * 200) /
                                      Math.max(1, element.height)
                                  )}
                                  fill={
                                    element.fill?.type === 'image'
                                      ? 'transparent'
                                      : element.fill?.type === 'linear' ||
                                        element.fill?.type === 'radial'
                                        ? `url(#${gradientId})`
                                        : element.color
                                  }
                                />
                              )}

                              {element.type === 'circle' && (
                                <Circle
                                  cx="140"
                                  cy="100"
                                  r="98"
                                  fill={
                                    element.fill?.type === 'image'
                                      ? 'transparent'
                                      : element.fill?.type === 'linear' ||
                                        element.fill?.type === 'radial'
                                        ? `url(#${gradientId})`
                                        : element.color
                                  }
                                  stroke={element.borderColor ?? 'transparent'}
                                  strokeWidth={element.borderWidth ?? 0}
                                  strokeDasharray={
                                    element.borderStyle === 'dashed'
                                      ? '12 8'
                                      : element.borderStyle === 'dotted'
                                        ? '2 8'
                                        : undefined
                                  }
                                />
                              )}

                              {element.type === 'triangle' && (
                                <Polygon
                                  points={(element.vertices ?? [{ x: 140, y: 8 }, { x: 272, y: 192 }, { x: 8, y: 192 }]).map((point) => `${point.x},${point.y}`).join(' ')}
                                  fill={
                                    element.fill?.type === 'image'
                                      ? 'transparent'
                                      : element.fill?.type === 'linear' ||
                                        element.fill?.type === 'radial'
                                        ? `url(#${gradientId})`
                                        : element.color
                                  }
                                  stroke={element.borderColor ?? '#FFFFFF'}
                                  strokeWidth={element.borderWidth ?? 0}
                                  strokeDasharray={
                                    element.borderStyle === 'dashed'
                                      ? [12, 8]
                                      : element.borderStyle === 'dotted'
                                        ? [2, 7]
                                        : undefined
                                  }
                                />
                              )}

                              {element.type === 'star' && (
                                <Polygon
                                  points="140,5 173,72 247,82 193,134 206,195 140,163 74,195 87,134 33,82 107,72"
                                  fill={
                                    element.fill?.type === 'image'
                                      ? 'transparent'
                                      : element.fill?.type === 'linear' ||
                                        element.fill?.type === 'radial'
                                        ? `url(#${gradientId})`
                                        : element.color
                                  }
                                  stroke={element.borderColor ?? '#FFFFFF'}
                                  strokeWidth={element.borderWidth ?? 0}
                                  strokeDasharray={
                                    element.borderStyle === 'dashed'
                                      ? [12, 8]
                                      : element.borderStyle === 'dotted'
                                        ? [2, 7]
                                        : undefined
                                  }
                                />
                              )}

                              {element.type === 'pentagon' && (
                                <Polygon
                                  points={(element.vertices ?? [{ x: 140, y: 5 }, { x: 270, y: 100 }, { x: 220, y: 195 }, { x: 60, y: 195 }, { x: 10, y: 100 }]).map((point) => `${point.x},${point.y}`).join(' ')}
                                  fill={
                                    element.fill?.type === 'image'
                                      ? 'transparent'
                                      : element.fill?.type === 'linear' ||
                                        element.fill?.type === 'radial'
                                        ? `url(#${gradientId})`
                                        : element.color
                                  }
                                  stroke={element.borderColor ?? '#FFFFFF'}
                                  strokeWidth={element.borderWidth ?? 0}
                                  strokeDasharray={
                                    element.borderStyle === 'dashed'
                                      ? [12, 8]
                                      : element.borderStyle === 'dotted'
                                        ? [2, 7]
                                        : undefined
                                  }
                                />
                              )}

                              {element.type === 'hexagon' && (
                                <Polygon
                                  points={(element.vertices ?? [{ x: 65, y: 5 }, { x: 215, y: 5 }, { x: 275, y: 100 }, { x: 215, y: 195 }, { x: 65, y: 195 }, { x: 5, y: 100 }]).map((point) => `${point.x},${point.y}`).join(' ')}
                                  fill={
                                    element.fill?.type === 'image'
                                      ? 'transparent'
                                      : element.fill?.type === 'linear' ||
                                        element.fill?.type === 'radial'
                                        ? `url(#${gradientId})`
                                        : element.color
                                  }
                                  stroke={element.borderColor ?? '#FFFFFF'}
                                  strokeWidth={element.borderWidth ?? 0}
                                  strokeDasharray={
                                    element.borderStyle === 'dashed'
                                      ? [12, 8]
                                      : element.borderStyle === 'dotted'
                                        ? [2, 7]
                                        : undefined
                                  }
                                />
                              )}

                              {element.type === 'arrow' && (
                                <Path
                                  d="M5 65 H175 V15 L275 100 L175 185 V135 H5 Z"
                                  fill={
                                    element.fill?.type === 'image'
                                      ? 'transparent'
                                      : element.fill?.type === 'linear' ||
                                        element.fill?.type === 'radial'
                                        ? `url(#${gradientId})`
                                        : element.color
                                  }
                                  stroke={element.borderColor ?? '#FFFFFF'}
                                  strokeWidth={element.borderWidth ?? 0}
                                  strokeDasharray={
                                    element.borderStyle === 'dashed'
                                      ? [12, 8]
                                      : element.borderStyle === 'dotted'
                                        ? [2, 7]
                                        : undefined
                                  }
                                />
                              )}

                              {element.type === 'line' && (
                                <Line
                                  x1="8"
                                  y1="192"
                                  x2="272"
                                  y2="8"
                                  stroke={
                                    element.fill?.type === 'linear' ||
                                    element.fill?.type === 'radial'
                                      ? `url(#${gradientId})`
                                      : element.borderColor ?? element.color
                                  }
                                  strokeWidth={
                                    (element.borderWidth ?? 0) > 0
                                      ? element.borderWidth
                                      : 10
                                  }
                                  strokeLinecap="round"
                                  strokeDasharray={
                                    element.borderStyle === 'dashed'
                                      ? [12, 8]
                                      : element.borderStyle === 'dotted'
                                        ? [2, 7]
                                        : undefined
                                  }
                                />
                              )}

                              {element.type === 'speechBubble' && (
                                <Path
                                  d="M18 12 H262 Q278 12 278 28 V145 Q278 161 262 161 H100 L48 198 L58 161 H18 Q2 161 2 145 V28 Q2 12 18 12 Z"
                                  fill={
                                    element.fill?.type === 'image'
                                      ? 'transparent'
                                      : element.fill?.type === 'linear' ||
                                        element.fill?.type === 'radial'
                                        ? `url(#${gradientId})`
                                        : element.color
                                  }
                                  stroke={element.borderColor ?? '#FFFFFF'}
                                  strokeWidth={element.borderWidth ?? 0}
                                  strokeDasharray={
                                    element.borderStyle === 'dashed'
                                      ? [12, 8]
                                      : element.borderStyle === 'dotted'
                                        ? [2, 7]
                                        : undefined
                                  }
                                />
                              )}
                            
                              </G>
</Svg>
  );
}
