import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  Animated,
  Image,
  PanResponder,
  Switch,
  Text,
  View,
} from "react-native";

import { pieceById } from "@/logic/catalog";
import { learn, nextItem, swipeKind, whyItWorks } from "@/logic/logic";
import type { ShopItem, SwipeKind } from "@/logic/types";
import { useFeed } from "@/logic/feed";
import type { ReactionName } from "@/logic/rig";
import { useFx } from "@/state/fx";
import { useStore } from "@/state/store";
import { SERIF, useTheme } from "@/state/theme";

import { PHOTO_COLOUR, PIECE_IMAGE, photoBg } from "./images";
import { Mascot } from "./Mascot";
import { SwipeTutorial } from "./SwipeTutorial";
import { Tap } from './Tap';

const NOTE: Record<SwipeKind, string> = {
  wish: "Added to your wish list",
  saved: "Saved. The app learns your taste from these",
  pricey: "Too pricey: here is something cheaper",
  nope: "Got it: trying another colour or style",
};

/** One faint label in a corner of the card: where to start and which way to swipe. */
function SwipeHint({ text, style }: { text: string; style: object }) {
  return (
    <View
      style={[
        {
          position: "absolute",
          backgroundColor: "rgba(20,20,20,0.55)",
          paddingHorizontal: 10,
          paddingVertical: 5,
          borderRadius: 14,
        },
        style,
      ]}
    >
      <Text style={{ color: "#fff", fontSize: 12, fontWeight: "600" }}>{text}</Text>
    </View>
  );
}


const TIER = { budget: "budget pick", mid: "mid-range", premium: "premium" } as const;

/** What the listing says about fit: measurements rank first, then a named fit, then plain sizes. */
function fitLine(item: ShopItem): string {
  if (item.fitInfo === "chart") return `${item.fit} fit · size chart with garment measurements`;
  if (item.fitInfo === "named") return `${item.fit} fit`;
  const sizes = item.sizes?.length ? `${item.sizes[0]} to ${item.sizes[item.sizes.length - 1]}` : "standard sizes";
  return `${sizes} only, no fit details`;
}

