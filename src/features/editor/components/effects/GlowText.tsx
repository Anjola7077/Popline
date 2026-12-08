import React from 'react';
import { G, Text as SvgText, TSpan } from 'react-native-svg';
import type { ElementEffects } from '../../../../types/project';
import { wrapGradientText } from '../../utils/textLayout';

type GlowValue = NonNullable<ElementEffects['glow']>;

type Props = {
  content: string;
  width: number;
  fontSize: number;
  align: 'left' | 'center' | 'right';
  borderWidth: number;
  fontFamily?: string;
  fontWeight?: '400' | '500' | '600' | '700' | '800' | '900';
  fontStyle?: 'normal' | 'italic';
  letterSpacing?: number;
  lineHeight?: number;
  textDecoration?: 'none' | 'underline' | 'line-through';
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  glow?: GlowValue;
};

const DIRECTIONS = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [0.707, 0.707], [-0.707, 0.707],
  [0.707, -0.707], [-0.707, -0.707],
];

export function GlowText({
  content,
  width,
  fontSize,
  align,
  borderWidth,
  fontFamily,
  fontWeight = '700',
  fontStyle = 'normal',
  letterSpacing = 0,
  lineHeight = 1.2,
  textDecoration = 'none',
  textTransform = 'none',
  glow,
}: Props) {
  if (!glow?.enabled) return null;

  const color = glow.color || '#C8F36B';
  const intensity = Math.max(0, Math.min(100, glow.intensity)) / 100;
  const opacity = Math.max(0, Math.min(100, glow.opacity)) / 100;
  const spread = Math.max(0, Math.min(60, glow.spread));
  if (intensity === 0 || opacity === 0 || spread === 0) return null;

  const anchor = align === 'center' ? 'middle' : align === 'right' ? 'end' : 'start';
  const x = align === 'center' ? width / 2 : align === 'right' ? width : 0;
  const displayContent = textTransform === 'uppercase'
    ? content.toUpperCase()
    : textTransform === 'lowercase'
      ? content.toLowerCase()
      : textTransform === 'capitalize'
        ? content.replace(/\b\w/g, (char) => char.toUpperCase())
        : content;
  const lines = wrapGradientText(displayContent, width, fontSize, {
    letterSpacing,
    fontWeight,
    fontStyle,
  });

  const renderText = () => (
    <SvgText
      fill={color}
      stroke={borderWidth > 0 ? color : 'none'}
      strokeWidth={borderWidth}
      strokeLinejoin="round"
      fontSize={fontSize}
      fontFamily={fontFamily}
      fontWeight={fontWeight}
      fontStyle={fontStyle}
      letterSpacing={letterSpacing}
      textDecoration={textDecoration}
      textAnchor={anchor}
    >
      {lines.map((line, index) => (
        <TSpan key={`glow-text-line-${index}`} x={x} y={fontSize * (index + 1) * lineHeight}>
          {line}
        </TSpan>
      ))}
    </SvgText>
  );

  return (
    <G pointerEvents="none">
      {[1, 0.65, 0.3].map((factor, layerIndex) => (
        <G
          key={`glow-text-${layerIndex}`}
          opacity={opacity * intensity * [0.12, 0.2, 0.32][layerIndex]}
        >
          {DIRECTIONS.map(([ox, oy], index) => (
            <G
              key={`glow-text-${layerIndex}-${index}`}
              transform={`translate(${ox * spread * factor} ${oy * spread * factor})`}
            >
              {renderText()}
            </G>
          ))}
        </G>
      ))}
    </G>
  );
}
