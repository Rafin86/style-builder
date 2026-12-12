import { useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  Animated,
  Image,
  PanResponder,
  Pressable,
  Switch,
  Text,
  View,
} from "react-native";

import { pieceById } from "@/logic/catalog";
import { learn, nextItem, swipeKind, worksIn } from "@/logic/logic";
import type { ShopItem, SwipeKind } from "@/logic/types";
import { useStore } from "@/state/store";
import { SERIF, useTheme } from "@/state/theme";

import { PIECE_IMAGE } from "./images";
import { GradientHeart, Label } from "./ui";

const NOTE: Record<SwipeKind, string> = {
  wish: "Added to your wish list",
  saved: "Saved. The app learns your taste from these",
  pricey: "Too pricey: here is something cheaper",
  nope: "Got it: trying another colour or style",
};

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
      }),
    [s.seen, s.owned, s.topPrices, s.taste, last, overBudget, onlyPiece],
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

  const decide = (kind: SwipeKind) => {
    const it = itemRef.current;
    if (!it) return;
    const st = useStore.getState();
    st.set({ taste: learn(st.taste, it, kind) });
    st.swipe(
      it.id,
      kind === "wish" ? "wish" : kind === "saved" ? "saved" : null,
    );
    setLast({ item: it, kind });
    setNote(NOTE[kind]);
    pos.setValue({ x: 0, y: 0 });
  };
  const fling = (kind: SwipeKind) => {
    const dir = kind === "wish" || kind === "saved" ? 1 : -1;
    Animated.timing(pos, {
      toValue: {
        x: dir * 600,
        y: kind === "wish" || kind === "pricey" ? -120 : 120,
      },
      duration: 220,
      useNativeDriver: false,
    }).start(() => decide(kind));
  };
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 6,
      onPanResponderMove: Animated.event([null, { dx: pos.x, dy: pos.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, g) => {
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

  const corner = (text: string, place: object, heart?: boolean) => (
    <View
      style={[
        {
          position: "absolute",
          backgroundColor: t.a1soft,
          borderRadius: 12,
          paddingVertical: 4,
          paddingHorizontal: 9,
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
        },
        place,
      ]}
    >
      {heart ? <GradientHeart size={12} /> : null}
      <Text
        style={{
          color: t.a1,
          fontSize: 10,
          fontWeight: "700",
          letterSpacing: 0.4,
        }}
      >
        {text}
      </Text>
    </View>
  );

  return (
    <View style={{ flex: 1, paddingHorizontal: 20, gap: 10 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Label>Swipe to window shop</Label>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Text style={{ color: t.mute, fontSize: 11 }}>Out of budget</Text>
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
            <Image
              source={PIECE_IMAGE[item.pieceId]}
              style={{ flex: 1, width: "100%" }}
              resizeMode="contain"
            />
            {corner("Wish list", { top: 12, right: 12 }, true)}
            {corner("Too pricey", { top: 12, left: 12 })}
            {corner("I like this", { bottom: 104, right: 12 })}
            {corner("Don't love it", { bottom: 104, left: 12 })}
            <View style={{ backgroundColor: t.bg, padding: 14, gap: 2 }}>
              <Text style={{ fontFamily: SERIF, fontSize: 21, color: t.ink }}>
                {item.name}
              </Text>
              <Text style={{ color: t.ink, fontSize: 15 }}>
                ${item.price}
                {item.price > (s.topPrices[item.pieceId] ?? 0) ? (
                  <Text style={{ color: t.a2 }}> · save up for this one</Text>
                ) : null}
              </Text>
              <Text style={{ color: t.mute, fontSize: 12 }}>
                {item.colour} · {item.fit} fit · works in{" "}
                {worksIn(item.pieceId, s.owned)} outfits · example image, not a
                real product
              </Text>
            </View>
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
          <Pressable onPress={() => s.set({ seen: [] })}>
            <Text style={{ color: t.a1, fontSize: 14, fontWeight: "600" }}>
              Start over
            </Text>
          </Pressable>
        </View>
      )}
      <Text
        style={{
          color: t.mute,
          fontSize: 12,
          minHeight: 16,
          textAlign: "center",
        }}
      >
        {note ||
          "Swipe right for yes, left for no. Start near the top or the bottom of the card."}
      </Text>
      {item ? (
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            paddingBottom: 8,
          }}
        >
          {(["pricey", "nope", "saved", "wish"] as SwipeKind[]).map((k) => (
            <Pressable
              key={k}
              onPress={() => fling(k)}
              style={{ paddingVertical: 6, paddingHorizontal: 4 }}
            >
              <Text
                style={{
                  color: t.mute,
                  fontSize: 10,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                }}
              >
                {k === "pricey"
                  ? "Too pricey"
                  : k === "nope"
                    ? "Not for me"
                    : k === "saved"
                      ? "Like"
                      : "Wish"}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}
