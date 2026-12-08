import * as FileSystem from 'expo-file-system/legacy';
import { Alert } from 'react-native';
import type { ImagePickerAsset } from 'expo-image-picker';

const IMAGE_DIRECTORY = 'PoplineMedia';

export async function persistImage(
  asset: ImagePickerAsset
): Promise<string | null> {
  try {
    const documentDirectory = FileSystem.documentDirectory;

    if (!documentDirectory) {
      throw new Error('App document storage is unavailable.');
    }

    // Already stored permanently by Popline.
    if (asset.uri.startsWith(documentDirectory)) {
      return asset.uri;
    }

    const directory = `${documentDirectory}${IMAGE_DIRECTORY}/`;
    const directoryInfo = await FileSystem.getInfoAsync(directory);

    if (!directoryInfo.exists) {
      await FileSystem.makeDirectoryAsync(directory, {
        intermediates: true,
      });
    }

    const originalName = asset.fileName || asset.uri.split('/').pop() || '';
    const extensionMatch = originalName.match(/\.([a-zA-Z0-9]+)(?:[?#].*)?$/);
    const extension = extensionMatch
      ? extensionMatch[1].toLowerCase()
      : 'jpg';

    const safeExtension = /^[a-z0-9]{1,8}$/.test(extension)
      ? extension
      : 'jpg';

    const destination =
      `${directory}popline_${Date.now()}_${Math.random()
        .toString(36).slice(2, 8)}.${safeExtension}`;

    await FileSystem.copyAsync({
      from: asset.uri,
      to: destination,
    });

    const copiedFile = await FileSystem.getInfoAsync(destination);

    if (!copiedFile.exists) {
      throw new Error('The copied image could not be verified.');
    }

    return destination;
  } catch (error) {
    console.error('Popline image persistence failed:', error);
    Alert.alert(
      'Image could not be saved',
      'Popline could not store this image permanently. Please try selecting it again.'
    );
    return null;
  }
}
