import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Lazy-initialized client. Creating it at import time breaks Next.js
// `next build` static prerender when NEXT_PUBLIC_SUPABASE_URL is not present
// in the build environment — the dashboard is fully client-side, so the
// real client is only needed after hydration when env vars are inlined.
let _client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (_client) return _client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY — " +
      "set both on the Vercel project (Settings → Environment Variables) and redeploy."
    );
  }
  _client = createClient(url, key, { auth: { persistSession: false } });
  return _client;
}

// Browser-safe client. Anon key has read-only access via RLS policies
// defined in supabase/schema.sql. Never use the service-role key here.
export const supabase = new Proxy({} as SupabaseClient, {
  get: (_target, prop) => Reflect.get(getClient(), prop, getClient()),
});
