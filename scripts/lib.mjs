export const API = process.env.API_URL ?? 'https://modawana.app';
export const SUPABASE_URL = 'https://aoojpafediogwfdacqww.supabase.co';
export const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvb2pwYWZlZGlvZ3dmZGFjcXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3NDMzMzMsImV4cCI6MjA5NDMxOTMzM30.R2B20L4NM1zNa_33t6ZQgOSxFHcfg16_RkKWLwQ3swo';

export async function json(url, headers) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(120000) });
      if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
      return await res.json();
    } catch (e) {
      if (attempt >= 3) throw e;
    }
  }
}

export async function all(resource, since) {
  const rows = [];
  for (let page = 1; ; page++) {
    const qs = `page=${page}&per_page=1000${since ? `&updated_since=${encodeURIComponent(since)}` : ''}`;
    const res = await json(`${API}/api/v1/sync/${resource}?${qs}`);
    rows.push(...res.data);
    if (page >= res.last_page) return rows;
  }
}

/** Les mots-clés et l'URL source ne sont pas tous exposés par l'API v1. */
export async function codesWithKeywords() {
  const codes = await all('codes');
  const extra = await json(`${SUPABASE_URL}/rest/v1/codes?select=id,keywords`, { apikey: ANON, Authorization: `Bearer ${ANON}` });
  const keywords = new Map(extra.map((r) => [r.id, r.keywords]));
  return codes.map((c) => ({ ...c, keywords: keywords.get(c.id) ?? [] }));
}

export const newest = (rows) => rows.reduce((m, r) => (r.updated_at > m ? r.updated_at : m), '');
