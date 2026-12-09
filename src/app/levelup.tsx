import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';

import { Avatar, type AvatarHandle, type Outfit, outfitFrom } from '@/components/Avatar';
import { Body, Button, Card, Chip, Practice, Screen, Title } from '@/components/ui';
import { LEVEL_AFFIRMATIONS, LEVEL_ONE, QUESTIONS, SOURCES } from '@/logic/catalog';
import { templateChoices } from '@/logic/logic';
import type { StyleTemplate } from '@/logic/types';
import { useStyle } from '@/state/store';
import { font, space, usePalette } from '@/state/theme';

type Step = 'shoot' | 'questions' | 'cards' | 'reveal';

function templateOutfit(t: StyleTemplate): Outfit {
  return Object.fromEntries(Object.entries(t.outfit).map(([slot, colour]) => [slot, { state: 'owned', colour }])) as Outfit;
}

export default function LevelUp() {
  const p = usePalette();
  const { width } = useWindowDimensions();
  const avatar = useRef<AvatarHandle>(null);
  const owned = useStyle((s) => s.owned);
  const levelTwo = useStyle((s) => s.levelTwo);
  const unlockLevelTwo = useStyle((s) => s.unlockLevelTwo);
  const answer = useStyle((s) => s.answer);
  const chooseTemplate = useStyle((s) => s.chooseTemplate);

  const [step, setStep] = useState<Step>(levelTwo.unlocked ? 'questions' : 'shoot');
  const [qIndex, setQIndex] = useState(0);
  const [outfit, setOutfit] = useState<Outfit>(outfitFrom(owned, LEVEL_ONE));
  const [chosen, setChosen] = useState<StyleTemplate | null>(null);

  // Level one is done: a quick photo shoot to mark it.
  useEffect(() => {
    if (step !== 'shoot') return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const id = setTimeout(() => avatar.current?.photoShoot(), 400);
    return () => clearTimeout(id);
  }, [step]);

  const q = QUESTIONS[qIndex];
  const cards = templateChoices(levelTwo.answers);

  const pick = async (t: StyleTemplate) => {
    setChosen(t);
    setStep('reveal');
    await avatar.current?.walkOff();
    setOutfit(templateOutfit(t));
    chooseTemplate(t.id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    await avatar.current?.walkIn();
  };

  return (
    <Screen>
      <View style={{ alignItems: 'center' }}>
        <Avatar ref={avatar} palette={p} outfit={outfit} size={Math.min(width * (step === 'cards' ? 0.3 : 0.42), 170)} />
      </View>

      {step === 'shoot' && (
        <>
          <Text style={{ color: p.accent, fontSize: font.hero, fontWeight: '800', lineHeight: 40 }}>{LEVEL_AFFIRMATIONS[1].title}</Text>
          <Text style={{ color: p.text, fontSize: font.lg, lineHeight: 28 }}>{LEVEL_AFFIRMATIONS[1].line}</Text>
          <Body muted>All 15 staples are in, so all four of Kevin Samuels&apos; basic outfits work. That is a full foundation wardrobe.</Body>
          <Body muted>Level two is your own style. A few quick this-or-that questions pick the styles that fit you.</Body>
          <Button
            label="Unlock level two"
            onPress={() => {
              unlockLevelTwo();
              setStep('questions');
            }}
          />
        </>
      )}

      {step === 'questions' && q && (
        <>
          <Text style={{ color: p.textMuted }}>
            Question {qIndex + 1} of {QUESTIONS.length}
          </Text>
          <Title>{q.prompt}</Title>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
            {q.options.map((o) => (
              <Chip
                key={o.id}
                label={o.label}
                selected={levelTwo.answers[q.id] === o.id}
                onPress={() => {
                  answer(q.id, o.id);
                  Haptics.selectionAsync().catch(() => {});
                  setTimeout(() => (qIndex + 1 < QUESTIONS.length ? setQIndex(qIndex + 1) : setStep('cards')), 250);
                }}
              />
            ))}
          </View>
          {qIndex > 0 && <Button label="Back" kind="secondary" onPress={() => setQIndex(qIndex - 1)} />}
        </>
      )}

      {step === 'cards' && (
        <>
          <Title>Three styles that fit your answers</Title>
          <Body muted>Each one is drawn from someone whose style you follow. Pick one to dress him in it.</Body>
          {cards.map((t) => (
            <Card key={t.id} onPress={() => pick(t)}>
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
          ))}
          <Button
            label="Answer again"
            kind="secondary"
            onPress={() => {
              setQIndex(0);
              setStep('questions');
            }}
          />
        </>
      )}

      {step === 'reveal' && chosen && (
        <>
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
            <Body muted>Shopping for level two pieces comes in a later version. For now he wears an example of the look.</Body>
          </Card>
          <Button label="Done" onPress={() => router.replace('/home')} />
        </>
      )}
    </Screen>
  );
}
