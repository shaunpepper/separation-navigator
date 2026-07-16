// ——— Supabase storage adapter ———
// Two environment variables required (add to Vercel + .env.local):
//   VITE_SUPABASE_URL      e.g. https://xxxx.supabase.co
//   VITE_SUPABASE_ANON_KEY your project's public anon key

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

async function sb(method, key, body) {
  const url = `${supabaseUrl}/rest/v1/journey_store${method === "GET" ? `?key=eq.${encodeURIComponent(key)}&select=value` : ""}`;
  const res = await fetch(url, {
    method,
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      "Content-Type": "application/json",
      Prefer: method === "POST" ? "resolution=merge-duplicates,return=minimal" : undefined,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return res;
}

export async function sGet(key) {
  try {
    if (!supabaseUrl) return localGet(key);
    const res = await sb("GET", key);
    if (!res.ok) return null;
    const rows = await res.json();
    return rows?.[0]?.value ?? null;
  } catch {
    return localGet(key);
  }
}

export async function sSet(key, val) {
  try {
    if (!supabaseUrl) return localSet(key, val);
    const res = await sb("POST", key, { key, value: val, updated_at: new Date().toISOString() });
    return res.ok || res.status === 201;
  } catch {
    return localSet(key, val);
  }
}

// Fallback to localStorage when Supabase isn't configured (local dev)
function localGet(key) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; }
}
function localSet(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch { return false; }
}
