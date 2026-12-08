import React from 'react';
import {
  G,
  Rect,
  Circle,
  Polygon,
  Path,
  Line,
} from 'react-native-svg';
import type { ShapeType, ElementEffects } from '../../../../types/project';

type DepthValue = NonNullable<ElementEffects['depth']>;
type Vertex = { x: number; y: number };

type Props = {
  type: ShapeType;
  vertices?: Vertex[];
  depth?: DepthValue;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: 'solid' | 'dashed' | 'dotted';
  cornerRadius?: number;
  width?: number;
  height?: number;
};

const DEFAULT_VERTICES: Partial<Record<ShapeType, Vertex[]>> = {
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

function DepthSilhouette({
  type,
  vertices,
  color,
  borderColor,
  borderWidth,
  borderStyle,
  cornerRadiusX,
  cornerRadiusY,
}: {
  type: ShapeType;
  vertices?: Vertex[];
  color: string;
  borderColor: string;
  borderWidth: number;
  borderStyle: 'solid' | 'dashed' | 'dotted';
  cornerRadiusX: number;
  cornerRadiusY: number;
}) {
  const points = (vertices ?? DEFAULT_VERTICES[type] ?? [])
    .map(point => `${point.x},${point.y}`)
    .join(' ');

  const stroke = borderWidth > 0 ? borderColor : 'none';
  const dash = borderStyle === 'dashed'
    ? `${borderWidth * 3} ${borderWidth * 2}`
    : borderStyle === 'dotted'
      ? `${Math.max(1, borderWidth)} ${Math.max(2, borderWidth * 2)}`
      : undefined;

  const common = {
    stroke,
    strokeWidth: borderWidth,
    strokeDasharray: dash,
    strokeLinejoin: 'round' as const,
  };

  if (type === 'rectangle') {
    return (
      <Rect
        x="0"
        y="0"
        width="280"
        height="200"
        rx={cornerRadiusX}
        ry={cornerRadiusY}
        fill={color}
        {...common}
      />
    );
  }

  if (type === 'circle') {
    return <Circle cx="140" cy="100" r="98" fill={color} {...common} />;
  }

  if (type === 'triangle' || type === 'pentagon' || type === 'hexagon') {
    return <Polygon points={points} fill={color} {...common} />;
  }

  if (type === 'star') {
    return (
      <Polygon
        points="140,5 173,72 247,82 193,134 206,195 140,163 74,195 87,134 33,82 107,72"
        fill={color}
        {...common}
      />
    );
  }

  if (type === 'arrow') {
    return (
      <Path
        d="M5 65 H175 V15 L275 100 L175 185 V135 H5 Z"
        fill={color}
        {...common}
      />
    );
  }

  if (type === 'speechBubble') {
    return (
      <Path
        d="M18 12 H262 Q278 12 278 28 V145 Q278 161 262 161 H100 L48 198 L58 161 H18 Q2 161 2 145 V28 Q2 12 18 12 Z"
        fill={color}
        {...common}
      />
    );
  }

  if (type === 'line') {
    return (
      <>
        {borderWidth > 0 && (
          <Line
            x1="8"
            y1="192"
            x2="272"
            y2="8"
            stroke={borderColor}
            strokeWidth={10 + borderWidth * 2}
            strokeDasharray={dash}
            strokeLinecap="round"
          />
        )}
        <Line
          x1="8"
          y1="192"
          x2="272"
          y2="8"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
        />
      </>
    );
  }

  return null;
}

export function DepthShape({
  type,
  vertices,
  depth,
  borderColor = '#FFFFFF',
  borderWidth = 0,
  borderStyle = 'solid',
  cornerRadius = 4,
  width = 280,
  height = 200,
}: Props) {
  if (!depth?.enabled || depth.steps <= 0) return null;

  const radians = (depth.angle * Math.PI) / 180;
  const dx = Math.cos(radians) * depth.distance;
  const dy = Math.sin(radians) * depth.distance;
  const color = depth.color || '#20242C';
  const opacity = Math.max(0, Math.min(100, depth.opacity)) / 100;
  const steps = Math.max(1, Math.min(20, Math.floor(depth.steps)));
  const safeBorderWidth = Math.max(0, Math.min(40, borderWidth));
  const safeRadius = Math.max(0, cornerRadius);
  const cornerRadiusX = Math.min(140, (safeRadius * 280) / Math.max(1, width));
  const cornerRadiusY = Math.min(100, (safeRadius * 200) / Math.max(1, height));

  return (
    <G pointerEvents="none">
      {Array.from({ length: steps }, (_, index) => {
        const progress = (index + 1) / steps;
        return (
          <G
            key={`depth-shape-${index}`}
            transform={`translate(${dx * progress} ${dy * progress})`}
            opacity={opacity}
          >
            <DepthSilhouette
              type={type}
              vertices={vertices}
              color={color}
              borderColor={borderColor}
              borderWidth={safeBorderWidth}
              borderStyle={borderStyle}
              cornerRadiusX={cornerRadiusX}
              cornerRadiusY={cornerRadiusY}
            />
          </G>
        );
      })}
    </G>
  );
}
