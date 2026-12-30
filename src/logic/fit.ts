import type { Verdict } from './logic';

/**
 * How to check the fit of each Level One piece in front of a mirror (Daniel, Dec 30: "for each item, there should
 * be a lesson on how to check the fit"). Each check is a yes-or-no question where yes is the right fit. A no says
 * whether a tailor or cobbler can fix it (Alter, with the note it would put on the tailor list) or not (Replace).
 * Fixes follow what tailors can actually do: hems, waists, sleeves and tapering can be changed; shoulders, a chest
 * that's too tight or a shirt that's too short can't.
 */
export type FitCheckQ = { q: string; fail: { fix: 'alter'; note: string } | { fix: 'replace'; why: string } };
export type FitLesson = { rule: string; checks: FitCheckQ[] };

const REPLACE = (why: string) => ({ fix: 'replace' as const, why });
const ALTER = (note: string) => ({ fix: 'alter' as const, note });

const SHOULDER = {
  q: 'Does the shoulder seam sit right on the edge of your shoulder bone, not down your arm or up toward your neck?',
  fail: REPLACE('Shoulders can\u2019t be changed by a tailor.'),
};

export const FIT_LESSONS: Record<string, FitLesson> = {
  'white-tee': {
    rule: 'A good tee follows your shape without clinging. The shoulder seam sits on your shoulder bone, the sleeves end mid-bicep, and the hem lands around the middle of your fly.',
    checks: [
      SHOULDER,
      { q: 'Does it lie smooth across your chest, without pulling tight or hanging loose?', fail: REPLACE('A tee that\u2019s too tight or too baggy in the body is the wrong size.') },
      { q: 'Do the sleeves end around the middle of your upper arm?', fail: REPLACE('Tee sleeves aren\u2019t worth altering.') },
      { q: 'Does the hem land around the middle of your fly, covering your belt when you lift your arms?', fail: ALTER('Shorten the tee hem') },
      { q: 'Is the collar flat, not stretched or wavy?', fail: REPLACE('A stretched collar can\u2019t be fixed.') },
    ],
  },
  crewneck: {
    rule: 'A sweater should skim your body. Shoulder seams on your shoulder bone, cuffs at the wrist bone, and the ribbed hem resting at your belt.',
    checks: [
      SHOULDER,
      { q: 'Can you move your arms freely without the knit pulling tight across your chest or back?', fail: REPLACE('A sweater that\u2019s too small can\u2019t be let out.') },
      { q: 'Do the cuffs end at your wrist bone, without bunching?', fail: REPLACE('Knit sleeves are hard to shorten well.') },
      { q: 'Does the ribbed hem rest at your belt and still spring back when you stretch it?', fail: REPLACE('Stretched-out ribbing doesn\u2019t recover.') },
    ],
  },
  oxford: {
    rule: 'An oxford fits when the shoulders are right, it buttons flat without pulling, and the sleeves end at your wrist bone.',
    checks: [
      SHOULDER,
      { q: 'Buttoned up, does the front lie flat with no X-shaped pulling between the buttons?', fail: REPLACE('A shirt that\u2019s too tight in the chest can\u2019t be let out.') },
      { q: 'Pinch the fabric at your side. Is there about 2 to 3 inches of spare fabric, not more?', fail: ALTER('Take in the sides of the shirt') },
      { q: 'With your arms at your sides, do the cuffs end at your wrist bone?', fail: ALTER('Shorten the shirt sleeves') },
      { q: 'Does it stay tucked in when you raise your arms?', fail: REPLACE('A shirt that\u2019s too short can\u2019t be made longer.') },
    ],
  },
  'white-dress-shirt': {
    rule: 'A dress shirt is the most fitted piece you own. The collar closes with room for two fingers, the front lies flat, and the cuffs end at your wrist bone so they show a little past a jacket sleeve.',
    checks: [
      SHOULDER,
      { q: 'With the top button done, can you slide two fingers between the collar and your neck, and no more?', fail: REPLACE('A collar can\u2019t be changed. Shirts are sized by neck for this reason.') },
      { q: 'Buttoned up, does the front lie flat with no X-shaped pulling between the buttons?', fail: REPLACE('A shirt that\u2019s too tight in the chest can\u2019t be let out.') },
      { q: 'Pinch the fabric at your side. Is there about 2 inches of spare fabric, not more?', fail: ALTER('Take in the sides of the dress shirt') },
      { q: 'With your arms at your sides, do the cuffs end at your wrist bone?', fail: ALTER('Shorten the dress shirt sleeves') },
    ],
  },
  chinos: {
    rule: 'Chinos fit when they stay up without a belt, the seat sits smooth, the leg narrows a little toward the ankle, and the hem just touches your shoe.',
    checks: [
      { q: 'Without a belt, does the waist stay up with no gap at the back?', fail: ALTER('Take in the waist of the chinos') },
      { q: 'Is the seat smooth, not pulling tight or sagging?', fail: REPLACE('The seat is hard to change much.') },
      { q: 'Can you pinch about an inch of fabric at your thigh?', fail: REPLACE('Trousers that are too tight in the thigh can\u2019t be let out much.') },
      { q: 'Does the leg narrow a little toward the ankle, without flapping?', fail: ALTER('Taper the legs of the chinos') },
      { q: 'Does the hem just touch the top of your shoe, with little or no fold?', fail: ALTER('Hem the chinos to just touch the shoe') },
    ],
  },
  'dark-jeans': {
    rule: 'Dark jeans fit like chinos: they stay up without a belt, the seat is smooth, and the leg is slim but not tight, with the hem just touching your shoe.',
    checks: [
      { q: 'Without a belt, does the waist stay up with no gap at the back?', fail: ALTER('Take in the waist of the jeans') },
      { q: 'Is the seat smooth, not pulling tight or sagging?', fail: REPLACE('The seat is hard to change much.') },
      { q: 'Can you pinch about an inch of fabric at your thigh?', fail: REPLACE('Jeans that are too tight in the thigh can\u2019t be let out.') },
      { q: 'Does the leg narrow a little toward the ankle, without flapping?', fail: ALTER('Taper the legs of the jeans') },
      { q: 'Does the hem just touch the top of your shoe, with little or no stacking?', fail: ALTER('Hem the jeans, keeping the original hem') },
    ],
  },
  'dress-shoes': {
    rule: 'Dress shoes fit with about a thumb\u2019s width past your longest toe, a heel that barely lifts as you walk, and no pinching across the widest part of your foot.',
    checks: [
      { q: 'Standing, is there about a thumb\u2019s width between your longest toe and the front of the shoe?', fail: REPLACE('Shoes can\u2019t be made longer or shorter.') },
      { q: 'Walking, does your heel stay put or lift only a little?', fail: REPLACE('A heel that slips a lot means the wrong size.') },
      { q: 'Is the widest part of your foot comfortable, with no pinching?', fail: REPLACE('A cobbler can stretch them only a little.') },
      { q: 'Are the soles and heels still in good shape, not worn through?', fail: ALTER('Resole or reheel the dress shoes at a cobbler') },
      { q: 'Is the leather free of deep cracks?', fail: REPLACE('Cracked leather can\u2019t be repaired.') },
    ],
  },
  'white-sneakers': {
    rule: 'White sneakers fit like any shoe, with a thumb\u2019s width past your toes. The other half is condition: they only look sharp while they look clean.',
    checks: [
      { q: 'Standing, is there about a thumb\u2019s width between your longest toe and the front?', fail: REPLACE('Sneakers can\u2019t be resized.') },
      { q: 'Walking, does your heel stay put?', fail: REPLACE('A heel that slips means the wrong size.') },
      { q: 'Are the uppers clean, or can a wipe make them clean?', fail: REPLACE('Sneakers that won\u2019t come clean don\u2019t look intentional.') },
      { q: 'Are the soles free of yellowing and big creases?', fail: REPLACE('Yellowed soles don\u2019t come back.') },
    ],
  },
  belt: {
    rule: 'A belt fits when the buckle closes on the middle hole, the tail reaches just past the first belt loop, and it\u2019s slim enough to pass through your trouser loops.',
    checks: [
      { q: 'Does it close on the middle hole?', fail: ALTER('Shorten the belt at a cobbler, or add a hole') },
      { q: 'Does it pass through your trouser loops without forcing?', fail: REPLACE('A belt that\u2019s too wide for the loops is the wrong belt.') },
      { q: 'Is the leather free of cracks and peeling?', fail: REPLACE('Cracked or peeling leather can\u2019t be fixed.') },
      { q: 'Is the buckle plain, without a large logo?', fail: REPLACE('A plain buckle goes with everything; a logo buckle doesn\u2019t.') },
    ],
  },
};

