import { useEffect } from 'react';

import { snapshotOf } from '@/logic/pro';
import { account } from '@/services/account';

import { useStyle } from './store';

/**
 * Saves progress a couple of seconds after any change: to the cloud when signed
 * in (Supabase), otherwise as a backup copy on this phone. Errors never interrupt
 * the person; the next change tries again.
 */
export function useAutoSave() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const unsub = useStyle.subscribe((state) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(async () => {
        try {
          if (account.mode === 'cloud' && !(await account.currentUser())) return;
          await account.saveProgress(snapshotOf(state as unknown as Record<string, unknown>, new Date()));
        } catch {
          // Offline or not set up: keep going; local storage still has everything.
        }
      }, 2000);
    });
    return () => {
      if (timer) clearTimeout(timer);
      unsub();
    };
  }, []);
}

/** After sign-in: take the account's copy if it has one, otherwise upload this phone's. */
export async function syncAfterSignIn(): Promise<'restored' | 'uploaded'> {
  const cloud = await account.loadProgress();
  if (cloud?.data) {
    useStyle.getState().restore(cloud.data);
    return 'restored';
  }
  await account.saveProgress(snapshotOf(useStyle.getState() as unknown as Record<string, unknown>, new Date()));
  return 'uploaded';
}
