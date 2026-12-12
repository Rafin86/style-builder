import * as ImagePicker from 'expo-image-picker';

/** Opens the camera; falls back to the photo library if the camera isn't allowed. Returns a uri or null. */
export async function takePhoto(): Promise<string | null> {
  const cam = await ImagePicker.requestCameraPermissionsAsync();
  if (cam.granted) {
    const r = await ImagePicker.launchCameraAsync({ quality: 0.6, allowsEditing: false });
    return r.canceled ? null : r.assets[0].uri;
  }
  return choosePhoto();
}

export async function choosePhoto(): Promise<string | null> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
  return r.canceled ? null : r.assets[0].uri;
}
