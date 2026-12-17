import { useRef, useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';

import { PIECE_IMAGE } from '@/components/images';
import { Button, Hint, Label, Screen } from '@/components/ui';
import { LEVEL_ONE, pieceById } from '@/logic/catalog';
import type { Category } from '@/logic/types';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';
import { PopIn, Tap } from '@/components/Tap';
import { go } from '@/components/Iris';

type Slots = { top?: string; bottom?: string; shoes?: string; extras: string[] };

export default function Build() {
  const t = useTheme();
  const owned = useStore((s) => s.owned);
  const addOutfit = useStore((s) => s.addOutfit);
  const [slots, setSlots] = useState<Slots>({ extras: [] });
  const [msg, setMsg] = useState('');
  const lastTap = useRef<{ id: string; at: number } | null>(null);
  const pieces = LEVEL_ONE.filter((p) => owned[p.id]);

  const img = (id: string) => {
    const o = owned[id];
    return o && o !== 'yes' ? { uri: o } : PIECE_IMAGE[id];
  };
  const tap = (id: string, now: number) => {
    const double = lastTap.current?.id === id && now - lastTap.current.at < 320;
    lastTap.current = { id, at: now };
    const cat = pieceById(id)?.category as Category;
    setSlots((s) => {
      if (double || cat === 'extra') {
        if (s.extras.includes(id)) return s;
        const clean = { ...s, top: s.top === id ? undefined : s.top, bottom: s.bottom === id ? undefined : s.bottom, shoes: s.shoes === id ? undefined : s.shoes };
        return { ...clean, extras: [...s.extras, id] };
      }
      return { ...s, [cat]: s[cat as 'top' | 'bottom' | 'shoes'] === id ? undefined : id };
    });
    setMsg('');
  };
  const chosen = [slots.top, slots.bottom, slots.shoes, ...slots.extras].filter(Boolean) as string[];
  const complete = !!(slots.top && slots.bottom && slots.shoes);
  const save = (wear: boolean) => {
    addOutfit(chosen, wear);
    setMsg(wear ? 'Saved and marked as worn today' : 'Outfit saved');
    setSlots({ extras: [] });
  };
  const slot = (id: string | undefined, label: string, flex: number) => (
    <Tap
      onPress={() => id && setSlots((s) => ({ ...s, [pieceById(id)!.category]: undefined }))}
      style={{ flex, backgroundColor: t.surface, borderRadius: 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
      {id ? (
        <PopIn key={id} style={{ width: '100%', height: '100%' }}>
          <Image source={img(id)} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
        </PopIn>
      ) : (
        <Label>{label}</Label>
      )}
    </Tap>
  );

  return (
    <Screen>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 8, gap: 12 }}>
        <Text onPress={() => go.back()} style={{ color: t.mute, fontSize: 14 }}>
          ‹ Back
        </Text>
        <Text style={{ fontFamily: SERIF, fontSize: 28, color: t.ink }}>Build an outfit</Text>
        <View style={{ flex: 1, flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 2, gap: 8 }}>
            {slot(slots.top, 'Top', 3)}
            {slot(slots.bottom, 'Bottom', 4)}
            {slot(slots.shoes, 'Shoes', 2)}
          </View>
          {slots.extras.length ? (
            <View style={{ flex: 1, gap: 8 }}>
              {slots.extras.map((id) => (
                <Tap key={id} onPress={() => setSlots((s) => ({ ...s, extras: s.extras.filter((e) => e !== id) }))} style={{ flex: 1, backgroundColor: t.surface, borderRadius: 2, overflow: 'hidden', maxHeight: 140 }}>
                  <Image source={img(id)} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
                </Tap>
              ))}
            </View>
          ) : null}
        </View>
        <Hint text="Tap a piece to put it in the outfit. Double tap to add an extra piece beside it. Tap a piece in the outfit to take it out." />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }} style={{ flexGrow: 0 }}>
          {pieces.map((p) => {
            const inIt = chosen.includes(p.id);
            return (
              <Tap key={p.id} onPress={(e) => tap(p.id, e.nativeEvent.timestamp)} style={{ width: 66, gap: 3 }}>
                <View style={{ width: 66, height: 66, borderRadius: 2, borderWidth: 2, borderColor: inIt ? t.a1 : t.line, backgroundColor: '#f3f2ef', overflow: 'hidden' }}>
                  <Image source={img(p.id)} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
                </View>
                <Text numberOfLines={1} style={{ fontSize: 10, color: t.ink }}>
                  {p.name}
                </Text>
              </Tap>
            );
          })}
        </ScrollView>
        {msg ? <Text style={{ color: t.a1, fontSize: 13, textAlign: 'center' }}>{msg}</Text> : null}
        <View style={{ flexDirection: 'row', gap: 10, paddingBottom: 8 }}>
          <Button title="Save" outline disabled={!complete} onPress={() => save(false)} style={{ flex: 1, opacity: complete ? 1 : 0.4 }} />
          <Button title="Wear it" disabled={!complete} onPress={() => save(true)} style={{ flex: 1, opacity: complete ? 1 : 0.4 }} />
        </View>
      </View>
    </Screen>
  );
}
