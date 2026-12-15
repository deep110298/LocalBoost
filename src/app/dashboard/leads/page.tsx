import Link from "next/link";
import { notFound } from "next/navigation";
import { getShop } from "@/lib/shop";

export const dynamic = "force-dynamic";

// Demo leads: every owner who built a free demo card. Visible only to
// emails listed in the lb_admins table.
export default async function LeadsPage() {
  const { supabase } = await getShop();
  const { data: admin } = await supabase.from("lb_admins").select("email").limit(1);
  if (!admin?.length) notFound();
  const { data: leads } = await supabase
    .from("demo_leads")
    .select("id, created_at, owner_name, email, phone, shop_name, address, category, rating, review_count, customers_per_day, avg_ticket, estimate, added_to_wallet")
    .order("created_at", { ascending: false })
    .limit(300);

  return (
    <div>
      <h1 className="text-[28px] font-bold tracking-tight mb-1">Demo leads</h1>
      <p className="text-[15px] text-stone-500 mb-5">Owners who built a free demo card, newest first.</p>
      <div className="card divide-y divide-stone-100">
        {(leads ?? []).map((l) => {
          const est = l.estimate as { extraSales?: [number, number] } | null;
          return (
            <div key={l.id} className="p-4">
              <div className="flex justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[16px] font-semibold truncate">{l.shop_name}</div>
                  <div className="text-[13px] text-stone-500 truncate">{[l.category, l.address].filter(Boolean).join(" · ")}</div>
                </div>
                <div className="text-[12px] text-stone-400 shrink-0">{new Date(l.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</div>
              </div>
              <div className="mt-2 text-[14px]">
                {l.owner_name} · <a className="underline" href={`mailto:${l.email}`}>{l.email}</a> ·{" "}
                <a className="underline" href={`tel:${l.phone}`}>{l.phone}</a>
              </div>
              <div className="mt-1 text-[13px] text-stone-500">
                {l.customers_per_day ? `${l.customers_per_day}/day` : "No volume given"}
                {l.avg_ticket ? ` · $${l.avg_ticket} ticket` : ""}
                {est?.extraSales ? ` · est. +$${est.extraSales[0]}–${est.extraSales[1]}/mo` : ""}
                {l.added_to_wallet ? " · added card to Wallet" : ""}
              </div>
            </div>
          );
        })}
        {!leads?.length && <p className="p-6 text-[15px] text-stone-500">No demos yet.</p>}
      </div>
      <Link href="/dashboard/settings" className="inline-block mt-5 text-[15px] underline">Back to settings</Link>
    </div>
  );
}
