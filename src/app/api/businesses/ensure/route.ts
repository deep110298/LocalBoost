import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { makeSlug } from "@/lib/slug";

// POST /api/businesses/ensure — the user's shop (created on first visit,
// with a default loyalty card so the QR works right away).
export async function POST() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { data: existing } = await supabase
    .from("businesses")
    .select("id, name, slug, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .single();
  if (existing) {
    await supabase.from("loyalty_programs").upsert({ business_id: existing.id }, { onConflict: "business_id", ignoreDuplicates: true });
    return NextResponse.json({ business: existing, created: false });
  }

  const { data, error } = await supabase
    .from("businesses")
    .insert({ user_id: user.id, name: "My business", slug: makeSlug("shop") })
    .select("id, name, slug, created_at")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await supabase.from("loyalty_programs").insert({ business_id: data.id });

  await supabase.from("events").insert({
    business_id: data.id,
    user_id: user.id,
    type: "signup",
    data: { business_name: data.name, email: user.email },
  });

  return NextResponse.json({ business: data, created: true });
}
