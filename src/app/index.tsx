import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { FullScreenVideo } from '@/components/FullScreenVideo';
// Bizz's catwalk: the silhouette walks in and stops facing forward. See ASSET-LICENSES.md.
import { OPENING_STILL, OPENING_VIDEO } from '@/logic/celebrations';
import { useStyle } from '@/state/store';


/** Played once each time the app opens. */
let openingPlayed = false;

/**
 * Opens on the catwalk video, then sends a first-time visitor to onboarding
 * and everyone else to their wardrobe.
 */
export default function Index() {
  const [ready, setReady] = useState(useStyle.persist.hasHydrated());
  const [opening, setOpening] = useState(!openingPlayed);
  useEffect(() => useStyle.persist.onFinishHydration(() => setReady(true)), []);
  const onboarded = useStyle((s) => s.onboarded);
  const closetDone = useStyle((s) => s.closetDone);

  if (opening) {
    return (
      <FullScreenVideo
        source={OPENING_VIDEO}
        still={OPENING_STILL}
        label="Style Builder. A man in a suit walks onto the catwalk."
        onDone={() => {
          openingPlayed = true;
          setOpening(false);
        }}
      />
    );
  }
  if (!ready) return <View style={{ flex: 1, backgroundColor: '#0E0E0E' }} />;
  if (!onboarded) return <Redirect href="/onboarding" />;
  if (!closetDone) return <Redirect href="/closet" />;
  return <Redirect href="/home" />;
}
