// Shared loyalty types and helpers.

export interface PublicProgram {
  business_id: string;
  name: string;
  slug: string;
  stamps_required: number;
  reward: string;
  bg_color: string;
  fg_color: string;
  accent_color: string;
  ask_name: boolean;
}

export interface PassBundle {
  id: string;
  auth_token: string;
  customer_name: string | null;
  stamps: number;
  rewards_redeemed: number;
  updated_at: string;
  business_name: string;
  slug: string;
  google_review_url: string | null;
  stamps_required: number;
  reward: string;
  offer: string | null;
  bg_color: string;
  fg_color: string;
  accent_color: string;
}

export function appUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

/** "●●●○○○○○○○" — reads well on a Wallet card and a lock screen. */
export function stampDots(stamps: number, required: number): string {
  const filled = Math.min(stamps, required);
  return "●".repeat(filled) + "○".repeat(Math.max(required - filled, 0));
}

export function isApplePlatform(userAgent: string | null): boolean {
  if (!userAgent) return false;
  return /iPhone|iPad|iPod/i.test(userAgent) ||
    (/Macintosh/i.test(userAgent) && /Safari/i.test(userAgent) && !/Chrome|Chromium|Edg/i.test(userAgent));
}

export function platformOf(userAgent: string | null): "apple" | "android" | "other" {
  if (isApplePlatform(userAgent)) return "apple";
  if (userAgent && /Android/i.test(userAgent)) return "android";
  return "other";
}
