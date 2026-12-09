import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { useStyle } from '@/state/store';

/** Sends a first-time visitor to onboarding, and everyone else to their wardrobe. */
export default function Index() {
  const [ready, setReady] = useState(useStyle.persist.hasHydrated());
  useEffect(() => useStyle.persist.onFinishHydration(() => setReady(true)), []);
  const onboarded = useStyle((s) => s.onboarded);
  const closetDone = useStyle((s) => s.closetDone);
  if (!ready) return <View style={{ flex: 1, backgroundColor: '#0E0E0E' }} />;
  if (!onboarded) return <Redirect href="/onboarding" />;
  if (!closetDone) return <Redirect href="/closet" />;
  return <Redirect href="/home" />;
}
