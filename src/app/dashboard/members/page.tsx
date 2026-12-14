import Link from "next/link";
import { ChevronRight, Users } from "lucide-react";
import { getShop } from "@/lib/shop";

export const dynamic = "force-dynamic";

function ago(iso: string | null): string {
  if (!iso) return "No visits yet";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

export default async function MembersPage() {
  const { supabase, shop, program } = await getShop();
  const { data: members } = await supabase
    .from("passes")
    .select("id, customer_name, stamps, total_stamps, rewards_redeemed, last_visit_at, created_at")
    .eq("business_id", shop.id)
    .order("last_visit_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(500);

  return (
    <div>
      <h1 className="text-[28px] font-bold tracking-tight mb-1">Members</h1>
      <p className="text-[15px] text-stone-500 mb-5">
        {members?.length ?? 0} people have your card. Tap one to stamp it.
      </p>
      {!members?.length ? (
        <div className="card p-8 text-center">
          <Users size={32} className="mx-auto text-stone-300 mb-3" />
          <p className="text-[16px] font-medium">No members yet</p>
          <p className="text-[14px] text-stone-500 mt-1">
            <Link href="/dashboard/qr" className="underline">Print your QR stand</Link> and put it by the register.
          </p>
        </div>
      ) : (
        <div className="card divide-y divide-stone-100">
          {members.map((m) => (
            <Link key={m.id} href={`/dashboard/stamp?pass=${m.id}`} className="flex items-center gap-3 p-4 min-h-[64px]">
              <span className="flex-1 min-w-0">
                <span className="block text-[16px] font-medium truncate">{m.customer_name || "Guest"}</span>
                <span className="block text-[13px] text-stone-500">
                  {ago(m.last_visit_at)} · {m.total_stamps} visits · {m.rewards_redeemed} rewards
                </span>
              </span>
              <span className="text-[15px] font-semibold tabular-nums">
                {Math.min(m.stamps, program.stamps_required)}/{program.stamps_required}
              </span>
              <ChevronRight size={18} className="text-stone-300" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
