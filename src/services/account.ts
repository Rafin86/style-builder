import AsyncStorage from '@react-native-async-storage/async-storage';

import { isOnline } from './config';
import { supabase } from './supabase';

/** Everything that makes up one person's progress: closet, level and picks. */
export interface ProgressSnapshot {
  version: 1;
  savedAt: string;
  data: Record<string, unknown>;
}

export interface AccountUser {
  id: string;
  email: string | null;
}

/**
 * Accounts and saving. One interface, two backends:
 * - "phone": saves on this phone only (works with no setup).
 * - "cloud": Supabase sign-in by emailed code, progress saved to the cloud so it follows you to a new phone.
 */
export interface AccountService {
  mode: 'phone' | 'cloud';
  currentUser(): Promise<AccountUser | null>;
  /** Emails a six-digit sign-in code. */
  sendCode(email: string): Promise<void>;
  verifyCode(email: string, code: string): Promise<AccountUser>;
  signOut(): Promise<void>;
  saveProgress(snapshot: ProgressSnapshot): Promise<void>;
  loadProgress(): Promise<ProgressSnapshot | null>;
}

const BACKUP_KEY = 'style-builder-pro-backup-v1';

/** Works with no account: keeps a backup copy on this phone. */
export const phoneAccount: AccountService = {
  mode: 'phone',
  currentUser: async () => null,
  sendCode: async () => {
    throw new Error('Cloud accounts are not set up in this version yet.');
  },
  verifyCode: async () => {
    throw new Error('Cloud accounts are not set up in this version yet.');
  },
  signOut: async () => {},
  saveProgress: async (snapshot) => {
    await AsyncStorage.setItem(BACKUP_KEY, JSON.stringify(snapshot));
  },
  loadProgress: async () => {
    const raw = await AsyncStorage.getItem(BACKUP_KEY);
    return raw ? (JSON.parse(raw) as ProgressSnapshot) : null;
  },
};

/** Supabase: email code sign-in and one progress row per person (see supabase/schema.sql). */
export const cloudAccount: AccountService = {
  mode: 'cloud',
  currentUser: async () => {
    const { data } = await supabase()!.auth.getUser();
    return data.user ? { id: data.user.id, email: data.user.email ?? null } : null;
  },
  sendCode: async (email) => {
    const { error } = await supabase()!.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (error) throw error;
  },
  verifyCode: async (email, code) => {
    const { data, error } = await supabase()!.auth.verifyOtp({ email, token: code, type: 'email' });
    if (error || !data.user) throw error ?? new Error('That code did not work.');
    return { id: data.user.id, email: data.user.email ?? null };
  },
  signOut: async () => {
    await supabase()!.auth.signOut();
  },
  saveProgress: async (snapshot) => {
    const user = await cloudAccount.currentUser();
    if (!user) return;
    const { error } = await supabase()!
      .from('progress')
      .upsert({ user_id: user.id, snapshot, updated_at: snapshot.savedAt });
    if (error) throw error;
  },
  loadProgress: async () => {
    const user = await cloudAccount.currentUser();
    if (!user) return null;
    const { data, error } = await supabase()!.from('progress').select('snapshot').eq('user_id', user.id).maybeSingle();
    if (error) throw error;
    return (data?.snapshot as ProgressSnapshot | undefined) ?? null;
  },
};

export const account: AccountService = isOnline ? cloudAccount : phoneAccount;
