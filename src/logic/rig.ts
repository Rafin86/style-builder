/**
 * The tailor robot's rig: bones, pivots and the motion for each reaction.
 * Pivots come from Bizz's RIGGING.md, on his 1024 canvas. The drawn rest pose has the right arm up in a wave,
 * so the robot's everyday pose (BASE) lowers it part way; the arm can't hang all the way down without a gap
 * at the elbow, because the upper arm is only a joint ball in the art.
 * Angles are degrees, clockwise on screen. Moves (dx, dy) are canvas pixels. Scales are absolute (1 = as drawn).
 */
export type Bone =
  | 'root' | 'legR' | 'shoeR' | 'legL' | 'shoeL' | 'torso'
  | 'shR' | 'elR' | 'wrR' | 'shL' | 'elL' | 'wrL'
  | 'tape' | 'neck' | 'head' | 'hat';

export type Channel = 'r' | 'sx' | 'sy' | 'dx' | 'dy';
export type Pose = Partial<Record<Bone, Partial<Record<Channel, number>>>>;
export type Ease = 'out' | 'in' | 'inOut' | 'back' | 'linear';
export type Eyes = 'open' | 'blink' | 'closed' | 'surprised';
export type Mouth = 'smile' | 'closed' | 'open' | 'surprised';
export type Face = { eyes?: Eyes; mouth?: Mouth };

export type Key = { at: number; pose?: Pose; ease?: Ease; face?: Face };
export type Reaction = { keys: Key[]; hold?: boolean };
export type ReactionName = 'idle' | 'nod' | 'hello' | 'smallWin' | 'levelUp' | 'nudge' | 'thinking' | 'comeback';

export const BONES: Record<Bone, { parent: Bone | null; pivot: [number, number] }> = {
  root: { parent: null, pivot: [556, 500] },
  legR: { parent: 'root', pivot: [505, 512] },
  shoeR: { parent: 'legR', pivot: [480, 862] },
  legL: { parent: 'root', pivot: [600, 512] },
  shoeL: { parent: 'legL', pivot: [618, 862] },
  torso: { parent: 'root', pivot: [556, 470] },
  shR: { parent: 'torso', pivot: [468, 305] },
  elR: { parent: 'shR', pivot: [398, 332] },
  wrR: { parent: 'elR', pivot: [376, 218] },
  shL: { parent: 'torso', pivot: [638, 318] },
  elL: { parent: 'shL', pivot: [656, 434] },
  wrL: { parent: 'elL', pivot: [664, 538] },
  tape: { parent: 'torso', pivot: [556, 258] },
  neck: { parent: 'torso', pivot: [556, 262] },
  head: { parent: 'neck', pivot: [556, 238] },
  hat: { parent: 'head', pivot: [556, 168] },
};

/** His everyday pose: right arm half lowered, a relaxed hand. */
export const BASE: Pose = { shR: { r: -10 }, elR: { r: -18 }, wrR: { r: -8 } };
export const BASE_FACE: Required<Face> = { eyes: 'open', mouth: 'smile' };

/** How far each joint may go before the art shows a gap or a hard edge (checked in tests). */
export const LIMITS: { bone: Bone; ch: Channel; min: number; max: number; why: string }[] = [
  { bone: 'root', ch: 'r', min: 0, max: 0, why: 'turning the root tips the feet; lean on the torso' },
  { bone: 'shR', ch: 'r', min: -12, max: 20, why: 'the right arm has no upper-arm bar to hang down' },
  { bone: 'elR', ch: 'r', min: -32, max: 70, why: 'the elbow ball runs out past these' },
  { bone: 'shL', ch: 'r', min: -25, max: 12, why: 'the shoulder cap runs out past -25' },
  { bone: 'elL', ch: 'r', min: -50, max: 35, why: 'the invented elbow disc shows a flat edge' },
  { bone: 'hat', ch: 'r', min: -8, max: 8, why: 'pale patches on the head show under a tipped hat' },
  { bone: 'hat', ch: 'dy', min: -6, max: 4, why: 'pale patches on the crown show under a lifted hat' },
  { bone: 'head', ch: 'r', min: -10, max: 10, why: 'the neck ball runs out' },
  { bone: 'torso', ch: 'r', min: -8, max: 8, why: 'the hips show a gap under the belt' },
];

