import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { CanvasElement } from '../../../types/project';
import type { PoplineTemplate } from '../data/templates';

type Props = {
  template: PoplineTemplate;
};

export default function TemplatePreview({ template }: Props) {
  const design = useMemo(() => template.createDesign(), [template]);

  const scale = Math.min(112 / design.width, 132 / design.height);
  const canvasWidth = design.width * scale;
  const canvasHeight = design.height * scale;

  return (
    <View style={styles.frame}>
      <View
        style={[
          styles.canvas,
          {
            width: canvasWidth,
            height: canvasHeight,
            backgroundColor: design.background,
          },
        ]}
      >
        {design.elements.map((element) => {
          const position = {
            left: `${element.x}%` as const,
            top: `${element.y}%` as const,
          };

          if (element.type === 'text') {
            return (
              <Text
                key={element.id}
                numberOfLines={Math.max(
                  1,
                  Math.ceil((element.height ?? 100) / (element.fontSize * 1.2)),
                )}
                style={[
                  styles.element,
                  position,
                  {
                    width: (element.width ?? 280) * scale,
                    height: (element.height ?? 100) * scale,
                    color: element.color,
                    fontSize: Math.max(2, element.fontSize * scale),
                    fontWeight: element.fontWeight ?? '700',
                    fontStyle: element.fontStyle ?? 'normal',
                    fontFamily: element.fontFamily,
                    textAlign: element.align,
                    letterSpacing: (element.letterSpacing ?? 0) * scale,
                    lineHeight: element.lineHeight
                      ? element.lineHeight * scale
                      : undefined,
                    opacity: (element.opacity ?? 100) / 100,
                    transform: element.rotation
                      ? [{ rotate: `${element.rotation}deg` }]
                      : undefined,
                  },
                ]}
              >
                {element.content}
              </Text>
            );
          }

          const shape = element as Exclude<CanvasElement, { type: 'text' }>;
          const width = shape.width * scale;
          const height = shape.height * scale;
          const triangle = shape.type === 'triangle';
          const star = shape.type === 'star';
          const line = shape.type === 'line';

          if (star) {
            return (
              <Text
                key={shape.id}
                style={[
                  styles.element,
                  position,
                  {
                    width,
                    height,
                    color: shape.color,
                    fontSize: Math.min(width, height) * 0.9,
                    lineHeight: height,
                    textAlign: 'center',
                    opacity: (shape.opacity ?? 100) / 100,
                    transform: shape.rotation
                      ? [{ rotate: `${shape.rotation}deg` }]
                      : undefined,
                  },
                ]}
              >
                ★
              </Text>
            );
          }

          return (
            <View
              key={shape.id}
              style={[
                styles.element,
                position,
                {
                  width: triangle ? 0 : width,
                  height: triangle ? 0 : height,
                  backgroundColor:
                    triangle || line ? 'transparent' : shape.color,
                  opacity: (shape.opacity ?? 100) / 100,
                  borderRadius:
                    shape.type === 'circle'
                      ? 999
                      : Math.min((shape.cornerRadius ?? 0) * scale, 12),
                  borderWidth: triangle
                    ? 0
                    : shape.borderWidth
                      ? Math.max(0.5, shape.borderWidth * scale)
                      : 0,
                  borderColor: shape.borderColor ?? 'transparent',
                  borderStyle: shape.borderStyle ?? 'solid',
                  ...(triangle
                    ? {
                        borderLeftWidth: width / 2,
                        borderRightWidth: width / 2,
                        borderBottomWidth: height,
                        borderLeftColor: 'transparent',
                        borderRightColor: 'transparent',
                        borderBottomColor: shape.color,
                      }
                    : line
                      ? {
                          height: Math.max(1, height),
                          backgroundColor: shape.color,
                        }
                      : {}),
                  transform: shape.rotation
                    ? [{ rotate: `${shape.rotation}deg` }]
                    : undefined,
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: 124,
    height: 148,
    alignItems: 'center',
    justifyContent: 'center',
  },
  canvas: {
    position: 'relative',
    borderRadius: 9,
    overflow: 'hidden',
  },
  element: {
    position: 'absolute',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
