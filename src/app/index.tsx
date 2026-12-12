import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { useStore } from '@/state/store';

export default function Index() {
  const [ready, setReady] = useState(useStore.persist.hasHydrated());
  useEffect(() => useStore.persist.onFinishHydration(() => setReady(true)), []);
  const s = useStore();
  if (!ready) return <View style={{ flex: 1 }} />;
  if (s.setupDone) return <Redirect href="/home" />;
  if (!s.palette) return <Redirect href="/setup/photo" />;
  if (!s.measurements.chest) return <Redirect href="/setup/measure" />;
  return <Redirect href="/setup/capsule" />;
}
