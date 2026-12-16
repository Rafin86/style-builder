import { Text, View } from 'react-native';

import { useTheme } from '@/state/theme';

/** Says plainly that photo measurements are estimates, and recommends a tailor for exact numbers. */
export function TailorNote({ short }: { short?: boolean }) {
  const t = useTheme();
  if (short) {
    return (
      <Text style={{ color: t.mute, fontSize: 12, lineHeight: 18 }}>
        Estimated from your photos. For an exact fit, have a tailor measure you and enter those numbers.
      </Text>
    );
  }
  return (
    <View accessibilityRole="text" style={{ backgroundColor: t.a1soft, borderLeftWidth: 3, borderLeftColor: t.a1, padding: 14, gap: 6, borderRadius: 2 }}>
      <Text style={{ color: t.ink, fontSize: 14, fontWeight: '600' }}>These are estimates, not exact measurements</Text>
      <Text style={{ color: t.ink, fontSize: 13, lineHeight: 19 }}>
        Photos can be off by an inch or two. For anything that needs a close fit, like a suit or a dress shirt, have a tailor measure you and enter those numbers here.
      </Text>
    </View>
  );
}
