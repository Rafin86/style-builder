/**
 * The daily session's lessons. Foundation week 1 is Bizz's: the outfit demonstrates one idea
 * with live colour, then he picks one of a few looks. Plain data and logic, so it can be tested.
 */

/** Named colours for the lessons, tuned to read well on the flat-laid garments. */
export const C = {
  navy: '#26345A',
  charcoal: '#3B4148',
  red: '#B3322E',
  green: '#3F7A4A',
  forest: '#2F5A3C',
  burgundy: '#7A2235',
  yellow: '#E2B33A',
  rust: '#B4572F',
  cream: '#EFE4CC',
  sage: '#9DB08A',
  olive: '#6E7442',
  gray: '#8C8F94',
  brown: '#6B4A33',
} as const;

export type ColourName = keyof typeof C;

/** The outfit shown. Shoes and belt stay a plain brown when not given. */
export type Look = { top: ColourName; bottom: ColourName; shoes?: ColourName; belt?: ColourName };

export type DemoFrame = { look: Look; caption: string };

export type Choice = { label: string; look: Look; line: string };

export type Lesson = {
  day: number;
  title: string;
  /** The line that opens the lesson. */
  intro: string;
  demo: DemoFrame[];
  question: string;
  choices: Choice[];
  takeaway: string;
  /** A hint of tomorrow's lesson, shown on the finish screen. */
  tomorrow: string;
  /** The concept, read in the coach's chat bubble as the session opens. */
  rule: string;
  /** One short example of the rule, in the bubble after it. */
  example: string;
  /** The practice question: one look follows the rule, one doesn't, and each says why. */
  check: Check;
};

export type Check = { prompt: string; right: Look; wrong: Look; why: string; whyNot: string };

/** The colours a pick adds to his palette, saved for Day 7. */
export type Pick = { day: number; label: string; look: Look };

const base: Look = { top: 'navy', bottom: 'charcoal' };

