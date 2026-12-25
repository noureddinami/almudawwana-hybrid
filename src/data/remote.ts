import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { SITE_URL, SUPABASE_ANON_KEY, SUPABASE_URL } from '../config';

export class OfflineError extends Error {}

/**
 * API du site. Elle n'envoie pas d'en-têtes CORS : on passe par la couche native
 * sur Android, et par le proxy Vite en développement.
 */
export async function siteApi<T>(path: string, body?: unknown): Promise<T> {
  let status: number;
  let data: any;
  try {
    if (Capacitor.isNativePlatform()) {
      const res = await CapacitorHttp.request({
        url: SITE_URL + path,
        method: body ? 'POST' : 'GET',
        headers: body ? { 'Content-Type': 'application/json' } : {},
        data: body,
        connectTimeout: 15000,
        readTimeout: 30000,
      });
      status = res.status;
      data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
    } else {
      const res = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
      status = res.status;
      data = await res.json();
    }
  } catch {
    throw new OfflineError();
  }
  if (status >= 400) throw new Error(data?.message ?? data?.error ?? `HTTP ${status}`);
  return data as T;
}

/** Lecture seule Supabase (REST) avec la clé anon. */
export async function supabaseSelect<T>(query: string): Promise<T[]> {
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/rest/v1/${query}`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
      signal: AbortSignal.timeout(30000),
    });
  } catch {
    throw new OfflineError();
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