const wave = (start: number, swings: number[], step = 160): Key[] =>
  swings.map((r, i) => ({ at: start + step * (i + 1), pose: { elR: { r } }, ease: 'back' as Ease }));

export const REACTIONS: Record<ReactionName, Reaction> = {
  idle: { keys: [] },
  /** The quick reaction to every swipe: a happy bob, done in about a third of a second. */
  nod: {
    keys: [
      { at: 0, face: { mouth: 'open' } },
      { at: 90, pose: { root: { dy: 6, sx: 1.02, sy: 0.97 }, head: { r: 3, dy: 4 } }, ease: 'out' },
      { at: 220, pose: { root: { dy: -10, sx: 0.99, sy: 1.02 }, head: { r: -2, dy: -2 }, hat: { r: -3 } }, ease: 'out' },
      { at: 340, pose: { root: { dy: 0, sx: 1, sy: 1 }, head: { r: 0, dy: 0 }, hat: { r: 0 } }, ease: 'back', face: { mouth: 'smile' } },
    ],
  },
  hello: {
    keys: [
      { at: 0, face: { eyes: 'open', mouth: 'smile' } },
      { at: 180, pose: { shR: { r: 2 }, elR: { r: 0 }, wrR: { r: 0 }, head: { r: -5 } }, ease: 'back' },
      ...wave(180, [14, -14, 12, -10, 0]),
    ],
  },
  comeback: {
    keys: [
      { at: 0, face: { eyes: 'surprised', mouth: 'open' } },
      { at: 150, pose: { root: { dy: 8, sx: 1.03, sy: 0.96 } }, ease: 'out' },
      { at: 340, pose: { root: { dy: -22, sx: 0.98, sy: 1.03 }, shR: { r: 6 }, elR: { r: 0 }, wrR: { r: 0 }, head: { r: -6 } }, ease: 'out' },
      { at: 480, pose: { root: { dy: 0, sx: 1.02, sy: 0.98 } }, ease: 'in', face: { eyes: 'open', mouth: 'smile' } },
      { at: 600, pose: { root: { sx: 1, sy: 1 } }, ease: 'back' },
      ...wave(600, [16, -16, 14, -12, 10, 0], 150),
    ],
  },
  smallWin: {
    keys: [
      { at: 0, face: { eyes: 'open', mouth: 'smile' } },
      { at: 110, pose: { root: { dy: 10, sx: 1.03, sy: 0.96 } }, ease: 'out' },
      {
        at: 280,
        pose: { root: { dy: -34, sx: 0.97, sy: 1.04 }, shL: { r: -22 }, elL: { r: -48 }, shR: { r: 8 }, elR: { r: 10 }, hat: { r: -7, dy: -5 } },
        ease: 'out',
        face: { mouth: 'open' },
      },
      { at: 430, pose: { root: { dy: 0, sx: 1.03, sy: 0.97 } }, ease: 'in' },
      { at: 580, pose: { root: { sx: 1, sy: 1 }, shL: { r: -10 }, elL: { r: -20 }, hat: { r: 4, dy: 0 } }, ease: 'back', face: { mouth: 'smile' } },
      { at: 720, pose: { hat: { r: -2 } }, ease: 'inOut' },
      { at: 840, pose: { hat: { r: 0 } }, ease: 'inOut' },
    ],
  },
  levelUp: {
    keys: [
      { at: 0, face: { eyes: 'open', mouth: 'closed' } },
      { at: 200, pose: { root: { dy: 18, sx: 1.06, sy: 0.92 }, head: { sx: 0.97, sy: 1.03 } }, ease: 'out' },
      {
        at: 440,
        pose: {
          root: { dy: -60, sx: 0.95, sy: 1.06 }, head: { sx: 1, sy: 1 },
          shL: { r: -24 }, elL: { r: -44 }, shR: { r: 10 }, elR: { r: -28 }, hat: { r: -8, dy: -6 },
        },
        ease: 'out',
        face: { eyes: 'surprised', mouth: 'surprised' },
      },
      { at: 660, pose: { root: { dy: 0, sx: 1.08, sy: 0.9 }, head: { sx: 1.03, sy: 0.97 } }, ease: 'in' },
      { at: 840, pose: { root: { sx: 0.98, sy: 1.03 }, head: { sx: 1, sy: 1 } }, ease: 'out', face: { eyes: 'closed', mouth: 'open' } },
      { at: 1000, pose: { root: { sx: 1, sy: 1 }, hat: { r: 7, dy: 0 } }, ease: 'back' },
      { at: 1280, pose: { hat: { r: 0 }, shL: { r: -12 }, elL: { r: -18 } }, ease: 'inOut', face: { eyes: 'open', mouth: 'smile' } },
    ],
  },
  nudge: {
    keys: [
      { at: 0, face: { eyes: 'open', mouth: 'closed' } },
      { at: 300, pose: { torso: { r: -5 }, head: { r: -6 }, shL: { r: -12 }, elL: { r: -30 } }, ease: 'inOut' },
      { at: 500, pose: { elL: { r: -10 } }, ease: 'inOut' },
      { at: 700, pose: { elL: { r: -32 } }, ease: 'inOut' },
      { at: 900, pose: { elL: { r: -10 } }, ease: 'inOut' },
      { at: 1100, pose: { elL: { r: -30 } }, ease: 'inOut' },
      { at: 1500, pose: { elL: { r: -28 } }, ease: 'linear' },
    ],
  },
  thinking: {
    hold: true,
    keys: [
      { at: 0, face: { eyes: 'open', mouth: 'closed' } },
      { at: 450, pose: { shR: { r: -8 }, elR: { r: 62 }, wrR: { r: 10 }, neck: { r: 5 }, head: { r: 4, dy: -3 } }, ease: 'inOut' },
    ],
  },
};