export const FOUNDATION_WEEK_1: Lesson[] = [
  {
    day: 1,
    title: 'Your Anchor',
    intro: 'Watch the polo change. The slacks never do.',
    demo: [
      { look: base, caption: 'Navy polo is the anchor. Charcoal is the base.' },
      { look: { top: 'red', bottom: 'charcoal' }, caption: 'Red anchor. The base holds.' },
      { look: { top: 'green', bottom: 'charcoal' }, caption: 'Green anchor. Same charcoal base.' },
      { look: { top: 'burgundy', bottom: 'charcoal' }, caption: 'Burgundy. New anchor, same base.' },
    ],
    question: 'Pick your anchor polo over the charcoal base.',
    choices: [
      { label: 'Navy', look: { top: 'navy', bottom: 'charcoal' }, line: 'Calm and sharp. A classic.' },
      { label: 'Burgundy', look: { top: 'burgundy', bottom: 'charcoal' }, line: 'Rich. The charcoal keeps it grounded.' },
      { label: 'Forest', look: { top: 'forest', bottom: 'charcoal' }, line: 'Earthy and easy. Nice pick.' },
    ],
    takeaway: 'One anchor color. Everything else supports it.',
    tomorrow: 'Tomorrow: one accent, and only one.',
    rule: 'Choose one anchor color for your top and build around it. Keep the bottom a calm neutral that stays put.',
    example: 'Navy polo over charcoal slacks. Swap the polo to burgundy, and the slacks stay the same.',
    check: { prompt: 'Which outfit has one anchor over a neutral base?', right: { top: 'burgundy', bottom: 'charcoal' }, wrong: { top: 'red', bottom: 'green' }, why: 'Burgundy is the one anchor. Charcoal stays calm underneath.', whyNot: 'Red and green both shout. Neither one is the base.' },
  },
  {
    day: 2,
    title: 'One Accent',
    intro: 'One accent color, in one place.',
    demo: [
      { look: base, caption: 'Navy and charcoal. Calm, but quiet.' },
      { look: { ...base, shoes: 'yellow' }, caption: 'Now the shoes carry the accent.' },
      { look: { ...base, belt: 'yellow' }, caption: 'Now the belt. One place at a time.' },
    ],
    question: 'Pick one accent for navy and charcoal.',
    choices: [
      { label: 'Yellow', look: { ...base, belt: 'yellow' }, line: 'Bright and confident.' },
      { label: 'Rust', look: { ...base, belt: 'rust' }, line: 'Warm. Works all year.' },
      { label: 'Cream', look: { ...base, belt: 'cream' }, line: 'Quiet, but you notice it.' },
    ],
    takeaway: 'One accent pops. Two accents fight.',
    tomorrow: 'Tomorrow: which way your contrast goes.',
    rule: 'Add one accent color, and put it in one place only: the shoes or the belt.',
    example: 'Navy and charcoal with yellow shoes. Nothing else is yellow.',
    check: { prompt: 'Which outfit has one accent in one place?', right: { ...base, shoes: 'yellow' }, wrong: { ...base, shoes: 'yellow', belt: 'red' }, why: 'One accent, one place. It pops.', whyNot: 'Yellow shoes and a red belt fight for attention.' },
  },
  {
    day: 3,
    title: 'Light Top, Dark Bottom',
    intro: 'Light on top, dark below. Then flip it.',
    demo: [
      { look: { top: 'cream', bottom: 'navy' }, caption: 'Cream over navy. Grounded and easy.' },
      { look: { top: 'navy', bottom: 'cream' }, caption: 'Navy over cream. Bolder, more summer.' },
    ],
    question: 'Which way does your contrast go today?',
    choices: [
      { label: 'Cream and navy', look: { top: 'cream', bottom: 'navy' }, line: 'Light top, dark bottom. Easy everywhere.' },
      { label: 'Navy and cream', look: { top: 'navy', bottom: 'cream' }, line: 'Flipped on purpose. Bold.' },
      { label: 'Navy and navy', look: { top: 'navy', bottom: 'navy' }, line: 'No contrast. Calm and long.' },
    ],
    takeaway: 'Contrast has a direction. Choose it on purpose.',
    tomorrow: 'Tomorrow: the 60-30-10 split.',
    rule: 'Contrast has a direction. A light top over a dark bottom feels grounded. Flip it and it feels bold.',
    example: 'Cream over navy is easy for any day. Navy over cream says summer.',
    check: { prompt: 'Which outfit is light on top and dark below?', right: { top: 'cream', bottom: 'navy' }, wrong: { top: 'navy', bottom: 'cream' }, why: 'Cream above navy. Grounded and easy.', whyNot: 'That one is flipped: dark on top, light below.' },
  },
  {
    day: 4,
    title: 'The 60-30-10',
    intro: 'Sixty, thirty, ten. Watch the bars.',
    demo: [
      { look: { top: 'sage', bottom: 'cream' }, caption: '60 sage on top.' },
      { look: { top: 'sage', bottom: 'cream' }, caption: '30 cream below.' },
      { look: { top: 'sage', bottom: 'cream', belt: 'rust', shoes: 'rust' }, caption: '10 rust, belt and shoes.' },
    ],
    question: 'Pick the 10%.',
    choices: [
      { label: 'Rust', look: { top: 'sage', bottom: 'cream', belt: 'rust', shoes: 'rust' }, line: 'Warm against the sage. Lovely.' },
      { label: 'Navy', look: { top: 'sage', bottom: 'cream', belt: 'navy', shoes: 'navy' }, line: 'Crisp. A cool finish.' },
      { label: 'Yellow', look: { top: 'sage', bottom: 'cream', belt: 'yellow', shoes: 'yellow' }, line: 'Sunny. Bold choice.' },
    ],
    takeaway: '60 anchor, 30 support, 10 pop.',
    tomorrow: 'Tomorrow: neutrals are colors too.',
    rule: 'Split the outfit 60-30-10: most of it in one color, about a third in a second, and a small pop of a third.',
    example: 'Sage top is the 60, cream slacks the 30, a rust belt and shoes the 10.',
    check: { prompt: 'Which outfit follows 60-30-10?', right: { top: 'sage', bottom: 'cream', belt: 'rust', shoes: 'rust' }, wrong: { top: 'yellow', bottom: 'rust', belt: 'sage', shoes: 'sage' }, why: 'Sage leads, cream supports, rust is the small pop.', whyNot: 'Yellow and rust both shout. Nothing is the calm 60.' },
  },
  {
    day: 5,
    title: 'Neutrals Are Colors Too',
    intro: 'Four neutrals. Not one of them clashes.',
    demo: [
      { look: { top: 'charcoal', bottom: 'cream' }, caption: 'Charcoal.' },
      { look: { top: 'navy', bottom: 'cream' }, caption: 'Navy.' },
      { look: { top: 'olive', bottom: 'cream' }, caption: 'Olive.' },
      { look: { top: 'cream', bottom: 'cream' }, caption: 'Cream. All of them work.' },
    ],
    question: 'Pick a neutral over cream slacks.',
    choices: [
      { label: 'Charcoal', look: { top: 'charcoal', bottom: 'cream' }, line: 'Strong and simple.' },
      { label: 'Navy', look: { top: 'navy', bottom: 'cream' }, line: 'Clean. Never wrong.' },
      { label: 'Olive', look: { top: 'olive', bottom: 'cream' }, line: 'Relaxed and warm.' },
      { label: 'Cream', look: { top: 'cream', bottom: 'cream' }, line: 'Tonal. Very put together.' },
    ],
    takeaway: 'Neutrals never clash. Build on them.',
    tomorrow: 'Tomorrow: match one thing.',
    rule: 'Navy, charcoal, olive and cream are neutrals. They go with each other and with almost anything.',
    example: 'Any of the four over cream slacks works, every time.',
    check: { prompt: 'Which outfit is all neutrals?', right: { top: 'olive', bottom: 'cream' }, wrong: { top: 'red', bottom: 'cream' }, why: 'Olive and cream are both neutrals. Nothing clashes.', whyNot: 'Red is not a neutral. It is an accent.' },
  },
  {
    day: 6,
    title: 'Match One Thing',
    intro: 'Watch the shoes light up the polo.',
    demo: [
      { look: { top: 'burgundy', bottom: 'charcoal', shoes: 'burgundy' }, caption: 'Burgundy shoes repeat the polo.' },
      { look: { top: 'burgundy', bottom: 'charcoal', shoes: 'gray' }, caption: 'Gray shoes. The link is gone.' },
      { look: { top: 'burgundy', bottom: 'charcoal', shoes: 'burgundy' }, caption: 'One repeat, and it looks planned.' },
    ],
    question: 'Where does the burgundy repeat?',
    choices: [
      { label: 'Shoes', look: { top: 'burgundy', bottom: 'charcoal', shoes: 'burgundy' }, line: 'Top to toe. Intentional.' },
      { label: 'Belt', look: { top: 'burgundy', bottom: 'charcoal', belt: 'burgundy' }, line: 'Ties the middle together.' },
      { label: 'No match', look: { top: 'burgundy', bottom: 'charcoal', shoes: 'gray' }, line: 'Fine too. Now you see the difference.' },
    ],
    takeaway: 'Repeat one color. Instant intention.',
    tomorrow: 'Tomorrow: your week, your palette.',
    rule: 'Repeat the color of your top once, in the shoes or the belt. One echo makes the outfit look planned.',
    example: 'Burgundy polo, charcoal slacks, burgundy shoes.',
    check: { prompt: 'Which outfit repeats one color?', right: { top: 'burgundy', bottom: 'charcoal', shoes: 'burgundy' }, wrong: { top: 'burgundy', bottom: 'charcoal', shoes: 'gray' }, why: 'The shoes echo the burgundy. It looks planned.', whyNot: 'Gray shoes echo nothing. The link is gone.' },
  },
];

