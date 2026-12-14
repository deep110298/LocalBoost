import "server-only";
import { redirect } from "next/navigation";
import { createServerSupabase } from "./supabase-server";
import { makeSlug } from "./slug";

export interface Shop {
  id: string;
  name: string;
  slug: string;
  google_review_url: string | null;
  created_at: string;
}
export interface Program {
  stamps_required: number;
  reward: string;
  bg_color: string;
  fg_color: string;
  accent_color: string;
  ask_name: boolean;
  offer: string | null;
  offer_updated_at: string | null;
}

/** The signed-in owner's shop and card, created on first visit. */
export async function getShop() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  let { data: shop } = await supabase
    .from("businesses")
    .select("id, name, slug, google_review_url, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .single();
  if (!shop) {
    const { data } = await supabase
      .from("businesses")
      .insert({ user_id: user.id, name: "My business", slug: makeSlug("shop") })
      .select("id, name, slug, google_review_url, created_at")
      .single();
    shop = data;
    if (shop) {
      await supabase.from("events").insert({
        business_id: shop.id, user_id: user.id, type: "signup",
        data: { business_name: shop.name, email: user.email },
      });
    }
  }
  if (!shop) throw new Error("Could not create your shop");

  let { data: program } = await supabase
    .from("loyalty_programs")
    .select("stamps_required, reward, bg_color, fg_color, accent_color, ask_name, offer, offer_updated_at")
    .eq("business_id", shop.id)
    .single();
  if (!program) {
    const { data } = await supabase
      .from("loyalty_programs")
      .insert({ business_id: shop.id })
      .select("stamps_required, reward, bg_color, fg_color, accent_color, ask_name, offer, offer_updated_at")
      .single();
    program = data;
  }
  return { supabase, user, shop: shop as Shop, program: program as Program };
}
