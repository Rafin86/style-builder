import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, Screen, Title } from '@/components/ui';
import { IQ_UNLOCK, LADDER } from '@/logic/styleiq';
import { useStyleIq } from '@/state/progress';
import { useStyle } from '@/state/store';
import { font, radius, space, usePalette } from '@/state/theme';

/** Tapped from the badge: why his Style IQ is what it is, and why he holds his title. */
export default function StyleIqScreen() {
  const p = usePalette();
  const iq = useStyleIq();
  const hall = useStyle((s) => s.hallOfFame.length);

  return (
    <Screen>
      <View style={styles.hero}>
        <View style={[styles.ring, { borderColor: p.accent }]}>
          <Text style={{ color: p.text, fontSize: 44, fontWeight: '800' }}>{iq.iq ?? '?'}</Text>
          <Text style={{ color: p.accent, fontWeight: '800', letterSpacing: 2 }}>STYLE IQ</Text>
        </View>
        <Title>{iq.title}</Title>
        {iq.iq === null && (
          <View style={[styles.track, { backgroundColor: p.surfaceRaised }]}>
            <View style={[styles.fill, { backgroundColor: p.accent, width: `${(Math.min(iq.count, IQ_UNLOCK) / IQ_UNLOCK) * 100}%` }]} />
          </View>
        )}
      </View>

      <Card>
        <Text style={[styles.label, { color: p.textMuted }]}>WHY</Text>
        {iq.why.map((w) => (
          <Body key={w}>{w}</Body>
        ))}
      </Card>

      <Card>
        <Text style={[styles.label, { color: p.textMuted }]}>NEXT</Text>
        {iq.next.map((w) => (
          <Body key={w}>{w}</Body>
        ))}
      </Card>

      {iq.iq !== null && (
        <Card>
          <Text style={[styles.label, { color: p.textMuted }]}>YOUR LAST {Math.min(iq.count, 20)} OUTFITS</Text>
          <Row k="How well pieces go together" v={`${iq.match} of 100`} />
          <Row k="Outfits you can make from what you own" v={`${iq.versatility}`} />
          <Row k="Different outfits worn" v={`${iq.variety}`} />
          <Row k="With Range pieces or higher" v={`${iq.tiers.two}`} />
          <Row k="With Elevate pieces or higher" v={`${iq.tiers.three}`} />
          <Row k="With Signature pieces" v={`${iq.tiers.four}`} />
          <Row k="With a finishing touch" v={`${iq.additions}`} />
          <Row k="Clashes that worked" v={`${iq.strongClashes}`} />
          <Row k="Built yourself, scoring 80 or more" v={`${iq.consistent}`} />
        </Card>
      )}

      <Card>
        <Text style={[styles.label, { color: p.textMuted }]}>THE TITLES</Text>
        {LADDER.map((t) => {
          const on = t.title === iq.title;
          return (
            <View key={t.title} style={[styles.rung, { borderColor: on ? p.accent : 'transparent', backgroundColor: on ? p.surfaceRaised : 'transparent' }]}>
              <Text style={{ color: on ? p.accent : p.text, fontWeight: '800' }}>{t.title}</Text>
              <Text style={{ color: p.textMuted }}>{t.what}</Text>
            </View>
          );
        })}
        <Body muted>Style IQ is the average of your last 20 outfits, so it moves with you. If it dips, your title drops back.</Body>
      </Card>

      <Button label={hall ? `Hall of Fame (${hall})` : 'Hall of Fame'} kind="secondary" onPress={() => router.push('/hall-of-fame')} />
      <Button label="Back" kind="secondary" onPress={() => router.back()} />
    </Screen>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  const p = usePalette();
  return (
    <View style={styles.row}>
      <Text style={{ color: p.text, flex: 1 }}>{k}</Text>
      <Text style={{ color: p.accent, fontWeight: '800', fontSize: font.md }}>{v}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: space.sm, paddingVertical: space.md },
  ring: { width: 150, height: 150, borderRadius: 75, borderWidth: 4, alignItems: 'center', justifyContent: 'center' },
  track: { height: 6, borderRadius: 3, overflow: 'hidden', alignSelf: 'stretch', marginHorizontal: space.xxl },
  fill: { height: 6, borderRadius: 3 },
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 3 },
  rung: { borderWidth: 1.5, borderRadius: radius.sm, padding: space.sm, gap: 2 },
});
