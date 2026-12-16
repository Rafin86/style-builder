import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { setShopItems } from './catalog';
import { parseFeed } from './feedFormat';

/** The starter catalogue online. Later a store feed gets turned into a file of the same shape at this address. */
export const FEED_URL = 'https://raw.githubusercontent.com/Rafin86/style-builder/v1/catalog/level1.json';
const CACHE_KEY = 'catalogue-level1';

/**
 * Uses the last downloaded catalogue straight away, then fetches the online one.
 * Returns how many items are in use, or null when nothing changed (offline or a bad file): the built-in copy stays.
 */
export async function loadFeed(onItems: (count: number) => void): Promise<void> {
  try {
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    const items = cached ? parseFeed(JSON.parse(cached)) : null;
    if (items) {
      setShopItems(items);
      onItems(items.length);
    }
  } catch {
    // A bad cached copy is ignored.
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(FEED_URL, { signal: ctrl.signal, headers: { 'Cache-Control': 'no-cache' } });
    if (!res.ok) return;
    const text = await res.text();
    const items = parseFeed(JSON.parse(text));
    if (!items) return;
    setShopItems(items);
    onItems(items.length);
    await AsyncStorage.setItem(CACHE_KEY, text);
  } catch {
    // Offline or slow: keep what we have.
  } finally {
    clearTimeout(timer);
  }
}

/** Bumps when a catalogue is put in use, so screens pick again from the new items. */
export const useFeed = create<{ version: number; count: number }>(() => ({ version: 0, count: 0 }));

/** Called once when the app opens. */
export function startFeed() {
  void loadFeed((count) => useFeed.setState((f) => ({ version: f.version + 1, count })));
}
