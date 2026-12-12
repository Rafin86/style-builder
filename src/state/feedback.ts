import * as Haptics from 'expo-haptics';
import { createVideoPlayer, type VideoPlayer } from 'expo-video';

/**
 * The sounds and buzzes behind each celebration, each step bigger than the last:
 * a piece added gets a crisp buzz and a soft chord, an outfit finished gets a runway beat
 * (boom, boom, boom) with a buzz on each beat, and an outfit worn gets a rising chime.
 * The sounds are made by scripts/make-sounds.js. They play through expo-video's player,
 * which plays plain audio files as well, so no extra audio package is needed.
 */
const SOUNDS = {
  chord: require('../../assets/sounds/chord.wav'),
  runway: require('../../assets/sounds/runway.wav'),
  chime: require('../../assets/sounds/chime.wav'),
} as const;
type Sound = keyof typeof SOUNDS;

const players: Partial<Record<Sound, VideoPlayer>> = {};

function play(sound: Sound) {
  try {
    let player = players[sound];
    if (!player) {
      player = createVideoPlayer(SOUNDS[sound]);
      // Play over his music rather than stopping it.
      player.audioMixingMode = 'mixWithOthers';
      players[sound] = player;
    }
    player.currentTime = 0;
    player.play();
  } catch {
    // A sound that can't play never blocks the celebration.
  }
}

const buzz = (style: Haptics.ImpactFeedbackStyle) => Haptics.impactAsync(style).catch(() => {});

/** A piece added: a short crisp buzz and a soft chord. */
export function pieceAdded() {
  buzz(Haptics.ImpactFeedbackStyle.Rigid);
  play('chord');
}

/** An outfit finished: the runway beat, with a buzz on each of the three beats. */
export function outfitFinished() {
  play('runway');
  [0, 450, 900].forEach((ms) => setTimeout(() => buzz(Haptics.ImpactFeedbackStyle.Heavy), ms));
}

/** An outfit worn: the chime and a success buzz. */
export function outfitWorn() {
  play('chime');
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

/** A card dealt into the collage: a light tap. */
export function cardDealt() {
  buzz(Haptics.ImpactFeedbackStyle.Light);
}
