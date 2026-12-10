import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

/** What came back from the camera or the photo library. */
export type Capture = { ok: true; uri: string } | { ok: false; reason: 'cancelled' | 'denied' | 'failed' };

/** The sentence to show when a capture didn't give a photo. Cancelled says nothing. */
export function captureProblem(c: Capture): string | null {
  if (c.ok || c.reason === 'cancelled') return null;
  if (c.reason === 'denied') return 'Style Builder needs permission to use the camera. You can turn it on in your phone’s settings for Style Builder.';
  return 'That didn’t work. Try again, or choose a photo you already have.';
}

/** Copies a photo or video out of the picker's temporary folder so it is still there next time. */
function keep(uri: string): string {
  if (Platform.OS === 'web') return uri;
  try {
    const dir = new Directory(Paths.document, 'style-builder');
    if (!dir.exists) dir.create({ intermediates: true });
    const ext = uri.split('?')[0].split('.').pop() || 'jpg';
    const dest = new File(dir, `${Date.now()}.${ext}`);
    new File(uri).copySync(dest);
    return dest.uri;
  } catch {
    return uri;
  }
}

function result(r: ImagePicker.ImagePickerResult): Capture {
  if (r.canceled || !r.assets?.[0]?.uri) return { ok: false, reason: 'cancelled' };
  return { ok: true, uri: keep(r.assets[0].uri) };
}

/** Opens the camera for one photo. front: the selfie camera. */
export async function takePhoto(opts: { front?: boolean } = {}): Promise<Capture> {
  try {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return { ok: false, reason: 'denied' };
    return result(
      await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        cameraType: opts.front ? ImagePicker.CameraType.front : ImagePicker.CameraType.back,
      }),
    );
  } catch {
    return { ok: false, reason: 'failed' };
  }
}

/** Opens the camera to film, up to a minute. */
export async function recordVideo(): Promise<Capture> {
  try {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return { ok: false, reason: 'denied' };
    return result(await ImagePicker.launchCameraAsync({ mediaTypes: ['videos'], videoMaxDuration: 60, quality: 0.7 }));
  } catch {
    return { ok: false, reason: 'failed' };
  }
}

/** Picks one photo he already has. The system picker needs no permission. */
export async function choosePhoto(): Promise<Capture> {
  try {
    return result(await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 }));
  } catch {
    return { ok: false, reason: 'failed' };
  }
}
