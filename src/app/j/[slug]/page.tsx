import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { publicSupabase } from "@/lib/supabase-public";
import { platformOf, type PublicProgram } from "@/lib/loyalty";
import { WalletCard } from "@/components/wallet-card";
import JoinForm from "./join-form";

export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

async function load(slug: string) {
  const { data } = await publicSupabase().rpc("lb_public_program", { p_slug: slug });
  return data as PublicProgram | null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await load((await params).slug);
  return { title: p ? `${p.name} rewards card` : "Rewards card", robots: { index: false } };
}

// /j/<slug> — what the register QR opens. One field, one button.
export default async function JoinPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { slug } = await params;
  const { error } = await searchParams;
  const program = await load(slug);
  if (!program) notFound();
  const platform = platformOf((await headers()).get("user-agent"));

  return (
    <main className="min-h-dvh flex flex-col items-center px-5 pt-8 pb-10" style={{ background: "#ffffff" }}>
      <WalletCard
        name={program.name}
        reward={program.reward}
        stampsRequired={program.stamps_required}
        stamps={1}
        bg={program.bg_color}
        fg={program.fg_color}
        accent={program.accent_color}
      />
      <h1 className="mt-7 text-[24px] font-bold tracking-tight text-center">
        Get {program.name} rewards
      </h1>
      <p className="mt-1 text-[15px] text-stone-500 text-center max-w-[320px]">
        Collect {program.stamps_required} stamps, get {program.reward.toLowerCase()}. No app, no signup.
      </p>
      {error ? (
        <p className="mt-4 text-[14px] text-red-700 text-center max-w-[320px]">
          {error === "busy"
            ? "Lots of people are joining right now. Please wait a minute and try again."
            : "Something went wrong. Please try again."}
        </p>
      ) : null}
      <JoinForm slug={slug} askName={program.ask_name} platform={platform} />
      <p className="mt-6 text-[12px] text-stone-400 text-center max-w-[300px]">
        We only keep the first name you enter and your stamp count, for this shop&apos;s rewards.
      </p>
    </main>
  );
}
