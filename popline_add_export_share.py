from pathlib import Path

utility = Path("src/features/projects/utils/exportProject.ts")
s = utility.read_text()

old_imports = """import { Alert, View } from 'react-native';
import type React from 'react';
import * as MediaLibrary from 'expo-media-library';
import { captureRef } from 'react-native-view-shot';"""

new_imports = """import { Alert, View } from 'react-native';
import type React from 'react';
import * as MediaLibrary from 'expo-media-library';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';"""

if s.count(old_imports) != 1:
    raise SystemExit("ABORT: export utility imports mismatch")
s = s.replace(old_imports, new_imports, 1)

anchor = """export function showExportError(error: unknown) {"""
addition = """export async function shareCanvasPng(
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

  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error('Sharing is not available on this device.');
  }

  await Sharing.shareAsync(uri, {
    mimeType: 'image/png',
    dialogTitle: 'Share Popline design',
    UTI: 'public.png',
  });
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

  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error('Sharing is not available to export the PDF on this device.');
  }

  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/pdf',
    dialogTitle: 'Export Popline PDF',
    UTI: 'com.adobe.pdf',
  });
}

"""
if s.count(anchor) != 1:
    raise SystemExit("ABORT: export error helper anchor mismatch")
s = s.replace(anchor, addition + anchor, 1)
utility.write_text(s)

editor = Path("src/screens/EditorScreen.tsx")
s = editor.read_text()

old_import = "import { exportCanvasPng, showExportError } from '../features/projects/utils/exportProject';"
new_import = """import {
  exportCanvasPng,
  exportCanvasPdf,
  shareCanvasPng,
  showExportError,
} from '../features/projects/utils/exportProject';"""
if s.count(old_import) != 1:
    raise SystemExit("ABORT: editor export import mismatch")
s = s.replace(old_import, new_import, 1)

old_button = """        <Pressable
          style={styles.savedIcon}
          hitSlop={10}
          onPress={() => {
            Alert.alert('Export design', 'Save this canvas as a full-resolution PNG?', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Save PNG',
                onPress: () => {
                  exportCanvasPng(canvasRef.current, design.width, design.height)
                    .then(() => Alert.alert('Saved', 'Your PNG was saved to the device gallery.'))
                    .catch(showExportError);
                },
              },
            ]);
          }}
        >
          <Ionicons name="download-outline" size={18} color={C.lime} />
        </Pressable>"""

new_button = """        <Pressable
          style={styles.savedIcon}
          hitSlop={10}
          onPress={() => {
            Alert.alert('Export design', 'Choose an export action', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Save PNG',
                onPress: () => {
                  exportCanvasPng(canvasRef.current, design.width, design.height)
                    .then(() => Alert.alert('Saved', 'Your PNG was saved to the device gallery.'))
                    .catch(showExportError);
                },
              },
              {
                text: 'More',
                onPress: () => {
                  Alert.alert('More export options', 'Choose an action', [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Export PDF',
                      onPress: () => {
                        exportCanvasPdf(canvasRef.current, design.width, design.height)
                          .catch(showExportError);
                      },
                    },
                    {
                      text: 'Share PNG',
                      onPress: () => {
                        shareCanvasPng(canvasRef.current, design.width, design.height)
                          .catch(showExportError);
                      },
                    },
                  ]);
                },
              },
            ]);
          }}
        >
          <Ionicons name="share-social-outline" size={18} color={C.lime} />
        </Pressable>"""

if s.count(old_button) != 1:
    raise SystemExit("ABORT: editor export button anchor mismatch")
s = s.replace(old_button, new_button, 1)
editor.write_text(s)

print("PATCHED: PDF export, PNG sharing, and editor export menu")
