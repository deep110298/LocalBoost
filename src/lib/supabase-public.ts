import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "@/lib/config";

// Anon client for public routes (join page, web card, Apple's web service).
// It never carries a user session; data access goes through the
// SECURITY DEFINER lb_* functions, which check each pass's own token.
export function publicSupabase() {
  return createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
