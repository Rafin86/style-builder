import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { SUPABASE, isOnline } from './config';

let client: SupabaseClient | null = null;

/** The shared Supabase client, or null when this build has no Supabase values. */
export function supabase(): SupabaseClient | null {
  if (!isOnline) return null;
  if (!client) {
    client = createClient(SUPABASE.url, SUPABASE.anonKey, {
      auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
    });
  }
  return client;
}
