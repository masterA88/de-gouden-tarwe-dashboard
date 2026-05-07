import { createClient } from "@supabase/supabase-js";

// Browser-safe client. Anon key has read-only access via RLS policies
// defined in supabase/schema.sql. Never use the service-role key here.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: { persistSession: false },
  }
);
