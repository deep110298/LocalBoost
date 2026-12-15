import Link from "next/link";
import { ScanLine, QrCode, Users, Gift, Repeat, ChevronRight, Palette, Share2 } from "lucide-react";
import { getShop } from "@/lib/shop";
import { appUrl } from "@/lib/loyalty";
import { appleConfigured } from "@/lib/apple-pass";

export const dynamic = "force-dynamic";

function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

export default async function DashboardHome() {
  const { supabase, shop, program } = await getShop();
  const since30 = daysAgoIso(30);

  const [{ count: members }, { data: recent }, { data: passStats }] = await Promise.all([
    supabase.from("passes").select("id", { count: "exact", head: true }).eq("business_id", shop.id),
    supabase
      .from("stamp_events")
      .select("kind, created_at, pass_id")
      .eq("business_id", shop.id)
      .gte("created_at", since30)
      .order("created_at", { ascending: false })
      .limit(1000),
    supabase.from("passes").select("total_stamps").eq("business_id", shop.id).limit(5000),
  ]);

  const events = recent ?? [];
  const joins30 = events.filter((e) => e.kind === "join").length;
  const stamps30 = events.filter((e) => e.kind === "stamp").length;
  const rewards30 = events.filter((e) => e.kind === "redeem").length;
  const total = passStats?.length ?? 0;
  const returning = (passStats ?? []).filter((p) => p.total_stamps >= 2).length;
  const repeatRate = total ? Math.round((returning / total) * 100) : 0;
  const joinLink = `${appUrl()}/j/${shop.slug}`;
  const needsSetup = shop.name === "My business";

  return (
    <div>
      <h1 className="text-[28px] font-bold tracking-tight mb-1">{shop.name}</h1>
      <p className="text-[15px] text-stone-500 mb-6">Your loyalty card, last 30 days.</p>

      {needsSetup && (
        <Link
          href="/dashboard/card"
          className="flex items-center gap-3 rounded-2xl px-4 py-3.5 mb-5 bg-white border-2"
          style={{ borderColor: "var(--color-chili)" }}
        >
          <Palette size={22} style={{ color: "var(--color-chili)" }} />
          <span className="flex-1">
            <span className="block text-[15px] font-semibold">Design your card</span>
            <span className="block text-[13px] text-stone-500">Add your shop name, reward and colors.</span>
          </span>
          <ChevronRight size={20} className="text-stone-300" />
        </Link>
      )}

      <Link href="/dashboard/stamp" className="btn-primary w-full mb-4 gap-2">
        <ScanLine size={20} /> Open stamper
      </Link>

      <div className="grid grid-cols-2 gap-3 mb-6">
        {[
          { icon: Users, label: "Members", value: members ?? 0, sub: `+${joins30} this month` },
          { icon: ScanLine, label: "Stamps given", value: stamps30, sub: "last 30 days" },
          { icon: Gift, label: "Rewards redeemed", value: rewards30, sub: "last 30 days" },
          { icon: Repeat, label: "Came back", value: `${repeatRate}%`, sub: "of members, 2+ visits" },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <s.icon size={20} className="text-stone-400 mb-2" />
            <div className="text-[24px] font-bold tracking-tight">{s.value}</div>
            <div className="text-[13px] text-stone-600">{s.label}</div>
            <div className="text-[12px] text-stone-400">{s.sub}</div>
          </div>
        ))}
      </div>

      <h2 className="text-[17px] font-semibold mb-3">Get customers joining</h2>
      <div className="card divide-y divide-stone-100 mb-6">
        <Link href="/dashboard/qr" className="flex items-center gap-4 p-4 min-h-[68px]">
          <QrCode size={22} style={{ color: "var(--color-chili)" }} />
          <span className="flex-1">
            <span className="block text-[16px] font-medium">Print your QR stand</span>
            <span className="block text-[14px] text-stone-500">Put it next to the register</span>
          </span>
          <ChevronRight size={20} className="text-stone-300" />
        </Link>
        <div className="flex items-center gap-4 p-4 min-h-[68px]">
          <Share2 size={22} style={{ color: "var(--color-chili)" }} />
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-medium">Join link</span>
            <a href={joinLink} className="block text-[14px] text-stone-500 truncate underline">{joinLink}</a>
          </span>
        </div>
      </div>

      {!appleConfigured() && (
        <p className="text-[13px] text-stone-500 card p-4">
          Apple Wallet signing isn&apos;t switched on yet, so iPhones get the web card for now.
          Program: {program.stamps_required} stamps for {program.reward}.
        </p>
      )}
    </div>
  );
}
