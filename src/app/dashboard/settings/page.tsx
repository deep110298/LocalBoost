import { Mail } from "lucide-react";
import { getShop } from "@/lib/shop";
import SignOutButton from "./sign-out-button";
import PlanSection from "./plan-section";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const { user, shop } = await getShop();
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

      <PlanSection businessId={shop.id} createdAt={shop.created_at} />

      <div className="mt-6">
        <SignOutButton />
      </div>
    </div>
  );
}
