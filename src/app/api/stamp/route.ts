import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { pushPassUpdates } from "@/lib/apple-pass";

export const runtime = "nodejs";

const MESSAGES: Record<string, string> = {
  not_found: "That card isn't one of yours.",
  reward_ready: "This card is full — redeem the reward first.",
  not_enough_stamps: "Not enough stamps to redeem yet.",
  bad_action: "Unknown action.",
};

// POST /api/stamp { pass_id, action: "stamp" | "redeem" }
export async function POST(req: Request) {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const passId = String(body.pass_id ?? "").trim();
  const action = body.action === "redeem" ? "redeem" : "stamp";
  if (!/^[0-9a-f-]{36}$/i.test(passId)) {
    return NextResponse.json({ error: "That QR code isn't a LocalBoost card." }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("lb_stamp", { p_pass_id: passId, p_action: action });
  if (error) {
    const key = Object.keys(MESSAGES).find((k) => error.message.includes(k));
    return NextResponse.json({ error: key ? MESSAGES[key] : "Couldn't update the card." }, { status: 400 });
  }
  const result = data as { push_tokens: string[] } & Record<string, unknown>;
  const pushed = await pushPassUpdates(result.push_tokens ?? []);
  const { push_tokens: _omit, ...pass } = result;
  void _omit;
  return NextResponse.json({ pass, pushed });
}
