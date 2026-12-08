import { Alert, View } from 'react-native';
import type React from 'react';
import * as MediaLibrary from 'expo-media-library/legacy';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';

type ExportShareOptions = {
  mimeType: string;
  dialogTitle: string;
  UTI: string;
};

let shareRequestInProgress = false;

async function shareExport(
  uri: string,
  options: ExportShareOptions,
  unavailableMessage: string,
): Promise<void> {
  if (shareRequestInProgress) {
    throw new Error('A share request is already in progress. Please wait.');
  }

  shareRequestInProgress = true;

  try {
    const available = await Sharing.isAvailableAsync();

    if (!available) {
      throw new Error(unavailableMessage);
    }

    await Sharing.shareAsync(uri, options);
  } finally {
    shareRequestInProgress = false;
  }
}


export async function exportCanvasPng(
  canvas: React.ElementRef<typeof View> | null,
  width: number,
  height: number,
): Promise<void> {
  if (!canvas) {
    throw new Error('The canvas is not ready yet. Please try again.');
  }

  const permission = await MediaLibrary.requestPermissionsAsync(false, ['photo']);
  if (!permission.granted) {
    throw new Error('Gallery permission is required to save your design.');
  }

  const uri = await captureRef(canvas, {
    format: 'png',
    quality: 1,
    result: 'tmpfile',
    width,
    height,
  });

  await MediaLibrary.saveToLibraryAsync(uri);
}

export async function shareCanvasPng(
  canvas: React.ElementRef<typeof View> | null,
  width: number,
  height: number,
): Promise<void> {
  if (!canvas) {
    throw new Error('The canvas is not ready yet. Please try again.');
  }

  const uri = await captureRef(canvas, {
    format: 'png',
    quality: 1,
    result: 'tmpfile',
    width,
    height,
  });

  await shareExport(
    uri,
    {
      mimeType: 'image/png',
      dialogTitle: 'Share Popline design',
      UTI: 'public.png',
    },
    'Sharing is not available on this device.',
  );
}

export async function exportCanvasPdf(
  canvas: React.ElementRef<typeof View> | null,
  width: number,
  height: number,
): Promise<void> {
  if (!canvas) {
    throw new Error('The canvas is not ready yet. Please try again.');
  }

  const base64 = await captureRef(canvas, {
    format: 'png',
    quality: 1,
    result: 'base64',
    width,
    height,
  });

  const file = await Print.printToFileAsync({
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            @page { margin: 0; }
            html, body {
              margin: 0;
              padding: 0;
              width: 100%;
              height: 100%;
              background: white;
            }
            img {
              display: block;
              width: 100%;
              height: auto;
              object-fit: contain;
            }
          </style>
        </head>
        <body>
          <img src="data:image/png;base64,${base64}" />
        </body>
      </html>
    `,
    width,
    height,
  });

  await shareExport(
    file.uri,
    {
      mimeType: 'application/pdf',
      dialogTitle: 'Export Popline PDF',
      UTI: 'com.adobe.pdf',
    },
    'Sharing is not available to export the PDF on this device.',
  );
}

export function showExportError(error: unknown) {
  const message = error instanceof Error
    ? error.message
    : 'Something went wrong while exporting your design.';
  Alert.alert('Export failed', message);
}
