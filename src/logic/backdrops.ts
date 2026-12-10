/**
 * Which video still sits behind which screen. Each still is the last frame of
 * that video, so when a video ends it seems to stop and become the background.
 * Onboarding sits on the opening catwalk's last frame; level one's screens on
 * Foundation's; level two's on Range's. Elevate and Signature are ready for
 * when those levels get screens.
 */
export type Shot = 'opening' | 'foundation' | 'range' | 'elevate' | 'signature';

export interface ShotState {
  onboarded: boolean;
  levelTwoUnlocked: boolean;
}

export function shotFor(pathname: string, s: ShotState): Shot {
  // Behind the opening video, its own last frame, so the video seems to stop and stay.
  if (pathname === '/' || pathname === '' || pathname.startsWith('/onboarding') || !s.onboarded) return 'opening';
  return s.levelTwoUnlocked ? 'range' : 'foundation';
}
