import { Network } from '@capacitor/network';
import { Preferences } from '@capacitor/preferences';
import { SYNC_BASE_URL } from '../config';
import { getDb } from './db';
import { SYNC_PUBLIC_KEY_HEX } from './public-key';
import { applySync } from './sync-core';

const DAY = 24 * 3600 * 1000;

/** Au lancement, au plus 1×/jour, sans jamais bloquer l'interface. */
export async function syncIfDue(): Promise<boolean> {
  try {
    const { value } = await Preferences.get({ key: 'last_sync' });
    if (Date.now() - Number(value ?? 0) < DAY) return false;
    if (!(await Network.getStatus()).connected) return false;
    const result = await applySync(await getDb(), async (file) => {
      const res = await fetch(SYNC_BASE_URL + file, { cache: 'no-store', signal: AbortSignal.timeout(60000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return new Uint8Array(await res.arrayBuffer());
    }, SYNC_PUBLIC_KEY_HEX);
    await Preferences.set({ key: 'last_sync', value: String(Date.now()) });
    return result === 'applied';
  } catch (e) {
    console.warn('synchro ignorée', e);
    return false;
  }
}
