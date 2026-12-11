import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Text, View, useWindowDimensions } from 'react-native';

import { Figure } from '@/components/Figure';
import { PieceIcon } from '@/components/PieceIcon';
import { LevelCelebration } from '@/components/LevelCelebration';
import { Body, Button, Card, Chip, Practice, Screen, Title } from '@/components/ui';
import type { Level } from '@/logic/celebrations';
import { stillFor } from '@/logic/celebrations';
import { LEVEL_FIGURES, figureForSwipe, figureForTemplate } from '@/logic/figures';
import { ABOUT_QUESTIONS, LEVEL_AFFIRMATIONS, MAX_STYLE_PICKS, SOURCES, STYLES } from '@/logic/catalog';
import { suggestedStyles, swipeFeed, templateChoices } from '@/logic/logic';
import type { Slot, StyleTemplate, SwipeOutfit } from '@/logic/types';
import { useStyle } from '@/state/store';
import { font, space, usePalette } from '@/state/theme';

type Step = 'shoot' | 'about' | 'swipe' | 'cards' | 'reveal';

/** The order the pieces of an outfit are shown in. */
const SLOTS: Slot[] = ['jacket', 'tee', 'bottom', 'belt', 'shoes', 'watch'];

/** The swipe game asks one thing of every outfit, in Daniel's words. */
const SWIPE_PROMPT = 'Would you wear this?';

