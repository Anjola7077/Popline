from pathlib import Path

utility = Path("src/features/projects/utils/exportProject.ts")
utility.parent.mkdir(parents=True, exist_ok=True)

utility.write_text("""import { Alert, View } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import { captureRef } from 'react-native-view-shot';

export async function exportCanvasPng(
  canvas: View | null,
  width: number,
  height: number,
): Promise<void> {
  if (!canvas) {
    throw new Error('The canvas is not ready yet. Please try again.');
  }

  const permission = await MediaLibrary.requestPermissionsAsync();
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

export function showExportError(error: unknown) {
  const message = error instanceof Error
    ? error.message
    : 'Something went wrong while exporting your design.';
  Alert.alert('Export failed', message);
}
""")

path = Path("src/screens/EditorScreen.tsx")
content = path.read_text()

def replace_once(old, new, label):
    global content
    count = content.count(old)
    if count != 1:
        raise SystemExit(f"ABORT: {label}: expected 1 anchor, found {count}")
    content = content.replace(old, new, 1)

replace_once(
    "import { Ionicons } from '@expo/vector-icons';",
    "import { Ionicons } from '@expo/vector-icons';\nimport { exportCanvasPng, showExportError } from '../features/projects/utils/exportProject';",
    "export utility import",
)

replace_once(
    "  Animated,\n",
    "  Alert,\n  Animated,\n",
    "Alert import",
)

replace_once(
    "  const designRef = useRef(design);\n",
    "  const designRef = useRef(design);\n  const canvasRef = useRef<View>(null);\n",
    "canvas ref",
)

replace_once(
    """        <View style={styles.savedIcon}>
          <Ionicons name="checkmark" size={17} color={C.lime} />
        </View>""",
    """        <Pressable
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
        </Pressable>""",
    "editor export action",
)

replace_once(
    """          <View
            style={[
              styles.canvas,""",
    """          <View
            ref={canvasRef}
            collapsable={false}
            style={[
              styles.canvas,""",
    "canvas capture ref",
)

path.write_text(content)
print("PATCHED: src/features/projects/utils/exportProject.ts")
print("PATCHED: src/screens/EditorScreen.tsx")
