import type React from 'react';
import { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { toByteArray } from 'base64-js';
import { decode } from 'fast-png';

type SampleCanvasColorOptions = {
  canvas: React.ElementRef<typeof View> | null;
  width: number;
  height: number;
  x: number;
  y: number;
};

export const sampleCanvasColor = async ({
  canvas,
  width,
  height,
  x,
  y,
}: SampleCanvasColorOptions): Promise<string> => {
  if (!canvas) {
    throw new Error('The canvas is not ready for sampling.');
  }

  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    throw new Error('Invalid canvas dimensions.');
  }

  const base64 = await captureRef(canvas, {
    format: 'png',
    result: 'base64',
    width: Math.round(width),
    height: Math.round(height),
  });

  const png = decode(toByteArray(base64));

  if (png.depth !== 8 || (png.channels !== 3 && png.channels !== 4)) {
    throw new Error('Unsupported canvas image format.');
  }

  const pixelX = Math.max(0, Math.min(png.width - 1, Math.floor(x)));
  const pixelY = Math.max(0, Math.min(png.height - 1, Math.floor(y)));
  const offset = (pixelY * png.width + pixelX) * png.channels;

  let red = png.data[offset];
  let green = png.data[offset + 1];
  let blue = png.data[offset + 2];

  if (png.channels === 4) {
    const alpha = png.data[offset + 3] / 255;

    red = Math.round(red * alpha);
    green = Math.round(green * alpha);
    blue = Math.round(blue * alpha);
  }

  return (
    '#' +
    [red, green, blue]
      .map((channel) => channel.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
};
