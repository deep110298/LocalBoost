import Link from "next/link";
import { ChevronRight, Inbox, Mail } from "lucide-react";
import { getShop } from "@/lib/shop";
import SignOutButton from "./sign-out-button";
import PlanSection from "./plan-section";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const { supabase, user, shop } = await getShop();
  const { data: admin } = await supabase.from("lb_admins").select("email").limit(1);
  return (
    <div>
      <h1 className="text-[28px] font-bold tracking-tight mb-5">Settings</h1>

      <h2 className="text-[15px] font-semibold text-stone-500 uppercase tracking-wide mb-2 px-1">Account</h2>
      <div className="card p-4 mb-6 flex items-center gap-4">
        <Mail size={22} style={{ color: "var(--color-chili)" }} />
        <div className="min-w-0">
          <div className="text-[16px] font-medium truncate">{user.email}</div>
          <div className="text-[14px] text-stone-500">
            Staff can sign in with this email on the shop&apos;s phone to use the stamper.
          </div>
        </div>
      </div>

      {admin?.length ? (
        <Link href="/dashboard/leads" className="card p-4 mb-6 flex items-center gap-4">
          <Inbox size={22} style={{ color: "var(--color-chili)" }} />
          <span className="flex-1 text-[16px] font-medium">Demo leads</span>
          <ChevronRight size={18} className="text-stone-300" />
        </Link>
      ) : null}

      <PlanSection businessId={shop.id} createdAt={shop.created_at} />

      <div className="mt-6">
        <SignOutButton />
      </div>
    </div>
  );
}
