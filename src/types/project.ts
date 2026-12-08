import type React from 'react';
import { Ionicons } from '@expo/vector-icons';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

export type FadeDirection =
  | 'none'
  | 'left'
  | 'right'
  | 'top'
  | 'bottom';

export type ElementEffects = {
  depth?: {
    enabled: boolean;
    color: string;
    distance: number;
    angle: number;
    opacity: number;
    steps: number;
  };
  glow?: {
    enabled: boolean;
    color: string;
    intensity: number;
    spread: number;
    opacity: number;
  };
  reflection?: {
    enabled: boolean;
    opacity: number;
    distance: number;
    fade: number;
    position?: 'below' | 'above' | 'left' | 'right';
  };
  shadow?: {
    enabled: boolean;
    color: string;
    opacity: number;
    blur: number;
    distance: number;
    angle: number;
  };
  fade?: {
    enabled: boolean;
    opacity: number;
    direction: FadeDirection;
    strength: number;
  };
};

export type TextStyleRange = {
  start: number;
  end: number;
  color?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: '400' | '500' | '600' | '700' | '800' | '900';
  fontStyle?: 'normal' | 'italic';
  letterSpacing?: number;
  lineHeight?: number;
  textDecoration?: 'none' | 'underline' | 'line-through';
  underlineColor?: string;
  strikethroughColor?: string;
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
};

export type TextElement = {
  id: string;
  effects?: ElementEffects;
  type: 'text';
  content: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  fontSize: number;
  fontFamily?: string;
  color: string;
  fill?: ShapeFill;
  align: 'left' | 'center' | 'right';
  letterSpacing?: number;
  lineHeight?: number;
  fontWeight?: '400' | '500' | '600' | '700' | '800' | '900';
  fontStyle?: 'normal' | 'italic';
  textDecoration?: 'none' | 'underline' | 'line-through';
  underlineColor?: string;
  strikethroughColor?: string;
  textRanges?: TextStyleRange[];
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  opacity?: number;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: 'solid' | 'dashed' | 'dotted';
  rotation?: number;
};

export type ShapeType =
  | 'rectangle'
  | 'circle'
  | 'triangle'
  | 'star'
  | 'pentagon'
  | 'hexagon'
  | 'arrow'
  | 'line'
  | 'speechBubble';

export type GradientStop = {
  color: string;
  offset: number;
};

export type ShapeFill = {
  type: 'solid' | 'linear' | 'radial' | 'image';
  colors: string[];
  angle?: number;
  uri?: string;
  fit?: 'cover' | 'contain';
  scale?: number;
  offsetX?: number;
  offsetY?: number;
  overlayColor?: string;
  overlayOpacity?: number;
};

export type ShapeElement = {
  id: string;
  effects?: ElementEffects;
  type: ShapeType;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  fill?: ShapeFill;
  opacity?: number;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: 'solid' | 'dashed' | 'dotted';
  rotation?: number;
  cornerRadius?: number;
  vertices?: { x: number; y: number }[];
};

export type ImageElement = {
  id: string;
  effects?: ElementEffects;
  type: 'image';
  uri: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  fill?: ShapeFill;
  opacity?: number;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: 'solid' | 'dashed' | 'dotted';
  rotation?: number;
  cornerRadius?: number;
  fit?: 'cover' | 'contain' | 'fill';
};

export type CanvasElement = TextElement | ShapeElement | ImageElement;

export type ProjectDesign = {
  width: number;
  height: number;
  background: string;
  backgroundImageUri?: string;
  backgroundImageFit?: 'cover' | 'contain';
  backgroundImageScale?: number;
  backgroundImageOffsetX?: number;
  backgroundImageOffsetY?: number;
  backgroundOverlay?: ShapeFill;
  backgroundOverlayOpacity?: number;
  elements: CanvasElement[];
};

export type Project = {
  id: string;
  name: string;
  type: string;
  date: string;
  createdAt: number;
  icon: IconName;
  color: string;
  design?: ProjectDesign;
};

export const formats = [
  { name: 'Instagram post', size: '1080 × 1080', icon: 'logo-instagram' as const },
  { name: 'Story', size: '1080 × 1920', icon: 'phone-portrait-outline' as const },
  { name: 'Presentation', size: '1920 × 1080', icon: 'easel-outline' as const },
  { name: 'Custom canvas', size: 'Choose dimensions', icon: 'resize-outline' as const },
];

export const projectStyles = [
  { icon: 'image-outline' as IconName, color: '#344339' },
  { icon: 'shapes-outline' as IconName, color: '#493633' },
  { icon: 'easel-outline' as IconName, color: '#343D50' },
  { icon: 'resize-outline' as IconName, color: '#494333' },
];

export function createDefaultDesign(type: string): ProjectDesign {
  const dimensions: Record<string, [number, number]> = {
    'Instagram post': [1080, 1080],
    Story: [1080, 1920],
    Presentation: [1920, 1080],
    'Custom canvas': [1080, 1080],
  };

  const [width, height] = dimensions[type] || [1080, 1080];

  return {
    width,
    height,
    background: '#FFFFFF',
    elements: [],
  };
}