/** Ease and time to settle back into the everyday pose once a reaction ends. */
export const RETURN_MS = 280;

export function baseValue(bone: Bone, ch: Channel): number {
  return BASE[bone]?.[ch] ?? (ch === 'sx' || ch === 'sy' ? 1 : 0);
}

export type Segment = { dur: number; to: number; ease: Ease };
export type Track = { bone: Bone; ch: Channel; segs: Segment[] };

/**
 * Turns a reaction's keys into one track per moving channel. A channel keeps its last value until a later key
 * names it again. A reaction that doesn't hold ends with every moved channel easing back to the everyday pose.
 */
export function tracksFor(name: ReactionName): Track[] {
  const r = REACTIONS[name];
  const map = new Map<string, Track & { last: number }>();
  for (const k of r.keys) {
    for (const [bone, chs] of Object.entries(k.pose ?? {}) as [Bone, Partial<Record<Channel, number>>][]) {
      for (const [ch, v] of Object.entries(chs) as [Channel, number][]) {
        const id = `${bone}.${ch}`;
        const t = map.get(id) ?? { bone, ch, segs: [], last: 0 };
        t.segs.push({ dur: Math.max(16, k.at - t.last), to: v, ease: k.ease ?? 'inOut' });
        t.last = k.at;
        map.set(id, t);
      }
    }
  }
  const end = endOf(name);
  return [...map.values()].map(({ bone, ch, segs, last }) => ({
    bone,
    ch,
    segs: r.hold ? segs : [...segs, ...(end > last ? [{ dur: end - last, to: segs[segs.length - 1].to, ease: 'linear' as Ease }] : []), { dur: RETURN_MS, to: baseValue(bone, ch), ease: 'inOut' as Ease }],
  }));
}

/** When the last key of a reaction lands (ms). */
export function endOf(name: ReactionName): number {
  return REACTIONS[name].keys.reduce((m, k) => Math.max(m, k.at), 0);
}

/** Face changes in order, with the everyday face at the end unless the reaction holds. */
export function facesFor(name: ReactionName): { at: number; face: Face }[] {
  const r = REACTIONS[name];
  const list = r.keys.filter((k) => k.face).map((k) => ({ at: k.at, face: k.face as Face }));
  if (!r.hold) list.push({ at: endOf(name) + RETURN_MS, face: BASE_FACE });
  return list;
}

/** The old pose names the app passes around, as rig reactions. */
export const POSE_REACTION: Record<string, ReactionName> = {
  wave: 'hello',
  points: 'smallWin',
  celebrate: 'levelUp',
  nudge: 'nudge',
  thinking: 'thinking',
  comeback: 'comeback',
};
