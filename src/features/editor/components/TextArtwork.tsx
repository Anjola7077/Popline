import React from 'react';
import {
  Defs,
  G,
  LinearGradient,
  Line,
  RadialGradient,
  Stop,
  Text as SvgText,
  TSpan,
} from 'react-native-svg';
import type { TextElement } from '../../../types/project';
import { layoutRichText } from '../utils/richTextLayout';
import { DepthText } from './effects/DepthText';
import { ShadowText } from './effects/ShadowText';
import { GlowText } from './effects/GlowText';
import { wrapGradientText } from '../utils/textLayout';

type Props = {
  element: TextElement;
  instanceId?: string;
};

const getGradientId = (id: string) =>
  `popline-text-fill-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`;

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

export function TextArtwork({ element, instanceId }: Props) {
  const width = element.width ?? 280;
  const fontSize = element.fontSize;
  const align = element.align ?? 'left';
  const borderWidth = element.borderWidth ?? 0;
  const gradientId = getGradientId(instanceId ?? element.id);
  const gradientFill =
    element.fill?.type === 'linear' || element.fill?.type === 'radial';

  const gradientColors = element.fill?.colors?.length
    ? element.fill.colors
    : [element.color, element.color];

  const displayContent = (() => {
    const transform = element.textTransform ?? 'none';
    if (transform === 'uppercase') return element.content.toUpperCase();
    if (transform === 'lowercase') return element.content.toLowerCase();
    if (transform === 'capitalize') {
      return element.content.replace(/\b\w/g, character => character.toUpperCase());
    }
    return element.content;
  })();

  const lines = layoutRichText(
    displayContent,
    width,
    {
      fontSize,
      letterSpacing: element.letterSpacing,
      fontWeight: element.fontWeight,
      fontStyle: element.fontStyle,
    },
    element.textRanges,
  );

  return (
    <G>
      <GlowText
        content={element.content}
        width={width}
        fontSize={fontSize}
        fontFamily={element.fontFamily}
        align={align}
        borderWidth={borderWidth}
        fontWeight={element.fontWeight}
        fontStyle={element.fontStyle}
        letterSpacing={element.letterSpacing}
        lineHeight={element.lineHeight}
        textDecoration={element.textDecoration}
        textTransform={element.textTransform}
        glow={element.effects?.glow}
      />

      <DepthText
        content={element.content}
        width={width}
        fontSize={fontSize}
        fontFamily={element.fontFamily}
        align={align}
        borderWidth={borderWidth}
        fontWeight={element.fontWeight}
        fontStyle={element.fontStyle}
        letterSpacing={element.letterSpacing}
        lineHeight={element.lineHeight}
        textDecoration={element.textDecoration}
        textTransform={element.textTransform}
        depth={element.effects?.depth}
      />

      <ShadowText
        content={element.content}
        width={width}
        fontSize={fontSize}
        fontFamily={element.fontFamily}
        align={align}
        borderWidth={borderWidth}
        fontWeight={element.fontWeight}
        fontStyle={element.fontStyle}
        letterSpacing={element.letterSpacing}
        lineHeight={element.lineHeight}
        textDecoration={element.textDecoration}
        textTransform={element.textTransform}
        shadow={element.effects?.shadow}
      />

      {gradientFill ? (
        <Defs>
          {element.fill?.type === 'linear' ? (
            <LinearGradient
              id={gradientId}
              {...getGradientDirection(element.fill.angle ?? 135)}
            >
              {gradientColors.map((color, index, all) => (
                <Stop
                  key={`text-gradient-stop-${index}`}
                  offset={`${all.length === 1 ? 0 : (index / (all.length - 1)) * 100}%`}
                  stopColor={color}
                />
              ))}
            </LinearGradient>
          ) : (
            <RadialGradient id={gradientId} cx="50%" cy="50%" r="70%">
              {gradientColors.map((color, index, all) => (
                <Stop
                  key={`text-radial-stop-${index}`}
                  offset={`${all.length === 1 ? 0 : (index / (all.length - 1)) * 100}%`}
                  stopColor={color}
                />
              ))}
            </RadialGradient>
          )}
        </Defs>
      ) : null}

      <SvgText
        fill={gradientFill ? `url(#${gradientId})` : element.color}
        stroke={borderWidth > 0 ? element.borderColor ?? '#FFFFFF' : 'none'}
        strokeWidth={borderWidth}
        strokeDasharray={
          element.borderStyle === 'dashed'
            ? `${(borderWidth || 1) * 3},${(borderWidth || 1) * 2}`
            : element.borderStyle === 'dotted'
              ? `${Math.max(1, borderWidth || 1)},${Math.max(2, (borderWidth || 1) * 2)}`
              : undefined
        }
        strokeLinejoin="round"
        fontSize={fontSize}
        fontFamily={element.fontFamily}
        fontWeight={element.fontWeight ?? '700'}
        fontStyle={element.fontStyle ?? 'normal'}
        letterSpacing={element.letterSpacing ?? 0}
        textAnchor={
          align === 'center' ? 'middle' : align === 'right' ? 'end' : 'start'
        }
      >
        {lines.map((line, index) => (
          <TSpan
            key={`text-line-${index}`}
            x={align === 'center' ? width / 2 : align === 'right' ? width : 0}
            y={fontSize * (index + 1) * (element.lineHeight ?? 1.2)}
          >
            {line.map((run, runIndex) => (
            <TSpan
              key={`text-run-${index}-${runIndex}`}
              fill={run.style.color}
              fontSize={run.style.fontSize}
              fontFamily={run.style.fontFamily}
              fontWeight={run.style.fontWeight}
              fontStyle={run.style.fontStyle}
              letterSpacing={run.style.letterSpacing}
            >
              {run.text}
            </TSpan>
          ))}
          </TSpan>
        ))}
      </SvgText>

      {element.textDecoration && element.textDecoration !== 'none'
        ? lines.map((line, index) => {
            const estimatedWidth = Math.min(
              width,
              Math.max(
                0,
                line.length * fontSize * 0.55 +
                  Math.max(0, line.length - 1) *
                    (element.letterSpacing ?? 0),
              ),
            );
            const x =
              align === 'center'
                ? (width - estimatedWidth) / 2
                : align === 'right'
                  ? width - estimatedWidth
                  : 0;
            const baseline =
              fontSize * (index + 1) * (element.lineHeight ?? 1.2);
            const y =
              element.textDecoration === 'underline'
                ? baseline + fontSize * 0.12
                : baseline - fontSize * 0.3;

            return (
              <Line
                key={`text-decoration-${index}`}
                x1={x}
                x2={x + estimatedWidth}
                y1={y}
                y2={y}
                stroke={
                  element.textDecoration === 'underline'
                    ? element.underlineColor ?? element.color
                    : element.strikethroughColor ?? element.color
                }
                strokeWidth={Math.max(1, fontSize / 18)}
                strokeLinecap="round"
              />
            );
          })
        : null}
    </G>
  );
}
