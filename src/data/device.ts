import { Preferences } from '@capacitor/preferences';

/** Identifiant d'installation anonyme (limite anti-abus des commentaires). */
export async function deviceId(): Promise<string> {
  const { value } = await Preferences.get({ key: 'device_id' });
  if (value) return value;
  const id = crypto.randomUUID();
  await Preferences.set({ key: 'device_id', value: id });
  return id;
}
