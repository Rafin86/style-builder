import * as ImagePicker from 'expo-image-picker';

import type { Photo } from './vision';

export type PhotoResult = { photo: Photo } | { error: string } | null;

/**
 * Takes a photo with the camera, or picks one from the phone. Returns null if
 * he backs out, or an error he can act on (for example, camera access is off).
 */
export async function getPhoto(opts: { camera: boolean; selfie?: boolean }): Promise<PhotoResult> {
  const perm = opts.camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    return {
      error: opts.camera
        ? 'Camera access is off for Style Builder Pro. You can turn it on in your phone’s settings, or pick a photo instead.'
        : 'Photo access is off for Style Builder Pro. You can turn it on in your phone’s settings.',
    };
  }
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    quality: 0.5,
    base64: true,
    allowsEditing: false,
    exif: false,
    ...(opts.camera && opts.selfie ? { cameraType: ImagePicker.CameraType.front } : {}),
  };
  try {
    const res = opts.camera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    if (res.canceled || !res.assets[0]?.base64) return null;
    const a = res.assets[0];
    return { photo: { uri: a.uri, base64: a.base64!, mediaType: a.mimeType === 'image/png' ? 'image/png' : 'image/jpeg' } };
  } catch {
    return { error: opts.camera ? 'The camera could not open on this phone. Try picking a photo instead.' : 'Could not open your photos.' };
  }
}
