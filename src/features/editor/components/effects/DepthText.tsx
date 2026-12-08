import React from 'react';
import { G, Text as SvgText, TSpan } from 'react-native-svg';
import type { ElementEffects } from '../../../../types/project';
import { wrapGradientText } from '../../utils/textLayout';

type DepthValue = NonNullable<ElementEffects['depth']>;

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
  depth?: DepthValue;
};

export function DepthText({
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
  depth,
}: Props) {
  if (!depth?.enabled || depth.steps <= 0) return null;

  const radians = (depth.angle * Math.PI) / 180;
  const dx = Math.cos(radians) * depth.distance;
  const dy = Math.sin(radians) * depth.distance;
  const color = depth.color || '#20242C';
  const opacity = Math.max(0, Math.min(100, depth.opacity)) / 100;
  const steps = Math.max(1, Math.min(20, Math.floor(depth.steps)));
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
        <TSpan key={`depth-line-${index}`} x={x} y={fontSize * (index + 1) * lineHeight}>
          {line}
        </TSpan>
      ))}
    </SvgText>
  );

  return (
    <G pointerEvents="none">
      {Array.from({ length: steps }, (_, index) => {
        const progress = (index + 1) / steps;
        return (
          <G
            key={`depth-text-${index}`}
            transform={`translate(${dx * progress} ${dy * progress})`}
            opacity={opacity}
          >
            {renderText()}
          </G>
        );
      })}
    </G>
  );
}
