import React from 'react';
import { G, Text as SvgText, TSpan } from 'react-native-svg';
import type { ElementEffects } from '../../../../types/project';
import { wrapGradientText } from '../../utils/textLayout';

type ShadowValue = NonNullable<ElementEffects['shadow']>;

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
  shadow?: ShadowValue;
};

export function ShadowText({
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
  shadow,
}: Props) {
  if (!shadow?.enabled) return null;

  const radians = (shadow.angle * Math.PI) / 180;
  const dx = Math.cos(radians) * shadow.distance;
  const dy = Math.sin(radians) * shadow.distance;
  const color = shadow.color || '#000000';
  const opacity = Math.max(0, Math.min(100, shadow.opacity)) / 100;
  const blur = Math.max(0, Math.min(40, shadow.blur));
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
  const directions = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [0.707, 0.707], [-0.707, 0.707],
    [0.707, -0.707], [-0.707, -0.707],
  ];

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
        <TSpan key={`shadow-line-${index}`} x={x} y={fontSize * (index + 1) * lineHeight}>
          {line}
        </TSpan>
      ))}
    </SvgText>
  );

  return (
    <G transform={`translate(${dx} ${dy})`} pointerEvents="none">
      {blur > 0 && [0.35, 0.7].map((factor, layerIndex) => (
        <G key={`text-shadow-blur-${layerIndex}`} opacity={opacity * (layerIndex === 0 ? 0.16 : 0.08)}>
          {directions.map(([ox, oy], index) => (
            <G
              key={`text-shadow-blur-${layerIndex}-${index}`}
              transform={`translate(${ox * blur * factor} ${oy * blur * factor})`}
            >
              {renderText()}
            </G>
          ))}
        </G>
      ))}
      <G opacity={opacity}>{renderText()}</G>
    </G>
  );
}