export default function LevelUp() {
  const p = usePalette();
  const { width } = useWindowDimensions();
  const levelTwo = useStyle((s) => s.levelTwo);
  const unlockLevelTwo = useStyle((s) => s.unlockLevelTwo);
  const setAbout = useStyle((s) => s.setAbout);
  const setStyles = useStyle((s) => s.setStyles);
  const swipe = useStyle((s) => s.swipe);
  const resetSwipes = useStyle((s) => s.resetSwipes);
  const chooseTemplate = useStyle((s) => s.chooseTemplate);

  const [step, setStep] = useState<Step>(levelTwo.unlocked ? 'about' : 'shoot');
  const [page, setPage] = useState(0);
  const [swipeIndex, setSwipeIndex] = useState(0);
  const [chosen, setChosen] = useState<StyleTemplate | null>(null);
  // The level-up video plays first; level one's when he arrives here, level two's when he picks his first style.
  const [celebrating, setCelebrating] = useState<Level | null>(levelTwo.unlocked ? null : 1);
  const dressAfterVideo = useRef<StyleTemplate | null>(null);

  // Level one is done: a buzz once the video has settled into the background.
  useEffect(() => {
    if (step !== 'shoot' || celebrating) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [step, celebrating]);

  const feed = useMemo(() => swipeFeed(levelTwo.about, levelTwo.styles), [levelTwo.about, levelTwo.styles]);
  const cards = templateChoices(levelTwo.styles, levelTwo.likes);
  const pages = ABOUT_QUESTIONS.length + 1; // the questions, then the style picks
  const q = ABOUT_QUESTIONS[page];

  const startSwipes = () => {
    resetSwipes();
    setSwipeIndex(0);
    setStep('swipe');
  };

  const onSwiped = (o: SwipeOutfit, like: boolean) => {
    swipe(o.id, like);
    Haptics.selectionAsync().catch(() => {});
    if (swipeIndex + 1 < feed.length) setSwipeIndex(swipeIndex + 1);
    else setStep('cards');
  };

  const pick = (t: StyleTemplate) => {
    setChosen(t);
    setStep('reveal');
    if (!levelTwo.templateId) {
      // First style picked: level two is done, so its celebration plays before he's dressed.
      dressAfterVideo.current = t;
      setCelebrating(2);
      return;
    }
    dress(t);
  };

  const dress = (t: StyleTemplate) => {
    chooseTemplate(t.id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };

  const celebrationDone = () => {
    setCelebrating(null);
    const t = dressAfterVideo.current;
    dressAfterVideo.current = null;
    if (t) dress(t);
  };

  const liked = levelTwo.likes.length;

  return (
    // Behind the screen: the last frame of the video he just watched, so the video settles into it.
    <Screen background={stillFor(celebrating ?? (levelTwo.templateId ? 2 : 1))} hidden={celebrating !== null}>
      <LevelCelebration level={celebrating} onDone={celebrationDone} />

      {step === 'shoot' && (
        <>
          <Figure source={LEVEL_FIGURES[1]} height={260} />
          <Text style={{ color: p.accent, fontSize: font.hero, fontWeight: '800', lineHeight: 40 }}>{LEVEL_AFFIRMATIONS[1].title}</Text>
          <Text style={{ color: p.text, fontSize: font.lg, lineHeight: 28 }}>{LEVEL_AFFIRMATIONS[1].line}</Text>
          <Body muted>All your staples are in. That is a full foundation wardrobe.</Body>
          <Body muted>
            Level two is your basic outfit wardrobe: an outfit for every part of your life. First a few quick questions about you, then you
            swipe through whole outfits so the app learns your taste.
          </Body>
          <Button
            label="Unlock level two"
            onPress={() => {
              unlockLevelTwo();
              setStep('about');
            }}
          />
        </>
      )}

      {step === 'about' && (
        <>
          <Text style={{ color: p.textMuted }}>
            Tell us about you · {page + 1} of {pages}
          </Text>

          {q && (
            <>
              <Title>{q.prompt}</Title>
              {q.pick && q.pick > 1 && <Body muted>Pick up to {q.pick}.</Body>}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
                {q.options.map((o) => {
                  const current = levelTwo.about[q.id] ?? [];
                  const selected = current.includes(o.id);
                  return (
                    <Chip
                      key={o.id}
                      label={o.label}
                      selected={selected}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        const max = q.pick ?? 1;
                        if (max === 1) {
                          setAbout(q.id, [o.id]);
                          setTimeout(() => setPage(page + 1), 250);
                        } else if (selected) {
                          setAbout(q.id, current.filter((id) => id !== o.id));
                        } else if (current.length < max) {
                          setAbout(q.id, [...current, o.id]);
                        }
                      }}
                    />
                  );
                })}
              </View>
              {(q.pick ?? 1) > 1 && <Button label="Next" disabled={(levelTwo.about[q.id] ?? []).length === 0} onPress={() => setPage(page + 1)} />}
            </>
          )}

          {!q && (
            <>
              <Title>Which styles feel like you?</Title>
              <Body muted>
                Pick up to {MAX_STYLE_PICKS}. These are styles men actually wear, from classic to street; high fashion is left out. The ones your
                answers point to come first.
              </Body>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
                {suggestedStyles(levelTwo.about).map(({ style, suggested }) => {
                  const selected = levelTwo.styles.includes(style.id);
                  return (
                    <Chip
                      key={style.id}
                      label={suggested ? `★ ${style.name}` : style.name}
                      selected={selected}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        if (selected) setStyles(levelTwo.styles.filter((id) => id !== style.id));
                        else if (levelTwo.styles.length < MAX_STYLE_PICKS) setStyles([...levelTwo.styles, style.id]);
                      }}
                    />
                  );
                })}
              </View>
              <Text style={{ color: p.textMuted, fontSize: 12 }}>★ suggested from your answers</Text>
              {levelTwo.styles.map((id) => {
                const s = STYLES.find((x) => x.id === id);
                return s ? (
                  <Body key={id}>
                    <Text style={{ fontWeight: '700' }}>{s.name}:</Text> {s.blurb}
                  </Body>
                ) : null;
              })}
              <Button label="Show me outfits" disabled={levelTwo.styles.length === 0} onPress={startSwipes} />
            </>
          )}

          {page > 0 && <Button label="Back" kind="secondary" onPress={() => setPage(page - 1)} />}
        </>
      )}

      {step === 'swipe' && feed[swipeIndex] && (
        <>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: p.textMuted }}>
              Outfit {swipeIndex + 1} of {feed.length}
            </Text>
            <Practice text="Example outfits" />
          </View>
          <SwipeCard key={feed[swipeIndex].id} outfit={feed[swipeIndex]} width={width} onDone={(like) => onSwiped(feed[swipeIndex], like)} />
        </>
      )}

      {step === 'cards' && (
        <>
          <Title>Three styles that fit you</Title>
          <Body muted>
            From your answers and the {liked} outfit{liked === 1 ? '' : 's'} you said you&apos;d wear. Each one is drawn from someone whose style you
            follow. Pick the one that feels most like you.
          </Body>
          {cards.map((t) => {
            const figure = figureForTemplate(t.id);
            return (
            <Card key={t.id} onPress={() => pick(t)}>
              {figure && <Figure source={figure} height={180} />}
              <Text style={{ color: p.text, fontSize: font.lg, fontWeight: '700' }}>{t.name}</Text>
              <Text style={{ color: p.textMuted, fontSize: 12 }}>From {SOURCES[t.source].author}</Text>
              <Body>{t.summary}</Body>
              <Body muted>• {t.principles[0]}</Body>
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
                {Object.values(t.outfit).map((c, i) => (
                  <View key={i} style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: c, borderWidth: 1, borderColor: p.surfaceRaised }} />
                ))}
              </View>
            </Card>
            );
          })}
          <Button label="Swipe again" kind="secondary" onPress={startSwipes} />
          <Button
            label="Change my answers"
            kind="secondary"
            onPress={() => {
              setPage(0);
              setStep('about');
            }}
          />
        </>
      )}

      {step === 'reveal' && chosen && (
        <>
          <Figure source={figureForTemplate(chosen.id) ?? LEVEL_FIGURES[2]} height={260} />
          <Text style={{ color: p.accent, fontSize: font.xl, fontWeight: '800' }}>{LEVEL_AFFIRMATIONS[2].title}</Text>
          <Body>{LEVEL_AFFIRMATIONS[2].line}</Body>
          <Title>{chosen.name}</Title>
          <Body>{chosen.summary}</Body>
          {chosen.principles.map((r) => (
            <Body key={r} muted>
              • {r}
            </Body>
          ))}
          <Card>
            <Practice text="Coming later" />
            <Body muted>Building the level two outfits from what you own comes in a later version.</Body>
          </Card>
          <Button label="Done" onPress={() => router.replace('/home')} />
        </>
      )}
    </Screen>
  );
}

