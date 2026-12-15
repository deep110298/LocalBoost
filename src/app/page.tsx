import Link from "next/link";
import { ArrowRight, Plus, Search } from "lucide-react";
import { Logo } from "@/components/logo";
import { WalletCard } from "@/components/wallet-card";
import { RubberStamp, SignupReceipt, StamperPhone } from "@/components/landing/art";

const steps: [string, string][] = [
  ["01 / Scan", "The QR stand by your register opens your card. One field: their first name."],
  ["02 / Add", "Apple Wallet slides up. One tap and it sits next to their credit cards."],
  ["03 / Stamp", "Your cashier scans it with any phone. The stamp lands on their screen."],
];

const ledger: [string, string, string][] = [
  ["Where it lives", "A wallet that gets cleaned out", "Apple Wallet, next to their credit cards"],
  ["Lost card", "Start over at zero", "Re-add it in one tap, stamps kept"],
  ["Fake stamps", "Anyone with a pen", "Only your staff can stamp"],
  ["Telling regulars about a deal", "A sign they might read", "A note on their lock screen"],
  ["Knowing if it works", "You guess", "Members, visits and who came back"],
  ["Google reviews", "Nothing", "Your review link on every card"],
];

const faqGroups: { label: string; items: [string, string][] }[] = [
  {
    label: "Getting set up",
    items: [
      [
        "How long does setup take?",
        "One visit, about 15 minutes. We design the card with you, put the QR stand by your register and show your staff the stamper. Your first customer can join the same day.",
      ],
      [
        "Do I need new hardware or a new POS?",
        "No. You need the QR stand we bring and any phone or tablet with a camera for stamping. Nothing plugs into your register or your POS.",
      ],
      [
        "How do my staff add a stamp?",
        "They open the stamper on the shop phone, point it at the QR on the customer's card and tap Add stamp. If a customer's battery is dead, staff can find them by first name instead.",
      ],
      [
        "Can I see it before I sign up?",
        "Yes. The free demo finds your shop, builds your card with your name and colors, and lets you add it to your own Apple Wallet. No payment details needed.",
      ],
      [
        "Can I change the reward or the design later?",
        "Anytime, from your dashboard. Every card already sitting in a customer's Wallet updates by itself.",
      ],
    ],
  },
  {
    label: "Your customers",
    items: [
      [
        "Do customers have to download an app?",
        "No. The card goes into Apple Wallet, which is already on every iPhone. Android customers get a web version of the card they can save to their home screen.",
      ],
      [
        "What do they have to fill in?",
        "Just a first name, so your staff can find them. You can switch that off too, and then joining takes a single tap.",
      ],
      [
        "What if they delete the card or get a new phone?",
        "Their stamps are saved on our side, not on the phone. The back of every card has a link to add it again, with the stamps still on it.",
      ],
      [
        "Can people stamp their own cards?",
        "No. The QR at your register only signs people up. Stamps can only be added by your staff, signed in to your account. A full card has to be redeemed before it collects any more.",
      ],
    ],
  },
  {
    label: "Bringing them back",
    items: [
      [
        "Can I send customers offers?",
        "Yes. Write a “latest offer” on your card and every member with Apple Wallet sees it on their lock screen. There are no texting fees. Keep it to a couple of times a month so people keep the card.",
      ],
      [
        "Will this help with Google reviews?",
        "Your Google review link sits on the back of every card your regulars carry, so it's one tap away when they're happy.",
      ],
      [
        "How much more business will I get?",
        "It depends on your shop. The free demo gives you an estimate from your own customers a day and average ticket, with every assumption written out. After you start, your dashboard shows the real numbers: members, stamps, rewards and who came back.",
      ],
    ],
  },
  {
    label: "Price and your data",
    items: [
      [
        "What does it cost?",
        "$20 a month for one location, $35 a month for several. The first 30 days are free with no credit card.",
      ],
      ["Is there a contract?", "No contract. If it isn't bringing people back, stop anytime."],
      [
        "What do you store about my customers?",
        "Only what the card needs: the first name they typed and their stamp count. Your member list belongs to your shop.",
      ],
      [
        "Is it right for my kind of shop?",
        "It works best where people come back often: cafes, bubble tea, bakeries, dessert shops, barbers, salons, car washes. If your regulars visit once a month or more, it fits.",
      ],
    ],
  },
];

function Label({ children }: { children: React.ReactNode }) {
  return <div className="font-mono text-[13px] tracking-[0.08em] uppercase text-[var(--color-stamp)] mb-4">{children}</div>;
}

