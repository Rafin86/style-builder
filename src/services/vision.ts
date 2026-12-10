import { isOnline } from './config';
import { supabase } from './supabase';

/** A photo picked or taken on the phone, ready to send. */
export interface Photo {
  uri: string;
  /** JPEG or PNG data, base64 without a header. */
  base64: string;
  mediaType: 'image/jpeg' | 'image/png';
}

export interface PaletteReading {
  /** Short name, for example "Warm and deep". */
  name: string;
  season: string;
  /** The version of white that suits this person. */
  white: string;
  accent: string;
  swatches: { name: string; hex: string }[];
  /** One sentence on why. */
  why: string;
}

export interface OutfitRating {
  /** 1 to 10. */
  score: number;
  headline: string;
  works: string[];
  change: string[];
}

export interface TagReading {
  /** What the piece is, for example "Oxford shirt". */
  piece: string;
  brand: string | null;
  size: string | null;
  fabric: string | null;
  care: string[];
  colourName: string | null;
  colourHex: string | null;
}

export interface VisionService {
  mode: 'sample' | 'ai';
  readPalette(photo: Photo): Promise<PaletteReading>;
  rateOutfit(photo: Photo, context: string): Promise<OutfitRating>;
  readTag(photo: Photo): Promise<TagReading>;
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Fixed sample answers, so every screen works before an AI account exists. */
export const sampleVision: VisionService = {
  mode: 'sample',
  readPalette: async () => {
    await wait(900);
    return {
      name: 'Warm and deep',
      season: 'Deep Autumn',
      white: '#F3EAD8',
      accent: '#D2642F',
      swatches: [
        { name: 'Warm ivory', hex: '#F3EAD8' },
        { name: 'Espresso', hex: '#3B2A20' },
        { name: 'Olive', hex: '#5E6B3A' },
        { name: 'Camel', hex: '#B98A55' },
        { name: 'Deep navy', hex: '#22304A' },
        { name: 'Rust', hex: '#D2642F' },
      ],
      why: 'Warm undertone with deep hair and eyes, so rich earthy colours sit best near the face.',
    };
  },
  rateOutfit: async () => {
    await wait(900);
    return {
      score: 7,
      headline: 'Clean and put together, one step from sharp.',
      works: ['The trousers break just at the shoe.', 'Colours stay inside your palette.'],
      change: ['Tuck the shirt for a cleaner line.', 'Swap the sneakers for brown boots to step it up.'],
    };
  },
  readTag: async () => {
    await wait(900);
    return {
      piece: 'Oxford shirt',
      brand: 'Sample brand',
      size: 'M, slim fit',
      fabric: '100% cotton',
      care: ['Machine wash cold', 'Hang to dry', 'Warm iron'],
      colourName: 'Light blue',
      colourHex: '#A9C4E2',
    };
  },
};

async function callVision<T>(task: 'palette' | 'rate' | 'tag', photo: Photo, context?: string): Promise<T> {
  const { data, error } = await supabase()!.functions.invoke('style-vision', {
    body: { task, image: photo.base64, mediaType: photo.mediaType, context: context ?? '' },
  });
  if (error) throw error;
  if (!data || typeof data !== 'object' || !('result' in data)) throw new Error('The AI service sent an empty answer.');
  return (data as { result: T }).result;
}

/** Real AI: a Supabase Edge Function (supabase/functions/style-vision) that calls the vision model. The AI key stays on the server. */
export const aiVision: VisionService = {
  mode: 'ai',
  readPalette: (photo) => callVision<PaletteReading>('palette', photo),
  rateOutfit: (photo, context) => callVision<OutfitRating>('rate', photo, context),
  readTag: (photo) => callVision<TagReading>('tag', photo),
};

export const vision: VisionService = isOnline ? aiVision : sampleVision;
