import React from 'react';
import {
  G,
  Polygon,
  Path,
  Line,
  Rect,
  Circle,
} from 'react-native-svg';
import type { ShapeType, ElementEffects } from '../../../../types/project';

type ShadowValue = NonNullable<ElementEffects['shadow']>;

type Vertex = {
  x: number;
  y: number;
};

type Props = {
  type: ShapeType;
  vertices?: Vertex[];
  shadow?: ShadowValue;
};

const DEFAULT_VERTICES: Record<string, Vertex[]> = {
  triangle: [
    { x: 140, y: 8 },
    { x: 272, y: 192 },
    { x: 8, y: 192 },
  ],
  pentagon: [
    { x: 140, y: 5 },
    { x: 270, y: 100 },
    { x: 220, y: 195 },
    { x: 60, y: 195 },
    { x: 10, y: 100 },
  ],
  hexagon: [
    { x: 65, y: 5 },
    { x: 215, y: 5 },
    { x: 275, y: 100 },
    { x: 215, y: 195 },
    { x: 65, y: 195 },
    { x: 5, y: 100 },
  ],
};

export function ShapeSilhouette({
  type,
  vertices,
  color,
}: {
  type: ShapeType;
  vertices?: Vertex[];
  color: string;
}) {
  const points = (vertices ?? DEFAULT_VERTICES[type] ?? [])
    .map(point => `${point.x},${point.y}`)
    .join(' ');

  return (
    <>
      {type === 'rectangle' && (
        <Rect x="0" y="0" width="280" height="200" fill={color} />
      )}
      {type === 'circle' && (
        <Circle cx="140" cy="100" r="98" fill={color} />
      )}
      {(type === 'triangle' || type === 'pentagon' || type === 'hexagon') && (
        <Polygon points={points} fill={color} />
      )}
      {type === 'star' && (
        <Polygon
          points="140,5 173,72 247,82 193,134 206,195 140,163 74,195 87,134 33,82 107,72"
          fill={color}
        />
      )}
      {type === 'arrow' && (
        <Path d="M5 65 H175 V15 L275 100 L175 185 V135 H5 Z" fill={color} />
      )}
      {type === 'speechBubble' && (
        <Path
          d="M18 12 H262 Q278 12 278 28 V145 Q278 161 262 161 H100 L48 198 L58 161 H18 Q2 161 2 145 V28 Q2 12 18 12 Z"
          fill={color}
        />
      )}
      {type === 'line' && (
        <Line
          x1="8"
          y1="192"
          x2="272"
          y2="8"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
        />
      )}
    </>
  );
}

export function ShadowShape({ type, vertices, shadow }: Props) {
  if (!shadow?.enabled) return null;

  const radians = (shadow.angle * Math.PI) / 180;
  const dx = Math.cos(radians) * shadow.distance;
  const dy = Math.sin(radians) * shadow.distance;
  const color = shadow.color || '#000000';
  const opacity = Math.max(0, Math.min(100, shadow.opacity)) / 100;
  const blur = Math.max(0, Math.min(40, shadow.blur));

  const blurLayers = blur > 0
    ? [
        { radius: blur * 0.35, opacity: 0.16 },
        { radius: blur * 0.7, opacity: 0.08 },
      ]
    : [];

  const directions = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [0.707, 0.707],
    [-0.707, 0.707],
    [0.707, -0.707],
    [-0.707, -0.707],
  ];

  return (
    <G transform={`translate(${dx} ${dy})`} pointerEvents="none">
      {blurLayers.map((layer, layerIndex) => (
        <G
          key={`shadow-blur-${layerIndex}`}
          opacity={opacity * layer.opacity}
        >
          {directions.map(([x, y], index) => (
            <G
              key={`shadow-blur-${layerIndex}-${index}`}
              transform={`translate(${x * layer.radius} ${y * layer.radius})`}
            >
              <ShapeSilhouette
                type={type}
                vertices={vertices}
                color={color}
              />
            </G>
          ))}
        </G>
      ))}
      <G opacity={opacity}>
        <ShapeSilhouette
          type={type}
          vertices={vertices}
          color={color}
        />
      </G>
    </G>
  );
}