const h2 = "font-display font-extrabold tracking-[-0.04em] leading-[0.95] text-[44px] md:text-[68px]";

function Bullet({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <li className="flex gap-2.5 items-baseline">
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 translate-y-[-3px] ${light ? "bg-white" : "bg-[var(--color-stamp)]"}`} />
      {children}
    </li>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[var(--color-ink)]">
      {/* Nav */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-black/[0.08]">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link href="/" aria-label="LocalBoost home">
            <Logo size={30} />
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-[15px] text-[var(--color-muted)]">
            <a href="#how" className="hover:text-[var(--color-ink)]">How it works</a>
            <a href="#questions" className="hover:text-[var(--color-ink)]">Owner questions</a>
            <a href="#pricing" className="hover:text-[var(--color-ink)]">Pricing</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hidden sm:inline text-[15px] text-[var(--color-muted)] hover:text-[var(--color-ink)]">
              Sign in
            </Link>
            <Link href="/demo" className="h-10 px-4 rounded-full border-[1.5px] border-[var(--color-ink)] text-[14px] font-medium inline-flex items-center">
              Free demo
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-5 pt-14 md:pt-20 pb-24 text-center">
        <h1 className="font-display font-extrabold tracking-[-0.045em] leading-[0.9] text-[64px] sm:text-[96px] md:text-[128px]">
          Regulars,
          <br />
          on <span className="text-[var(--color-stamp)]">repeat.</span>
        </h1>
        <p className="mt-7 text-[18px] md:text-[21px] leading-relaxed text-[var(--color-muted)] max-w-[620px] mx-auto">
          A stamp card that lives in your customers&apos; Apple Wallet. One scan at the register to join. One scan from
          your cashier to stamp. No app, no signup form.
        </p>
        <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/demo"
            className="h-14 px-8 rounded-full bg-[var(--color-stamp)] text-white text-[17px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-[var(--color-stamp-dark)] transition-colors"
          >
            Build my free demo card <ArrowRight size={18} />
          </Link>
          <a href="#how" className="h-14 px-8 rounded-full border border-black/15 text-[17px] inline-flex items-center justify-center hover:bg-black/[0.03]">
            How it works
          </a>
        </div>
        <p className="mt-4 text-[14px] text-[var(--color-muted)]">$20 a month · 30 days free · no contract</p>

        <div className="relative max-w-[480px] mx-auto mt-20 text-left">
          <WalletCard
            name="Chai & Co"
            reward="Free masala chai"
            stampsRequired={8}
            stamps={6}
            bg="#22402f"
            fg="#fbf6ea"
            accent="#f1c26b"
            member="Priya"
            offer="Free cookie with any chai this Friday"
            className="shadow-[0_50px_90px_-40px_rgba(0,0,0,0.55)]"
          />
          <RubberStamp className="absolute -right-2 sm:-right-14 -top-14 bg-white">Added in 10 sec</RubberStamp>
          <div className="absolute -left-2 sm:-left-20 -bottom-16 rounded-2xl bg-white shadow-[0_12px_30px_-12px_rgba(0,0,0,0.35)] border border-black/5 px-4 py-3 flex gap-3 items-center">
            <span className="w-8 h-8 rounded-[9px]" style={{ background: "#22402f" }} />
            <span className="text-[13px] leading-snug">
              <b>Chai &amp; Co</b>
              <br />
              Stamp added: 6/8
            </span>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section id="how" className="border-y border-black/[0.08]">
        <div className="max-w-6xl mx-auto px-5 py-16 grid md:grid-cols-3 gap-10">
          {steps.map(([t, d]) => (
            <div key={t}>
              <div className="font-mono text-[13px] tracking-[0.06em] uppercase text-[var(--color-stamp)]">{t}</div>
              <p className="mt-3 text-[19px] leading-snug">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Receipt */}
      <section className="bg-[var(--color-paper-deep)]">
        <div className="max-w-6xl mx-auto px-5 py-24 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <Label>At the counter</Label>
            <h2 className={h2}>Ten seconds while they wait for their order.</h2>
            <p className="mt-7 text-[18px] leading-relaxed text-[var(--color-muted)] max-w-[480px]">
              Joining happens in the time it takes to steam milk. Every visit after that is one scan from your cashier, and
              the stamp shows up on their phone a second later.
            </p>
          </div>
          <SignupReceipt />
        </div>
      </section>

      {/* Ledger */}
      <section className="max-w-6xl mx-auto px-5 py-24">
        <Label>Why switch</Label>
        <h2 className={`${h2} max-w-[760px]`}>Everything the paper card was supposed to do.</h2>
        <div className="mt-12 border-t-2 border-[var(--color-ink)]">
          <div className="hidden md:grid grid-cols-[1fr_1fr_1.2fr] py-3 font-mono text-[12px] tracking-[0.08em] uppercase text-[var(--color-muted)] border-b border-black/10">
            <span />
            <span>Paper card</span>
            <span className="text-[var(--color-ink)]">LocalBoost</span>
          </div>
          {ledger.map(([what, paper, lb]) => (
            <div key={what} className="grid md:grid-cols-[1fr_1fr_1.2fr] gap-1 md:gap-0 py-5 border-b border-black/10 items-baseline">
              <span className="text-[15px] text-[var(--color-muted)]">{what}</span>
              <span className="text-[16px] text-[var(--color-muted)] line-through decoration-black/30">{paper}</span>
              <span className="text-[18px] md:text-[20px] font-semibold tracking-[-0.01em]">{lb}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Demo band */}
      <section className="bg-[var(--color-paper-deep)] border-y border-black/[0.06]">
        <div className="max-w-6xl mx-auto px-5 py-24 grid lg:grid-cols-2 gap-14 items-center">
          <div>
            <Label>Free demo · about a minute</Label>
            <h2 className={h2}>
              Your shop.
              <br />
              Your card.
              <br />
              Your numbers.
            </h2>
            <p className="mt-7 text-[18px] leading-relaxed text-[var(--color-muted)] max-w-[480px]">
              Find your shop, see your card in your colors, add it to your own Wallet, and get an estimate of what it could
              bring back each month, with the math shown.
            </p>
          </div>
          <Link href="/demo" className="block rounded-[24px] bg-[var(--color-ink)] text-white p-7 md:p-8 group">
            <div className="text-[13px] text-white/60">Search your shop</div>
            <div className="mt-2 h-14 rounded-2xl bg-white/[0.08] flex items-center gap-3 px-4 text-[17px]">
              <Search size={18} className="text-white/60" /> Chai &amp; Co, Edison
            </div>
            <div className="mt-2 rounded-2xl bg-white/[0.08] px-4 py-3.5 text-[15px] leading-snug">
              <b>Chai &amp; Co</b>
              <br />
              <span className="text-white/60">Oak Tree Rd · Cafe</span>
            </div>
            <div className="mt-5 h-14 rounded-full bg-[var(--color-stamp)] flex items-center justify-center gap-2 text-[17px] font-semibold group-hover:bg-[var(--color-stamp-dark)] transition-colors">
              Build my free demo card <ArrowRight size={18} />
            </div>
          </Link>
        </div>
      </section>

      {/* Owner side */}
      <section className="max-w-6xl mx-auto px-5 py-24 grid lg:grid-cols-2 gap-16 items-center">
        <div className="flex justify-center order-2 lg:order-1">
          <StamperPhone className="rotate-[-2deg]" />
        </div>
        <div className="order-1 lg:order-2">
          <Label>Your side of the counter</Label>
          <h2 className={h2}>Nothing new to learn at the register.</h2>
          <ul className="mt-10 space-y-7 text-[17px] leading-relaxed text-[var(--color-muted)] max-w-[480px]">
            <li>
              <b className="block text-[var(--color-ink)] text-[19px]">The stamper runs on any phone.</b>
              Point, tap Add stamp, done. No scanner to buy, nothing to install on your POS.
            </li>
            <li>
              <b className="block text-[var(--color-ink)] text-[19px]">Slow Tuesday? Send an offer.</b>
              Change one line on your card and every member sees it on their lock screen.
            </li>
            <li>
              <b className="block text-[var(--color-ink)] text-[19px]">See who&apos;s coming back.</b>
              Members, stamps, rewards and your repeat rate on one screen, in plain numbers.
            </li>
          </ul>
        </div>
      </section>

      {/* Questions */}
      <section id="questions" className="border-t border-black/[0.08]">
        <div className="max-w-6xl mx-auto px-5 py-24 grid lg:grid-cols-[0.8fr_1.2fr] gap-12">
          <div className="lg:sticky lg:top-24 self-start">
            <Label>Owner questions</Label>
            <h2 className={h2}>What owners ask us first.</h2>
            <p className="mt-6 text-[17px] text-[var(--color-muted)] leading-relaxed max-w-[360px]">
              Straight answers, before you spend a minute on a call. If yours isn&apos;t here, ask us when we stop by.
            </p>
          </div>
          <div className="space-y-12">
            {faqGroups.map((g) => (
              <div key={g.label}>
                <div className="font-mono text-[12px] tracking-[0.08em] uppercase text-[var(--color-muted)] pb-3 border-b-2 border-[var(--color-ink)]">
                  {g.label}
                </div>
                {g.items.map(([q, a]) => (
                  <details key={q} className="group border-b border-black/10">
                    <summary className="list-none cursor-pointer py-5 flex items-start justify-between gap-6 text-[18px] md:text-[19px] font-medium">
                      {q}
                      <Plus size={20} className="mt-1 shrink-0 transition-transform group-open:rotate-45 text-[var(--color-stamp)]" />
                    </summary>
                    <p className="pb-6 -mt-1 text-[16px] leading-relaxed text-[var(--color-muted)] max-w-[620px]">{a}</p>
                  </details>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-[var(--color-paper-deep)] border-t border-black/[0.06]">
        <div className="max-w-6xl mx-auto px-5 py-24">
          <Label>Pricing</Label>
          <h2 className={`${h2} max-w-[700px]`}>Two plans. Both free for 30 days.</h2>
          <div className="mt-12 grid md:grid-cols-2 gap-4">
            <div className="rounded-[24px] bg-white border-[1.5px] border-black/10 p-8 md:p-10 flex flex-col">
              <div className="text-[15px] text-[var(--color-muted)]">One shop</div>
              <div className="font-display font-extrabold tracking-[-0.04em] text-[96px] leading-none mt-2">$20</div>
              <div className="text-[15px] text-[var(--color-muted)]">a month</div>
              <ul className="mt-8 space-y-2.5 text-[16px] flex-1">
                <Bullet>Apple Wallet card</Bullet>
                <Bullet>Unlimited members and stamps</Bullet>
                <Bullet>Stamper on any phone</Bullet>
                <Bullet>Lock-screen offers</Bullet>
                <Bullet>Printed QR stand, set up in person</Bullet>
              </ul>
              <Link href="/demo" className="mt-9 h-14 rounded-full bg-[var(--color-ink)] text-white text-[17px] font-semibold flex items-center justify-center gap-2">
                Start with a free demo <ArrowRight size={18} />
              </Link>
            </div>
            <div className="rounded-[24px] bg-[var(--color-stamp)] text-white p-8 md:p-10 flex flex-col">
              <div className="text-[15px] text-white/85">Several locations</div>
              <div className="font-display font-extrabold tracking-[-0.04em] text-[96px] leading-none mt-2">$35</div>
              <div className="text-[15px] text-white/85">a month</div>
              <ul className="mt-8 space-y-2.5 text-[16px] flex-1">
                <Bullet light>Everything in one shop</Bullet>
                <Bullet light>Every location on one plan</Bullet>
                <Bullet light>A stamper at each register</Bullet>
                <Bullet light>Members and results across locations</Bullet>
              </ul>
              <Link href="/demo" className="mt-9 h-14 rounded-full bg-white text-[var(--color-ink)] text-[17px] font-semibold flex items-center justify-center gap-2">
                Start with a free demo <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="max-w-6xl mx-auto px-5 py-24 flex flex-col md:flex-row md:items-end justify-between gap-8">
        <h2 className="font-display font-extrabold tracking-[-0.045em] leading-[0.92] text-[52px] md:text-[88px] max-w-[760px]">
          See your card <span className="text-[var(--color-stamp)]">before</span> you pay a cent.
        </h2>
        <Link href="/demo" className="h-14 px-8 rounded-full bg-[var(--color-stamp)] text-white text-[17px] font-semibold inline-flex items-center justify-center gap-2 shrink-0">
          Build my free demo card <ArrowRight size={18} />
        </Link>
      </section>

      <footer className="border-t border-black/[0.08]">
        <div className="max-w-6xl mx-auto px-5 py-10 flex flex-col sm:flex-row gap-4 justify-between text-[14px] text-[var(--color-muted)]">
          <Logo size={24} />
          <span>Loyalty cards for local shops · Set up in person in central New Jersey</span>
          <Link href="/login" className="hover:text-[var(--color-ink)]">Owner sign in</Link>
          <a href="mailto:hello@localboost.site" className="hover:text-[var(--color-ink)]">hello@localboost.site</a>
        </div>
      </footer>
    </div>
  );
}