export function SwipeGame({
  onlyPiece,
  onClearPiece,
}: {
  onlyPiece?: string;
  onClearPiece?: () => void;
}) {
  const t = useTheme();
  const s = useStore();
  const [overBudget, setOverBudget] = useState(false);
  const [last, setLast] = useState<
    { item: ShopItem; kind: SwipeKind } | undefined
  >();
  const [note, setNote] = useState("");
  const [nod, setNod] = useState<{ n: number; reaction: ReactionName }>({ n: 0, reaction: "nod" });
  const feed = useFeed((f) => f.version);
  const item = useMemo(
    () =>
      nextItem({
        seen: new Set(s.seen),
        owned: s.owned,
        topPrices: s.topPrices,
        taste: s.taste,
        last,
        overBudget,
        onlyPiece,
        palette: s.palette?.colours,
        avoid: s.palette?.avoid,
      }),
    // feed: a newer catalogue arrived, so pick again from it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s.seen, s.owned, s.topPrices, s.taste, last, overBudget, onlyPiece, s.palette, feed],
  );
  const pos = useRef(new Animated.ValueXY()).current;
  const box = useRef<ComponentRef<typeof View>>(null);
  const cardTop = useRef(0);
  const cardH = useRef(400);
  const measure = () =>
    box.current?.measureInWindow((_x, y, _w, h) => {
      cardTop.current = y;
      cardH.current = h;
    });
  const itemRef = useRef<ShopItem | null>(null);
  itemRef.current = item;

  /** True once this swipe's points have gone out. */
  const rewarded = useRef(false);
  const decide = (kind: SwipeKind) => {
    const it = itemRef.current;
    if (!it) return;
    const st = useStore.getState();
    st.set({ taste: learn(st.taste, it, kind) });
    st.swipe(
      it,
      kind === "wish" ? "wish" : kind === "saved" ? "saved" : null,
      false,
    );
    // The points normally land as the card leaves the screen (see fling); this catches a swipe that never got there.
    if (!rewarded.current) st.award("swipe");
    setLast({ item: it, kind });
    setNote(NOTE[kind]);
    pos.setValue({ x: 0, y: 0 });
  };
  const fling = (kind: SwipeKind) => {
    const dir = kind === "wish" || kind === "saved" ? 1 : -1;
    // The reward (points, chime, buzz and a nod from the robot) fires the moment his finger lets go,
    // so it lands well inside 100 ms of the swipe. The card then flies off quickly.
    rewarded.current = true;
    useStore.getState().award("swipe");
    setNod((n) => ({ n: n.n + 1, reaction: "nod" }));
    Animated.timing(pos, {
      toValue: {
        x: dir * 600,
        y: kind === "wish" || kind === "pricey" ? -120 : 120,
      },
      duration: 180,
      useNativeDriver: false,
    }).start(() => decide(kind));
  };
  // A bonus swipe gets the big jump instead of the nod.
  useEffect(
    () =>
      useFx.subscribe(({ fx }) => {
        if (fx?.action === "swipe" && fx.bonus) setNod((n) => ({ n: n.n + 1, reaction: "levelUp" }));
      }),
    [],
  );
  // Faint hints: fade in while a finger is on the card, out on release.
  const hint = useRef(new Animated.Value(0)).current;
  const hintsOn = useRef(s.swipeHints);
  hintsOn.current = s.swipeHints;
  const showHints = (on: boolean) => {
    if (on && !hintsOn.current) return;
    Animated.timing(hint, { toValue: on ? 1 : 0, duration: on ? 160 : 260, useNativeDriver: true }).start();
  };
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => showHints(true),
      onPanResponderTerminate: () => {
        showHints(false);
        Animated.spring(pos, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
      },
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 6,
      onPanResponderMove: Animated.event([null, { dx: pos.x, dy: pos.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, g) => {
        showHints(false);
        if (Math.abs(g.dx) > 110)
          fling(swipeKind(g.dx, g.y0 < cardTop.current + cardH.current / 2));
        else
          Animated.spring(pos, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
          }).start();
      },
    }),
  ).current;
  const rotate = pos.x.interpolate({
    inputRange: [-300, 0, 300],
    outputRange: ["-12deg", "0deg", "12deg"],
  });

  return (
    <View style={{ flex: 1, paddingHorizontal: 20, gap: 10 }}>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          rowGap: 2,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Text
            onPress={() => s.set({ swipeHelpSeen: false })}
            accessibilityRole="button"
            style={{ color: t.a1, fontSize: 12, textDecorationLine: "underline" }}
          >
            How to play
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
            <Text style={{ color: t.mute, fontSize: 12 }}>Hints</Text>
            <Switch
              value={s.swipeHints}
              onValueChange={(v) => s.set({ swipeHints: v })}
              trackColor={{ true: t.a1 }}
              accessibilityLabel="Show faint swipe hints while you touch the card"
            />
          </View>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Text style={{ color: t.mute, fontSize: 12 }}>See out of budget items</Text>
          <Switch
            value={overBudget}
            onValueChange={setOverBudget}
            trackColor={{ true: t.a1 }}
          />
        </View>
      </View>
      {onlyPiece ? (
        <Text style={{ color: t.ink, fontSize: 13 }}>
          Shopping for: {pieceById(onlyPiece)?.name}
          {onClearPiece ? (
            <Text
              onPress={onClearPiece}
              style={{ color: t.mute, textDecorationLine: "underline" }}
            >
              {"  "}show everything
            </Text>
          ) : null}
        </Text>
      ) : null}
      {item ? (
        <View ref={box} onLayout={measure} style={{ flex: 1 }}>
          <Animated.View
            {...pan.panHandlers}
            accessible
            accessibilityLabel={`${item.name}, $${item.price}. Swipe to answer.`}
            accessibilityActions={[
              { name: "pricey", label: "Too pricey" },
              { name: "wish", label: "Wish list" },
              { name: "nope", label: "Don't love it" },
              { name: "saved", label: "I like this" },
            ]}
            onAccessibilityAction={(e) => fling(e.nativeEvent.actionName as SwipeKind)}
            style={{
              flex: 1,
              borderRadius: 4,
              backgroundColor: "#f3f2ef",
              overflow: "hidden",
              elevation: 4,
              shadowColor: "#000",
              shadowOpacity: 0.15,
              shadowRadius: 10,
              shadowOffset: { width: 0, height: 5 },
              transform: [
                { translateX: pos.x },
                { translateY: pos.y },
                { rotate },
              ],
            }}
          >
            <View style={{ flex: 1, backgroundColor: photoBg(item.pieceId) }}>
              <Image
                source={PIECE_IMAGE[item.pieceId]}
                style={{ width: "100%", height: "100%" }}
                resizeMode="contain"
              />
            </View>
            <View style={{ backgroundColor: t.bg, padding: 14, gap: 2 }}>
              {item.example ? (
                <Text style={{ color: t.mute, fontSize: 11, letterSpacing: 0.5 }}>
                  EXAMPLE ITEM{item.tier ? ` · ${TIER[item.tier]}` : ""}
                </Text>
              ) : null}
              <Text style={{ fontFamily: SERIF, fontSize: 21, color: t.ink }}>
                {item.name}
              </Text>
              <Text style={{ color: t.ink, fontSize: 15 }}>
                ${item.price}
                {item.price > (s.topPrices[item.pieceId] ?? 0) ? (
                  <Text style={{ color: t.a2 }}> · save up for this one</Text>
                ) : null}
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                {item.hex ? (
                  <View
                    accessibilityLabel={`Colour: ${item.colour}`}
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 7,
                      backgroundColor: item.hex,
                      borderWidth: 1,
                      borderColor: t.line,
                    }}
                  />
                ) : null}
                <Text style={{ color: t.ink, fontSize: 13, flexShrink: 1 }}>
                  {item.colour}
                  {PHOTO_COLOUR[item.pieceId] && PHOTO_COLOUR[item.pieceId] !== item.colour
                    ? ` (the photo shows ${PHOTO_COLOUR[item.pieceId]})`
                    : ""}
                </Text>
              </View>
              <Text style={{ color: t.ink, opacity: 0.75, fontSize: 12, lineHeight: 17 }}>
                {whyItWorks(item, {
                  paletteName: s.palette?.name,
                  palette: s.palette?.colours,
                  avoid: s.palette?.avoid,
                  topPrice: s.topPrices[item.pieceId] ?? pieceById(item.pieceId)?.suggestedTop,
                  owned: s.owned,
                  taste: s.taste,
                })}
              </Text>
              <Text style={{ color: t.mute, fontSize: 12 }}>
                {fitLine(item)}
                {item.example ? " · example photo, not a real product" : ""}
              </Text>
            </View>
          </Animated.View>
          <Animated.View
            pointerEvents="none"
            importantForAccessibility="no-hide-descendants"
            style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, opacity: hint }}
          >
            <SwipeHint text="Too pricey" style={{ top: 12, left: 10 }} />
            <SwipeHint text="Wish list" style={{ top: 12, right: 10 }} />
            <SwipeHint text="Don't love it" style={{ bottom: 12, left: 10 }} />
            <SwipeHint text="I like this" style={{ bottom: 12, right: 10 }} />
            <View
              style={{
                position: "absolute",
                left: 24,
                right: 24,
                top: "50%",
                borderTopWidth: 1,
                borderStyle: "dashed",
                borderColor: "rgba(20,20,20,0.35)",
              }}
            />
          </Animated.View>
        </View>
      ) : (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <Text
            style={{
              fontFamily: SERIF,
              fontSize: 22,
              color: t.ink,
              textAlign: "center",
            }}
          >
            You&apos;ve seen everything in the example store
          </Text>
          <Tap onPress={() => s.set({ seen: [] })}>
            <Text style={{ color: t.a1, fontSize: 14, fontWeight: "600" }}>
              Start over
            </Text>
          </Tap>
        </View>
      )}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 16 }}>
        {s.rigMascot ? <Mascot size={48} reaction={nod.n ? nod.reaction : "idle"} play={nod.n} /> : null}
        <Text
          style={{
            color: t.mute,
            fontSize: 12,
            minHeight: 16,
            textAlign: "center",
            flexShrink: 1,
          }}
        >
          {note}
        </Text>
      </View>
      {item && !s.swipeHelpSeen ? (
        <SwipeTutorial onClose={() => s.set({ swipeHelpSeen: true })} />
      ) : null}
    </View>
  );
}
