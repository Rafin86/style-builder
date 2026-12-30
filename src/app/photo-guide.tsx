import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { go } from '@/components/Iris';
import { Tap } from '@/components/Tap';
import { Screen } from '@/components/ui';
import { SERIF, useTheme } from '@/state/theme';

/**
 * How to take a great outfit photo, for someone who has hardly photographed himself (Daniel, Dec 30: "give them tools
 * to take the absolute best picture they can. Straight off the bat", because bad pictures bring bad feedback and
 * discourage him). Photos that don't look like selfies come first: the phone propped at waist height on a timer.
 */
const STEPS: { title: string; body: string; tips?: string[] }[] = [
  {
    title: 'Find soft light',
    body: 'Go outside to the shady side of a building, or stand facing a big window. Skip bright midday sun and ceiling lights, which put dark shadows under your eyes.',
  },
  {
    title: 'Pick a plain background',
    body: 'A plain wall, a clean door or an empty stretch of sidewalk. Check that nothing, like a pole or a sign, sticks out behind your head.',
  },
  {
    title: 'Prop the phone at waist height',
    body: 'Lean it on a ledge, a step, a car roof or a stack of books, about level with your belt. Keep it straight up, not tipped down, so your legs don\u2019t look short.',
    tips: ['Use the back camera. It\u2019s sharper than the front one.', 'Stay on 1x. The 0.5 wide lens stretches you at the edges.'],
  },
  {
    title: 'Step back',
    body: 'About three big steps. Your whole body should fit, with a little space above your head and below your shoes.',
  },
  {
    title: 'Set the timer',
    body: 'Set the camera\u2019s timer to 10 seconds, tap the shutter and walk into place. Take several and keep the best one.',
    tips: [
      'iPhone: swipe up on the camera, or tap the arrow at the top, then tap the timer.',
      'Android: the timer is in the camera\u2019s top bar or its settings on most phones.',
    ],
  },
  {
    title: 'Stand at an angle',
    body: 'Turn one shoulder a little toward the phone and put your weight on your back leg. Rest one hand in a pocket or on a cuff. Bring your chin slightly forward and down.',
    tips: ['Look just past the camera, or take a slow step toward it as the timer runs out.'],
  },
  {
    title: 'No ledge? Three other ways',
    body: 'Each one still beats a quick snap at arm\u2019s length.',
    tips: [
      'A friend: ask them to crouch so the phone sits at your waist, not their eyes.',
      'A mirror: wipe it clean, hold the phone at chest height and off to the side so it doesn\u2019t cover your face.',
      'Arm\u2019s length, for your top half only: hold the phone a little above eye level and face the light.',
    ],
  },
];

const CHECKS = [
  'Shade or window light',
  'Plain background',
  'Phone propped at waist height, straight up',
  'Three big steps back, on 1x',
  '10-second timer on',
  'Fit check: shirt tucked, collar flat, belt lined up with your buttons, hems resting on your shoes',
  'One shoulder toward the phone, hand in a pocket',
  'Take five or more and keep the best',
];

/** A side view of the setup: the phone on a ledge at belt height, three big steps from him, light from the side. */
function SetupDrawing() {
  const t = useTheme();
  return (
    <Svg width="100%" height={150} viewBox="0 0 320 150">
      <Line x1={10} y1={136} x2={310} y2={136} stroke={t.line} strokeWidth={2} />
      {/* The phone on a ledge, at belt height */}
      <Rect x={30} y={88} width={44} height={48} fill={t.surface} stroke={t.mute} strokeWidth={1.5} />
      <Rect x={47} y={68} width={9} height={20} rx={2} fill={t.ink} />
      <SvgText x={52} y={58} fontSize={11} fill={t.mute} textAnchor="middle">
        waist height
      </SvgText>
      {/* Three big steps */}
      <Line x1={84} y1={116} x2={226} y2={116} stroke={t.a1} strokeWidth={1.5} strokeDasharray="5 4" />
      <Path d="M220 111 L228 116 L220 121" fill="none" stroke={t.a1} strokeWidth={1.5} />
      <SvgText x={155} y={108} fontSize={11} fill={t.a1} textAnchor="middle">
        three big steps
      </SvgText>
      {/* Him, at a slight angle */}
      <Circle cx={258} cy={30} r={10} fill="none" stroke={t.ink} strokeWidth={2} />
      <Path d="M258 40 L256 90 M256 90 L246 136 M256 90 L266 136 M258 52 L244 80 M258 52 L270 76" fill="none" stroke={t.ink} strokeWidth={2} strokeLinecap="round" />
      {/* Soft light from the side */}
      <Path d="M300 20 L284 30 M302 40 L286 46 M300 60 L285 62" stroke={t.mute} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}

export default function PhotoGuide() {
  const t = useTheme();
  const [done, setDone] = useState<boolean[]>(() => CHECKS.map(() => false));
  const count = done.filter(Boolean).length;
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40, gap: 14 }}>
        <Text onPress={() => go.back()} style={{ color: t.mute, fontSize: 14 }}>
          ‹ Back
        </Text>
        <Text style={{ fontFamily: SERIF, fontSize: 30, color: t.ink, lineHeight: 34 }}>Take a great outfit photo</Text>
        <Text style={{ color: t.mute, fontSize: 15, lineHeight: 22 }}>
          {'Your first photos can look like a stylist took them. Prop the phone, set the timer and step back. No one has to hold the camera.'}
        </Text>
        <View style={{ backgroundColor: t.surface, borderRadius: 3, paddingVertical: 10, paddingHorizontal: 8 }}>
          <SetupDrawing />
        </View>
        {STEPS.map((s, i) => (
          <View key={s.title} style={{ flexDirection: 'row', gap: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: t.line }}>
            <Text style={{ fontFamily: SERIF, fontSize: 20, color: t.a1, width: 22 }}>{i + 1}</Text>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={{ color: t.ink, fontSize: 16, fontWeight: '700' }}>{s.title}</Text>
              <Text style={{ color: t.ink, fontSize: 15, lineHeight: 22 }}>{s.body}</Text>
              {s.tips?.map((tip) => (
                <Text key={tip} style={{ color: t.mute, fontSize: 14, lineHeight: 20 }}>
                  {'\u2022 ' + tip}
                </Text>
              ))}
            </View>
          </View>
        ))}
        <View style={{ backgroundColor: t.surface, borderRadius: 3, padding: 14, gap: 4, marginTop: 6 }}>
          <Text style={{ color: t.ink, fontSize: 17, fontWeight: '700' }}>Before you shoot</Text>
          <Text style={{ color: t.mute, fontSize: 13, marginBottom: 6 }}>
            {count === CHECKS.length ? 'All set. Start the timer.' : `${count} of ${CHECKS.length} done`}
          </Text>
          {CHECKS.map((c, i) => (
            <Tap
              key={c}
              onPress={() => setDone((d) => d.map((v, j) => (j === i ? !v : v)))}
              accessibilityLabel={c}
              style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 8 }}
            >
              <View
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  borderWidth: 1.5,
                  borderColor: done[i] ? t.a1 : t.mute,
                  backgroundColor: done[i] ? t.a1 : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {done[i] ? <Text style={{ color: t.a1ink, fontSize: 13, fontWeight: '800' }}>✓</Text> : null}
              </View>
              <Text style={{ flex: 1, color: t.ink, fontSize: 15, lineHeight: 21 }}>{c}</Text>
            </Tap>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}
