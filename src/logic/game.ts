/**
 * Version 2 game layer: a daily streak, points (XP) and the four-level path.
 * Everything here is plain logic with no screens, so it can be tested.
 */

export type GameAction = 'swipe' | 'outfit' | 'measure' | 'own' | 'session' | 'answer' | 'wear';

/**
 * Style IQ for each action (Daniel, Dec 19: points should have value, not just reward opening the app). Style IQ
 * comes from three things: practice answers (see ANSWER_IQ), outfits built from his own clothes, and outfits he
 * wears. Finishing the daily session grows the streak flame but adds no Style IQ, and neither do the warm-up,
 * swipes, owning a piece or measuring. Style IQ never fades for days away (his words: "That's unrelated").
 */
export const XP_FOR: Record<GameAction, number> = { swipe: 0, outfit: 30, measure: 0, own: 0, session: 0, answer: 10, wear: 40 };

/**
 * A practice answer is worth more the harder the level. A right answer adds it; a wrong one takes the same away
 * (Daniel: "right answer brings you up, wrong answer brings you down"). Style IQ never goes below 0.
 */
/**
 * Style IQ for sharing a logged outfit, once per outfit (Daniel left the number to us, Dec 30). Ten is one easy right
 * answer and a quarter of wearing an outfit with a photo (40), so sharing never counts for more than wearing it.
 * Not used yet: sharing ships with the outfit log.
 */
export const SHARE_IQ = 10;

export const ANSWER_IQ: Record<'foundation' | 'range' | 'elevate' | 'signature', number> = { foundation: 10, range: 15, elevate: 20, signature: 25 };

/** Swipes in the daily session's warm-up. Since 2.5.0 a day counts toward the streak only once the session is finished. */
export const DAILY_SWIPES = 5;

export type Streak = {
  /** Days in a row with the daily goal met, up to and including lastDay. */
  count: number;
  best: number;
  /** The last day the goal was met, as YYYY-MM-DD in the phone's own time. */
  lastDay: string | null;
  /** The day the counters below belong to. */
  today: string | null;
  todaySwipes: number;
  todayOutfits: number;
  /** Daily sessions finished today. Saved data from before 2.5.0 has none. */
  todaySessions?: number;
  /** Streak freezes in hand. Each one covers one missed day. Saved data from before freezes has none. */
  freezes?: number;
};

export const EMPTY_STREAK: Streak = { count: 0, best: 0, lastDay: null, today: null, todaySwipes: 0, todayOutfits: 0, todaySessions: 0, freezes: 0 };

/** A freeze is earned every this many days in a row, and he can hold this many at once. */
export const FREEZE_EVERY = 7;
export const MAX_FREEZES = 2;

/** Random swipe bonuses ended with 2.10.0, since swipes no longer earn Style IQ. Kept so old effects still read. */
export const BONUS_ODDS = 8;
export const BONUS_XP = 0;

/** Bonus points for an action: none since 2.10.0. */
export function bonusFor(_action: GameAction, _roll: number): number {
  return 0;
}

export type LevelStep = { id: string; name: string; xp: number; blurb: string };

/** The four levels, with the points each one opens at. */
export const LEVELS: LevelStep[] = [
  { id: 'foundation', name: 'Foundation', xp: 0, blurb: 'The nine pieces every wardrobe starts from' },
  { id: 'range', name: 'Range', xp: 600, blurb: 'More colours and textures that work with what you own' },
  { id: 'elevate', name: 'Elevate', xp: 1800, blurb: 'Better fabrics and tailoring on the pieces you wear most' },
  { id: 'signature', name: 'Signature', xp: 4000, blurb: 'The pieces people remember you by' },
];

/**
 * Style IQ titles (Daniel's design, Dec 11): a ranking of their own, apart from the wardrobe levels.
 * Thresholds are a first guess for testing. Still to come from his design: Style Scientist as a rung beside
 * Style Pro, earned through intentional clashes, and a title that drops (with a heads-up) when his average dips.
 */
