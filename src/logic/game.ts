/**
 * Version 2 game layer: a daily streak, points (XP) and the four-level path.
 * Everything here is plain logic with no screens, so it can be tested.
 */

export type GameAction = 'swipe' | 'outfit' | 'measure' | 'own';

/** Points for each action. Building an outfit and measuring are worth the most, because they take the most effort. */
export const XP_FOR: Record<GameAction, number> = { swipe: 2, outfit: 15, measure: 25, own: 10 };

/** A day counts toward the streak after this many swipes, or one saved outfit. */
export const DAILY_SWIPES = 10;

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
};

export const EMPTY_STREAK: Streak = { count: 0, best: 0, lastDay: null, today: null, todaySwipes: 0, todayOutfits: 0 };

export type LevelStep = { id: string; name: string; xp: number; blurb: string };

/** The four levels, with the points each one opens at. */
export const LEVELS: LevelStep[] = [
  { id: 'foundation', name: 'Foundation', xp: 0, blurb: 'The nine pieces every wardrobe starts from' },
  { id: 'range', name: 'Range', xp: 600, blurb: 'More colours and textures that work with what you own' },
  { id: 'elevate', name: 'Elevate', xp: 1800, blurb: 'Better fabrics and tailoring on the pieces you wear most' },
  { id: 'signature', name: 'Signature', xp: 4000, blurb: 'The pieces people remember you by' },
];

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

/** True once today's goal is met. */
export function goalMet(s: Streak, today: string): boolean {
  return s.today === today && (s.todaySwipes >= DAILY_SWIPES || s.todayOutfits >= 1);
}

/** The streak as it stands today: it drops to 0 once a whole day has gone by without the goal. */
export function liveStreak(s: Streak, today: string): number {
  if (!s.lastDay) return 0;
  return daysBetween(s.lastDay, today) <= 1 ? s.count : 0;
}

/** True when the goal was met before but yesterday was missed, so the mascot can nudge. */
export function missedYesterday(s: Streak, today: string): boolean {
  return !!s.lastDay && daysBetween(s.lastDay, today) >= 2;
}

/**
 * Records one action. Returns the new streak and whether this action is the one that met today's goal.
 */
export function recordAction(s: Streak, action: GameAction, now: Date): { streak: Streak; goalJustMet: boolean } {
  const today = dayKey(now);
  const fresh = s.today === today ? s : { ...s, today, todaySwipes: 0, todayOutfits: 0 };
  const before = goalMet(fresh, today);
  const next: Streak = {
    ...fresh,
    todaySwipes: fresh.todaySwipes + (action === 'swipe' ? 1 : 0),
    todayOutfits: fresh.todayOutfits + (action === 'outfit' ? 1 : 0),
  };
  if (before || !goalMet(next, today)) return { streak: next, goalJustMet: false };
  const count = next.lastDay && next.lastDay === shiftDay(today, -1) ? next.count + 1 : 1;
  return { streak: { ...next, count, best: Math.max(next.best, count), lastDay: today }, goalJustMet: true };
}

/** The level reached for a points total. */
export function levelFor(xp: number): { index: number; level: LevelStep; next: LevelStep | null; progress: number; toNext: number } {
  let index = 0;
  for (let i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i].xp) index = i;
  const level = LEVELS[index];
  const next = LEVELS[index + 1] ?? null;
  const progress = next ? (xp - level.xp) / (next.xp - level.xp) : 1;
  return { index, level, next, progress, toNext: next ? next.xp - xp : 0 };
}

/** What the mascot says. Kept short; it picks the most useful line. */
export function mascotLine(
  ctx: { streak: Streak; today: string; xp: number },
  event?: 'goal' | 'outfit' | 'level' | 'measure',
): string {
  const live = liveStreak(ctx.streak, ctx.today);
  if (event === 'level') return `You reached ${levelFor(ctx.xp).level.name}. Nice work.`;
  if (event === 'goal') return live > 1 ? `${live} days in a row. Keep it going tomorrow.` : 'Goal met for today. See you tomorrow.';
  if (event === 'outfit') return 'Good outfit. That one counts for today.';
  if (event === 'measure') return 'Measurements saved. Every pick fits better now.';
  if (missedYesterday(ctx.streak, ctx.today)) return `You missed a day. ${DAILY_SWIPES} swipes starts a new streak.`;
  if (goalMet(ctx.streak, ctx.today)) return live > 1 ? `${live} day streak. Today is done.` : 'Today is done.';
  const left = DAILY_SWIPES - (ctx.streak.today === ctx.today ? ctx.streak.todaySwipes : 0);
  return live > 0 ? `${left} swipes keeps your ${live} day streak.` : `${left} swipes or one outfit starts a streak.`;
}
