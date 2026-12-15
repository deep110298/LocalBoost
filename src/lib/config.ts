// Public settings, built into the app so it runs without any Vercel
// environment variables. None of these are secrets: the Supabase anon key
// is meant to ship to browsers, and every table is protected by RLS.
//
// The old NEXT_PUBLIC_SUPABASE_* variables on Vercel point at the previous
// database, so they are deliberately ignored. To override, use the
// NEXT_PUBLIC_LB_* names below.

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_LB_SUPABASE_URL || "https://ksuyzdqqqheypdbjijfw.supabase.co";

export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_LB_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtzdXl6ZHFxcWhleXBkYmppamZ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyNjk2MjUsImV4cCI6MjExMjg0NTYyNX0.QRorV2JKBdUpaU0qD0Y6CFF68vkaNzl7zT6UiwFpKGU";

/**
 * Public site address, used in QR codes and Apple Wallet's update URL.
 * On a Vercel preview it is the preview's own branch address (Vercel sets
 * VERCEL_ENV and VERCEL_BRANCH_URL itself), so previews test themselves.
 */
export const APP_URL = (
  process.env.NEXT_PUBLIC_LB_APP_URL ||
  (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_BRANCH_URL
    ? `https://${process.env.VERCEL_BRANCH_URL}`
    : "https://www.localboost.site")
).replace(/\/$/, "");

export const APPLE_PASS_TYPE_ID = process.env.APPLE_PASS_TYPE_ID || "pass.site.localboost.loyalty";