export const IQ_TITLES = [
  { name: 'Style Builder', iq: 0 },
  { name: 'Style Sculptor', iq: 300 },
  { name: 'Style Pro', iq: 900 },
  { name: 'Style Genius', iq: 2000 },
] as const;

/** His Style IQ title for this score. */
export function iqTitle(iq: number): string {
  let name: string = IQ_TITLES[0].name;
  for (const t of IQ_TITLES) if (iq >= t.iq) name = t.name;
  return name;
}

export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function shiftDay(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + days));
}

/** Whole days from a to b (b later), counted by calendar day. */
export function daysBetween(a: string, b: string): number {
  const [y1, m1, d1] = a.split('-').map(Number);
  const [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

/** True once today's goal is met: today's session is finished. Swipes and outfits still earn points but don't count. */
export function goalMet(s: Streak, today: string): boolean {
  return s.today === today && (s.todaySessions ?? 0) >= 1;
}

/** Whole days missed since the goal was last met, not counting today, which can still be done. */
function missedDays(s: Streak, today: string): number {
  return s.lastDay ? Math.max(0, daysBetween(s.lastDay, today) - 1) : 0;
}

/** True when the days he missed are all covered by freezes he holds, so the streak is still alive. */
export function freezeCovers(s: Streak, today: string): boolean {
  const missed = missedDays(s, today);
  return missed > 0 && missed <= (s.freezes ?? 0);
}

/** The streak as it stands today: it drops to 0 once a whole day has gone by without the goal, unless freezes cover it. */
export function liveStreak(s: Streak, today: string): number {
  if (!s.lastDay) return 0;
  return missedDays(s, today) === 0 || freezeCovers(s, today) ? s.count : 0;
}

/** True when the goal was met before but yesterday was missed, so the mascot can nudge. */
export function missedYesterday(s: Streak, today: string): boolean {
  return missedDays(s, today) > 0;
}

/**
 * Records one action. Returns the new streak and whether this action is the one that met today's goal.
 */
export function recordAction(
  s: Streak,
  action: GameAction,
  now: Date,
): { streak: Streak; goalJustMet: boolean; freezeEarned: boolean; freezeUsed: boolean } {
  const today = dayKey(now);
  const fresh = s.today === today ? s : { ...s, today, todaySwipes: 0, todayOutfits: 0, todaySessions: 0 };
  const before = goalMet(fresh, today);
  const next: Streak = {
    ...fresh,
    todaySwipes: fresh.todaySwipes + (action === 'swipe' ? 1 : 0),
    todayOutfits: fresh.todayOutfits + (action === 'outfit' ? 1 : 0),
    todaySessions: (fresh.todaySessions ?? 0) + (action === 'session' ? 1 : 0),
  };
  if (before || !goalMet(next, today)) return { streak: next, goalJustMet: false, freezeEarned: false, freezeUsed: false };
  let freezes = next.freezes ?? 0;
  let count = 1;
  let freezeUsed = false;
  if (next.lastDay && next.lastDay === shiftDay(today, -1)) count = next.count + 1;
  else if (freezeCovers(next, today)) {
    // The missed days are covered: spend one freeze for each and carry the streak on.
    freezes -= missedDays(next, today);
    count = next.count + 1;
    freezeUsed = true;
  }
  const freezeEarned = count % FREEZE_EVERY === 0 && freezes < MAX_FREEZES;
  if (freezeEarned) freezes += 1;
  return {
    streak: { ...next, count, best: Math.max(next.best, count), lastDay: today, freezes },
    goalJustMet: true,
    freezeEarned,
    freezeUsed,
  };
}

/** How much of one level's wardrobe he owns. */
export type Wardrobe = { have: number; need: number };

/**
 * Two tracks (Daniel, Dec 19): "someone who can't afford to buy anything should still be able to use the app, but the
 * app's ultimate goal is to walk you through building an actual wardrobe."
 * Learning: a level's lessons open once Style IQ reaches its mark, whatever he owns. Returns that level's index.
 */
export function lessonLevel(xp: number): number {
  let index = 0;
  for (let i = 1; i < LEVELS.length; i++) if (xp >= LEVELS[i].xp) index = i;
  return index;
}

/**
 * Wardrobe: he reaches a level by owning every piece of the level before it, and that is what gets the big
 * level-up celebration. A level whose wardrobe isn't defined yet holds him where he is.
 */
export function wardrobeLevel(wardrobes: Wardrobe[]): { index: number; level: LevelStep; next: LevelStep | null; wardrobe: Wardrobe | null } {
  let index = 0;
  for (let i = 1; i < LEVELS.length; i++) {
    const w = wardrobes[i - 1];
    if (w && w.have >= w.need) index = i;
    else break;
  }
  return { index, level: LEVELS[index], next: LEVELS[index + 1] ?? null, wardrobe: wardrobes[index] ?? null };
}

/** What the mascot says. Kept short; it picks the most useful line. */
export function mascotLine(
  ctx: { streak: Streak; today: string; xp: number; mark?: number; wardrobes?: Wardrobe[] },
  event?: 'goal' | 'outfit' | 'level' | 'lessons' | 'measure' | 'bonus' | 'freeze' | 'saved' | 'comeback' | 'streakMilestone' | 'iqMilestone',
): string {
  const live = liveStreak(ctx.streak, ctx.today);
  if (event === 'comeback')
    return freezeCovers(ctx.streak, ctx.today)
      ? `Welcome back. A streak freeze kept your ${live} day streak safe.`
      : 'Welcome back. Today\'s session starts a fresh streak.';
  if (event === 'streakMilestone') return `${live} days in a row. That's a real habit now.`;
  if (event === 'iqMilestone') return `Style IQ ${ctx.mark ?? ctx.xp}. Your eye is getting sharper.`;
  if (event === 'level') return `Your wardrobe reached ${wardrobeLevel(ctx.wardrobes ?? []).level.name}. You built it piece by piece.`;
  if (event === 'lessons') return `Style IQ ${ctx.xp}. ${LEVELS[lessonLevel(ctx.xp)].name} lessons are open.`;
  if (event === 'freeze') return `${live} days in a row. You earned a streak freeze, so one missed day won't break it.`;
  if (event === 'saved') return `A streak freeze covered the day you missed. Still ${live} days in a row.`;
  if (event === 'bonus') return `Bonus! That swipe was worth ${BONUS_XP} extra points.`;
  if (event === 'goal') return live > 1 ? `${live} days in a row. Keep it going tomorrow.` : 'Session done. See you tomorrow.';
  if (event === 'outfit') return 'Good outfit. Saved to your outfits.';
  if (event === 'measure') return 'Measurements saved. Every pick fits better now.';
  if (freezeCovers(ctx.streak, ctx.today)) return `A streak freeze is holding your ${live} day streak. Today's session keeps it.`;
  if (missedYesterday(ctx.streak, ctx.today)) return 'You missed a day. Today\'s session starts a new streak.';
  if (goalMet(ctx.streak, ctx.today)) return live > 1 ? `${live} day streak. Today is done.` : 'Today is done.';
  return live > 0 ? `Today's session keeps your ${live} day streak.` : 'Two minutes a day starts a streak.';
}

/** Streak lengths that get a big cheer from the mascot. */
export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100];
/** Style IQ marks that get a cheer, between the level thresholds (which get their own level-up). */
export const IQ_MILESTONES = [100, 250, 400, 1000, 1400, 2500, 3200];

/** The Style IQ mark crossed by going from before to after, if any (the highest one). */
export function iqMilestoneCrossed(before: number, after: number): number | null {
  const hit = IQ_MILESTONES.filter((m) => before < m && after >= m);
  return hit.length ? hit[hit.length - 1] : null;
}

/** True when meeting today's goal just took the streak to a milestone length. */
export function streakMilestone(streak: Streak, today: string, goalJustMet: boolean): boolean {
  return goalJustMet && STREAK_MILESTONES.includes(liveStreak(streak, today));
}