/** One whole outfit. Drag right for yes, left for no, or use the buttons. */
function SwipeCard({ outfit, width, onDone }: { outfit: SwipeOutfit; width: number; onDone: (like: boolean) => void }) {
  const p = usePalette();
  const figure = figureForSwipe(outfit.id);
  const x = useRef(new Animated.Value(0)).current;
  const done = useRef(false);

  const finish = (like: boolean) => {
    if (done.current) return;
    done.current = true;
    Animated.timing(x, { toValue: like ? width * 1.2 : -width * 1.2, duration: 220, useNativeDriver: true }).start(() => onDone(like));
  };
  const finishRef = useRef(finish);
  finishRef.current = finish;

  const responder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderMove: (_, g) => x.setValue(g.dx),
        onPanResponderRelease: (_, g) => {
          if (g.dx > 100) finishRef.current(true);
          else if (g.dx < -100) finishRef.current(false);
          else Animated.spring(x, { toValue: 0, useNativeDriver: true }).start();
        },
      }),
    [x],
  );

  const rotate = x.interpolate({ inputRange: [-200, 0, 200], outputRange: ['-12deg', '0deg', '12deg'] });
  const yes = x.interpolate({ inputRange: [0, 100], outputRange: [0, 1], extrapolate: 'clamp' });
  const no = x.interpolate({ inputRange: [-100, 0], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <>
      <Animated.View {...responder.panHandlers} style={{ transform: [{ translateX: x }, { rotate }] }}>
        <Card style={{ alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch' }}>
            <Animated.Text style={{ opacity: no, color: p.textMuted, fontWeight: '800' }}>NO</Animated.Text>
            <Animated.Text style={{ opacity: yes, color: p.accent, fontWeight: '800' }}>YES</Animated.Text>
          </View>
          <Text style={{ color: p.accent, fontSize: font.xl, fontWeight: '800' }}>{SWIPE_PROMPT}</Text>
          {figure ? (
            <Figure source={figure} height={240} style={{ marginVertical: space.sm }} />
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.md, paddingVertical: space.sm }}>
              {SLOTS.filter((slot) => outfit.outfit[slot]).map((slot) => (
                <PieceIcon key={slot} slot={slot} colour={outfit.outfit[slot] as string} outline={p.textMuted} size={56} />
              ))}
            </View>
          )}
          <Text style={{ color: p.text, fontSize: font.lg, fontWeight: '700' }}>{outfit.name}</Text>
          <Body center muted>
            {outfit.pieces.join(' · ')}
          </Body>
        </Card>
      </Animated.View>
      <View style={{ flexDirection: 'row', gap: space.sm }}>
        <View style={{ flex: 1 }}>
          <Button label="No" kind="secondary" onPress={() => finish(false)} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="Yes" onPress={() => finish(true)} />
        </View>
      </View>
    </>
  );
}
