import { createClient } from "@supabase/supabase-js";

// Anon client for public routes (join page, web card, Apple's web service).
// It never carries a user session; data access goes through the
// SECURITY DEFINER lb_* functions, which check each pass's own token.
export function publicSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