/** The colour he picked most often from days 1 to 6, for a slot of the look. */
function favourite(picks: Pick[], slot: keyof Look, fallback: ColourName): ColourName {
  const counts = new Map<ColourName, number>();
  for (const p of picks) {
    const c = p.look[slot];
    if (c) counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  let best = fallback;
  let n = 0;
  for (const [c, k] of counts) if (k > n) [best, n] = [c, k];
  return best;
}

/** Day 7 is built from his own picks: the outfit cycles them and lands on his top combination. */
export function daySeven(picks: Pick[]): Lesson {
  const mine = picks.filter((p) => p.day >= 1 && p.day <= 6);
  const top = favourite(mine, 'top', 'navy');
  const bottomPick = favourite(mine, 'bottom', 'charcoal');
  const bottom = bottomPick === top ? (top === 'charcoal' ? 'cream' : 'charcoal') : bottomPick;
  const accent = favourite(mine, 'belt', favourite(mine, 'shoes', 'rust'));
  const best: Look = { top, bottom, belt: accent };
  const others = (Object.keys(C) as ColourName[]).filter((c) => ![top, bottom, accent, 'red', 'green', 'gray'].includes(c));
  const swap: Look = { ...best, belt: others[0] ?? 'cream' };
  const shuffle = mine.length ? mine[mine.length - 1].look : { top: 'forest' as ColourName, bottom: 'cream' as ColourName };
  return {
    day: 7,
    title: 'Your Week, Your Palette',
    intro: 'This week you picked these.',
    demo: [
      ...mine.slice(-6).map((p) => ({ look: p.look, caption: `Day ${p.day}: ${p.label}` })),
      { look: best, caption: 'And this is your combination.' },
    ],
    question: 'Keep your palette, or change one thing?',
    choices: [
      { label: 'Keep it', look: best, line: 'That one is yours.' },
      { label: 'Swap one color', look: swap, line: 'Same base, new accent.' },
      { label: 'Shuffle', look: shuffle, line: 'A favourite from the week.' },
    ],
    takeaway: 'This is your palette. Week one, done.',
    tomorrow: 'Next: Range, where fit comes in.',
    rule: 'This week you learned six rules: an anchor, one accent, contrast, 60-30-10, neutrals and one echo. Together they make your own palette.',
    example: `Your picks point to a ${top} top, a ${bottom} base and a ${accent} accent.`,
    check: {
      prompt: 'Which outfit is your palette?',
      right: best,
      wrong: { top: 'red', bottom: 'green', belt: 'yellow' },
      why: 'Your anchor, your base and your accent.',
      whyNot: 'Red, green and yellow at once. Too many voices.',
    },
  };
}

/** The lesson for the session he is on, counting from 0. After day 7 the week starts again. */
export function lessonFor(done: number, picks: Pick[]): Lesson {
  const i = ((done % 7) + 7) % 7;
  return i === 6 ? daySeven(picks) : FOUNDATION_WEEK_1[i];
}

export const hex = (c: ColourName | undefined) => (c ? C[c] : undefined);

/** One finished session's step times, for tuning the lessons. */
export type SessionTiming = {
  at: string;
  day: number;
  title: string;
  /** Milliseconds for each step. */
  warmup: number;
  lesson: number;
  apply: number;
  finish: number;
};

export const SESSION_CAP_MS = 120000;

/** The timing log as plain text, one line a session, for sharing with Bizz. */
export function timingText(log: SessionTiming[]): string {
  const s = (ms: number) => (ms / 1000).toFixed(1);
  const lines = log.map((r) => {
    const total = r.warmup + r.lesson + r.apply + r.finish;
    return `${r.at} | Day ${r.day} ${r.title} | warm-up ${s(r.warmup)}s, lesson ${s(r.lesson)}s, apply ${s(r.apply)}s, finish ${s(r.finish)}s | total ${s(total)}s${total > SESSION_CAP_MS ? ' (over 2 min)' : ''}`;
  });
  return ['Style Builder session timing', ...lines].join('\n');
}