/** What his answers point to: Replace if anything can't be fixed, Alter with the tailor notes if all of it can, else Keep. */
export function fitSuggestion(lesson: FitLesson, answers: (boolean | undefined)[]): { verdict: Verdict; note?: string; why?: string } {
  const fails = lesson.checks.filter((_, i) => answers[i] === false);
  const fatal = fails.find((c) => c.fail.fix === 'replace');
  if (fatal && fatal.fail.fix === 'replace') return { verdict: 'replace', why: fatal.fail.why };
  const notes = fails.map((c) => (c.fail.fix === 'alter' ? c.fail.note : '')).filter(Boolean);
  if (notes.length) return { verdict: 'alter', note: notes.join('; ') };
  return { verdict: 'keep' };
}

/**
 * The order to buy what's missing or marked Replace (Daniel, Dec 30): first whatever finishes one complete outfit (a
 * top, a bottom and shoes), choosing what suits the season over what's cheapest or quickest (in winter a sweater or a
 * long-sleeved shirt before a tee), then the piece that goes with the most of what he already has.
 */
export function seasonFit(id: string, month: number): number {
  const cold = month >= 9 || month <= 2; // October to March
  if (id === 'crewneck') return cold ? 1 : -1;
  if (id === 'white-tee') return cold ? -1 : 1;
  if (id === 'white-sneakers') return cold ? 0 : 1;
  return 0;
}

