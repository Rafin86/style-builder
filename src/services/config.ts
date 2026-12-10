/**
 * Which online services Style Builder Pro can reach.
 *
 * Nothing secret lives in the repo. The two Supabase values are read at build
 * time from EAS environment variables (see PRO.md). Without them the app runs
 * fully on this phone with sample AI results.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const SUPABASE = { url, anonKey };

/** True once both Supabase values were set for this build. */
export const isOnline = Boolean(url && anonKey);

/** What the app shows when something runs on sample data. */
export const OFFLINE_NOTE = 'Sample result. The AI service is not connected yet.';
