import * as Haptics from 'expo-haptics';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar, type AvatarHandle, outfitFrom } from '@/components/Avatar';
import { Body, Button, Card, Practice, Screen, Title } from '@/components/ui';
import { LEVEL_ONE, LEVEL_ONE_RULES, MOVE_CAPTION, SOURCES, TEMPLATES } from '@/logic/catalog';
import { affirmationFor, formatMoney, itemById, levelGroups, levelProgress, outfitStatus, pickStoreAlert } from '@/logic/logic';
import type { Slot, SourceId, StoreAlert } from '@/logic/types';
import { useStyle } from '@/state/store';
import { font, radius, space, usePalette } from '@/state/theme';

export default function Home() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const avatar = useRef<AvatarHandle>(null);
  const owned = useStyle((s) => s.owned);
  const budget = useStyle((s) => s.budget);
  const pendingWin = useStyle((s) => s.pendingWin);
  const clearWin = useStyle((s) => s.clearWin);
  const alert = useStyle((s) => s.alert);
  const setAlert = useStyle((s) => s.setAlert);
  const levelTwo = useStyle((s) => s.levelTwo);
  const resetPractice = useStyle((s) => s.resetPractice);

  const [caption, setCaption] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<Slot | null>(null);
  const [banner, setBanner] = useState<StoreAlert | null>(null);
  const bannerY = useRef(new Animated.Value(-160)).current;

  const progress = levelProgress(owned);
  const template = TEMPLATES.find((t) => t.id === levelTwo.templateId);
  const outfit = template
    ? (Object.fromEntries(Object.entries(template.outfit).map(([slot, colour]) => [slot, { state: 'owned', colour }])) as ReturnType<typeof outfitFrom>)
    : outfitFrom(owned, LEVEL_ONE);

  const celebrate = useCallback(async (itemId: string) => {
    const item = itemById(itemId);
    if (!item) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setHighlight(item.slot);
    setCaption(`${item.name}: ${MOVE_CAPTION[item.move]}`);
    await avatar.current?.doMove(item.move);
    setHighlight(null);
    setTimeout(() => setCaption(null), 1200);
  }, []);

  // A piece just went solid: he shows it off.
  useFocusEffect(
    useCallback(() => {
      if (!pendingWin) return;
      const id = setTimeout(() => {
        celebrate(pendingWin.itemId);
        clearWin();
      }, 500);
      return () => clearTimeout(id);
    }, [pendingWin, celebrate, clearWin]),
  );

  useEffect(() => {
    if (!banner) return;
    Animated.spring(bannerY, { toValue: 0, useNativeDriver: true }).start();
    const id = setTimeout(() => {
      Animated.timing(bannerY, { toValue: -160, duration: 300, useNativeDriver: true }).start();
      setAlert(banner);
      setBanner(null);
    }, 4200);
    return () => clearTimeout(id);
  }, [banner]); // eslint-disable-line react-hooks/exhaustive-deps

  const openShop = (itemId: string, productId?: string) =>
    router.push({ pathname: '/shop/[item]', params: productId ? { item: itemId, product: productId } : { item: itemId } });

  const onSlotPress = (slot: Slot) => {
    if (template) return;
    // A solid piece shows off the last one he owns there; a see-through one opens the first missing piece.
    const inSlot = LEVEL_ONE.filter((i) => i.slot === slot);
    const ownedHere = inSlot.filter((i) => owned[i.id]);
    if (ownedHere.length > 0) {
      celebrate(ownedHere[ownedHere.length - 1].id);
      return;
    }
    const target = (alert && inSlot.find((i) => i.id === alert.itemId)) || inSlot[0];
    if (target) openShop(target.id, alert?.itemId === target.id ? alert.product.id : undefined);
  };

  const practiceAlert = () => {
    const a = pickStoreAlert(owned, budget);
    if (!a) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    setBanner(a);
  };

  const alertItem = alert ? itemById(alert.itemId) : undefined;
  const canAlert = !template && Boolean(pickStoreAlert(owned, budget));

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Text style={{ color: p.accent, fontSize: font.md, fontStyle: 'italic' }}>{affirmationFor(new Date())}</Text>
        <View style={styles.header}>
          <Title>{template ? `Level 2 · ${template.name}` : 'Level 1 · The foundation'}</Title>
          {!template && (
            <>
              <View style={[styles.track, { backgroundColor: p.surfaceRaised }]}>
                <View style={[styles.fill, { backgroundColor: p.accent, width: `${(progress.owned / progress.total) * 100}%` }]} />
              </View>
              <Body muted>
                {progress.owned} of {progress.total} pieces · budget {formatMoney(budget.perPiece)} a piece
              </Body>
            </>
          )}
        </View>

        <View style={{ alignItems: 'center' }}>
          <Avatar
            ref={avatar}
            palette={p}
            outfit={outfit}
            size={Math.min(width * 0.5, 200)}
            idle
            pulseSlot={highlight ?? alertItem?.slot ?? null}
            onSlotPress={onSlotPress}
          />
          <Text style={{ color: p.textMuted, minHeight: 20, fontSize: font.sm }}>{caption ?? (template ? '' : 'Tap a see-through piece to shop for it')}</Text>
        </View>

        {alert && alertItem && (
          <Card style={{ borderColor: p.accent }}>
            <Practice text="Practice alert" />
            <Body>
              {alertItem.name} in stock at {alert.product.store}, {alert.distanceMi} mi away
            </Body>
            <Body muted>
              {alert.product.name}, {formatMoney(alert.product.price)}, within your budget.
            </Body>
            <View style={{ flexDirection: 'row', gap: space.sm }}>
              <View style={{ flex: 1 }}>
                <Button label="Show me" onPress={() => openShop(alert.itemId, alert.product.id)} />
              </View>
              <View style={{ flex: 1 }}>
                <Button label="Dismiss" kind="secondary" onPress={() => setAlert(null)} />
              </View>
            </View>
          </Card>
        )}

        {template ? (
          <>
            <Card>
              <Body>{template.summary}</Body>
              <Text style={{ color: p.textMuted, fontSize: 12 }}>Drawn from {SOURCES[template.source].author}</Text>
              {template.principles.map((r) => (
                <Body key={r} muted>
                  • {r}
                </Body>
              ))}
              <Body>Pieces this style builds toward:</Body>
              {template.keyPieces.map((k) => (
                <Body key={k}>• {k}</Body>
              ))}
            </Card>
            <Body muted>Level two shopping arrives in a later version. You can switch styles any time.</Body>
            <Button label="Switch style" kind="secondary" onPress={() => router.push('/levelup')} />
          </>
        ) : (
          <>
            <Card>
              <Body>The level one rules</Body>
              {LEVEL_ONE_RULES.map((r) => (
                <Body key={r.rule} muted>
                  • {r.rule}
                </Body>
              ))}
            </Card>

            {levelGroups().map(({ group, items }) => (
              <View key={group} style={{ gap: space.sm }}>
                <Text style={[styles.groupLabel, { color: p.textMuted }]}>{group.toUpperCase()}</Text>
                {items.map((i) => {
                  const have = Boolean(owned[i.id]);
                  return (
                    <Pressable key={i.id} onPress={() => (have ? celebrate(i.id) : openShop(i.id))}>
                      <View style={[styles.item, { backgroundColor: p.surface, borderColor: alert?.itemId === i.id ? p.accent : p.surfaceRaised }]}>
                        <View style={[styles.swatch, have ? { backgroundColor: owned[i.id] } : { borderColor: p.textMuted, borderStyle: 'dashed', borderWidth: 1.5 }]} />
                        <View style={{ flex: 1 }}>
                          <Body>{i.name}</Body>
                          <Body muted>{have ? 'You have this' : 'Missing: tap to shop'}</Body>
                          <Text style={{ color: p.textMuted, fontSize: 12 }}>From {authors(i.sources)}</Text>
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            ))}

            <Card>
              <Body>Kevin Samuels&apos; four basic outfits</Body>
              <Body muted>Every man needs these four, whatever his budget. Each one fills in as you collect its pieces.</Body>
              {outfitStatus(owned).map(({ outfit: o, have, total, complete }) => (
                <View key={o.id} style={styles.outfitRow}>
                  <View style={{ flex: 1 }}>
                    <Body>{o.name}</Body>
                    <Text style={{ color: p.textMuted, fontSize: 12 }}>{o.when}</Text>
                  </View>
                  <Text style={{ color: complete ? p.accent : p.textMuted, fontWeight: '700' }}>{complete ? 'Ready' : `${have} of ${total}`}</Text>
                </View>
              ))}
            </Card>

            {progress.complete ? (
              <Button label="Unlock level two" onPress={() => router.push('/levelup')} />
            ) : (
              <Card>
                <Practice />
                <Body>Nearby-store alert</Body>
                <Body muted>Pretend you just walked past a store that has a missing piece in stock and in budget.</Body>
                <Button label="Try a practice store alert" kind="secondary" disabled={!canAlert || Boolean(banner)} onPress={practiceAlert} />
              </Card>
            )}
          </>
        )}

        <Card>
          <Text style={[styles.groupLabel, { color: p.accent, marginTop: 0 }]}>PRO</Text>
          <Body muted>Try colours on him, use the AI photo tools, and keep your progress across phones.</Body>
          <Button label="Colour studio" onPress={() => router.push('/studio')} />
          <Button label="Style lab: AI photo tools" kind="secondary" onPress={() => router.push('/lab')} />
          <Button label="Your account" kind="secondary" onPress={() => router.push('/account')} />
        </Card>

        <Button label="Add what you already have" kind="secondary" onPress={() => router.push('/closet')} />
        <Button
          label="Start the practice over"
          kind="secondary"
          onPress={() => {
            resetPractice();
            router.replace('/onboarding');
          }}
        />
      </Screen>

      {banner && (
        <Animated.View style={[styles.banner, { top: insets.top + 8, backgroundColor: p.surfaceRaised, borderColor: p.accent, transform: [{ translateY: bannerY }] }]}>
          <Pressable
            onPress={() => {
              setAlert(banner);
              setBanner(null);
              openShop(banner.itemId, banner.product.id);
            }}>
            <Text style={{ color: p.textMuted, fontSize: 12 }}>STYLE BUILDER PRO · PRACTICE · now</Text>
            <Text style={{ color: p.text, fontSize: font.md, fontWeight: '700' }}>{itemById(banner.itemId)?.name} nearby</Text>
            <Text style={{ color: p.text }}>
              In stock at {banner.product.store}, {banner.distanceMi} mi away, {formatMoney(banner.product.price)}. Fits your budget.
            </Text>
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

/** "Courtney Ryan and Kevin Samuels" from a list of sources, without repeats. */
function authors(ids: SourceId[]): string {
  const names = [...new Set(ids.map((id) => SOURCES[id].author))];
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
}

const styles = StyleSheet.create({
  header: { gap: space.sm },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1.5 },
  swatch: { width: 28, height: 28, borderRadius: 14 },
  groupLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 1, marginTop: space.sm },
  outfitRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 4 },
  banner: { position: 'absolute', left: 12, right: 12, borderRadius: radius.md, borderWidth: 1.5, padding: space.md, gap: 2 },
});