export function gapOrder(gaps: { id: string; category: string }[], kept: { id: string; category: string }[], month: number): string[] {
  const has = (c: string) => kept.some((p) => p.category === c);
  const outfitNeeds = ['top', 'bottom', 'shoes'].filter((c) => !has(c));
  const pairs = (c: string) => kept.filter((p) => p.category !== c && p.category !== 'extra').length - (c === 'extra' ? 1 : 0);
  return [...gaps]
    .sort(
      (a, b) =>
        Number(outfitNeeds.includes(b.category)) - Number(outfitNeeds.includes(a.category)) ||
        seasonFit(b.id, month) - seasonFit(a.id, month) ||
        pairs(b.category) - pairs(a.category),
    )
    .map((g) => g.id);
}

/** One line on why a piece sits where it does in the buying order. */
export function gapReason(id: string, category: string, kept: { category: string }[], month: number): string {
  const finishes = ['top', 'bottom', 'shoes'].includes(category) && !kept.some((p) => p.category === category);
  const s = seasonFit(id, month);
  if (finishes && s > 0) return 'Finishes an outfit, and suits the season';
  if (finishes) return s < 0 ? 'Finishes an outfit, but wait for warmer months if you can' : 'Finishes an outfit';
  if (s > 0) return 'Suits the season';
  if (s < 0) return 'Better bought when the season turns';
  return 'Goes with what you have';
}

/** One free video per piece on how to check its fit, shown as "Watch: how to check the fit". Filled in once Daniel has reviewed them. */
export const FIT_VIDEOS: Record<string, { url: string; title: string; channel: string; minutes: number }> = {};
