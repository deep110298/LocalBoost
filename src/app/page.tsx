import Link from "next/link";
import { ArrowDown, ArrowRight, Plus } from "lucide-react";
import { Logo } from "@/components/logo";
import { PaperPunchCard, RubberStamp, SignupReceipt, StamperPhone, WalletPhone } from "@/components/landing/art";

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
        "How will I know it's working?",
        "Your dashboard shows how many people joined, stamps given, rewards redeemed and the share of members who came back for a second visit.",
      ],
    ],
  },
  {
    label: "Price and your data",
    items: [
      [
        "What does it cost?",
        "$39 a month for one location, $69 for up to three. The first 30 days are free with no credit card. Our first ten shops pay $29 a month for as long as they stay.",
      ],
      [
        "Is there a contract?",
        "No contract. If it isn't bringing people back, stop anytime.",
      ],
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

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <div className="font-mono text-[12px] tracking-[0.18em] uppercase text-[var(--color-stamp)] mb-4">{children}</div>;
}

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--color-paper)] text-[var(--color-ink)]">
      {/* Nav */}
      <header className="sticky top-0 z-40 bg-[var(--color-paper)]/90 backdrop-blur border-b border-black/10">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link href="/" aria-label="LocalBoost home">
            <Logo size={30} />
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-[15px] text-[var(--color-muted)]">
            <a href="#counter" className="hover:text-[var(--color-ink)]">How it works</a>
            <a href="#questions" className="hover:text-[var(--color-ink)]">Owner questions</a>
            <a href="#pricing" className="hover:text-[var(--color-ink)]">Pricing</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hidden sm:inline text-[15px] text-[var(--color-muted)] hover:text-[var(--color-ink)]">
              Sign in
            </Link>
            <Link href="/login" className="h-10 px-4 rounded-full bg-[var(--color-ink)] text-[var(--color-paper)] text-[14px] font-medium inline-flex items-center gap-1.5">
              Start free <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-5 pt-14 md:pt-24 pb-20 grid lg:grid-cols-[1.1fr_1fr] gap-14 items-center">
        <div>
          <SectionLabel>For cafes, bakeries, salons &amp; barbers</SectionLabel>
          <h1 className="font-display text-[54px] leading-[0.98] md:text-[80px] xl:text-[88px] tracking-[-0.02em]">
            The punch card,
            <br />
            <em className="text-[var(--color-stamp)]">without the paper.</em>
          </h1>
          <p className="mt-7 text-[18px] md:text-[20px] leading-relaxed text-[var(--color-muted)] max-w-[520px]">
            Customers scan a QR by your register and your stamp card lands in their Apple Wallet. About ten seconds.
            No app, no signup form. Your cashier stamps it with any phone.
          </p>
          <div className="mt-9 flex flex-col sm:flex-row gap-3">
            <Link href="/login" className="h-14 px-7 rounded-full bg-[var(--color-stamp)] text-white text-[17px] font-medium inline-flex items-center justify-center gap-2 hover:bg-[var(--color-stamp-dark)] transition-colors">
              Start a free 30-day trial <ArrowRight size={18} />
            </Link>
            <a href="#counter" className="h-14 px-7 rounded-full border border-black/20 text-[17px] inline-flex items-center justify-center gap-2 hover:bg-black/[0.04]">
              See it at the counter <ArrowDown size={18} />
            </a>
          </div>
          <p className="mt-5 text-[14px] text-[var(--color-muted)]">
            $39 a month after that. No contract, no credit card to start.
          </p>
        </div>

        <div className="relative h-[600px] max-w-[500px] w-full mx-auto">
          <span className="absolute left-0 top-10 font-display italic text-[22px] leading-tight text-[var(--color-muted)] -rotate-[4deg] max-w-[190px] hidden sm:block">
            The old one. Usually lost by visit three.
            <svg width="40" height="70" viewBox="0 0 40 70" className="mt-2 ml-6" aria-hidden="true">
              <path d="M8 2 C 30 20, 28 45, 14 64" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M6 54 L14 65 L22 56" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </span>
          <PaperPunchCard className="absolute -left-4 sm:left-0 top-[330px] sm:top-[250px] -rotate-[8deg]" />
          <WalletPhone className="absolute right-0 top-0 rotate-[3deg]" />
        </div>
      </section>

      {/* At the counter */}
      <section id="counter" className="border-y border-black/10 bg-[var(--color-paper-deep)]">
        <div className="max-w-6xl mx-auto px-5 py-24 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <SectionLabel>At the counter</SectionLabel>
            <h2 className="font-display text-[44px] md:text-[64px] leading-[1] tracking-[-0.01em]">
              Ten seconds while they wait for their order.
            </h2>
            <div className="mt-8 space-y-6 text-[17px] leading-relaxed max-w-[480px]">
              <p>
                <b>They scan.</b> A small stand by your register says “Scan for your rewards card.” Their camera opens a
                page with your logo and one field.
              </p>
              <p>
                <b>They tap Add.</b> Apple Wallet slides up with your card. One more tap and it&rsquo;s saved next to their
                credit cards, where they&rsquo;ll see it every time they pay.
              </p>
              <p>
                <b>You stamp.</b> Next visit, your cashier scans the card with the shop phone. The stamp shows up on their
                card a second later, with a little notice on their screen.
              </p>
            </div>
          </div>
          <SignupReceipt />
        </div>
      </section>

      {/* Ledger */}
      <section className="max-w-6xl mx-auto px-5 py-24">
        <SectionLabel>Why switch</SectionLabel>
        <h2 className="font-display text-[44px] md:text-[64px] leading-[1] tracking-[-0.01em] max-w-[760px]">
          Everything the paper card was supposed to do.
        </h2>
        <div className="mt-12 border-t border-black/80">
          <div className="hidden md:grid grid-cols-[1fr_1fr_1.2fr] py-3 font-mono text-[12px] tracking-[0.14em] uppercase text-[var(--color-muted)] border-b border-black/15">
            <span />
            <span>Paper card</span>
            <span className="text-[var(--color-ink)]">LocalBoost</span>
          </div>
          {ledger.map(([what, paper, lb]) => (
            <div key={what} className="grid md:grid-cols-[1fr_1fr_1.2fr] gap-1 md:gap-0 py-5 border-b border-black/15 items-baseline">
              <span className="text-[15px] font-medium">{what}</span>
              <span className="text-[16px] text-[var(--color-muted)] line-through decoration-black/30">{paper}</span>
              <span className="text-[18px] md:text-[20px] font-display">{lb}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Owner side */}
      <section className="bg-[var(--color-ink)] text-[var(--color-paper)]">
        <div className="max-w-6xl mx-auto px-5 py-24 grid lg:grid-cols-[1fr_1fr] gap-16 items-center">
          <div className="order-2 lg:order-1 flex justify-center">
            <StamperPhone className="rotate-[-2deg]" />
          </div>
          <div className="order-1 lg:order-2">
            <div className="font-mono text-[12px] tracking-[0.18em] uppercase text-[#f1a08f] mb-4">Your side of the counter</div>
            <h2 className="font-display text-[44px] md:text-[64px] leading-[1] tracking-[-0.01em]">
              Nothing new to learn at the register.
            </h2>
            <ul className="mt-10 space-y-6 text-[17px] leading-relaxed text-[var(--color-paper)]/80 max-w-[480px]">
              <li className="border-l-2 border-[var(--color-stamp)] pl-5">
                <b className="text-[var(--color-paper)]">The stamper runs on any phone.</b> Point, tap Add stamp, done. No
                scanner to buy, nothing to install on your POS.
              </li>
              <li className="border-l-2 border-[var(--color-stamp)] pl-5">
                <b className="text-[var(--color-paper)]">Slow Tuesday? Send an offer.</b> Change one line on your card and
                every member sees it on their lock screen.
              </li>
              <li className="border-l-2 border-[var(--color-stamp)] pl-5">
                <b className="text-[var(--color-paper)]">See who&rsquo;s coming back.</b> Members, stamps, rewards and your
                repeat rate on one screen, in plain numbers.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Questions */}
      <section id="questions" className="max-w-6xl mx-auto px-5 py-24 grid lg:grid-cols-[0.8fr_1.2fr] gap-12">
        <div className="lg:sticky lg:top-24 self-start">
          <SectionLabel>Owner questions</SectionLabel>
          <h2 className="font-display text-[44px] md:text-[60px] leading-[1] tracking-[-0.01em]">What owners ask us first.</h2>
          <p className="mt-6 text-[17px] text-[var(--color-muted)] leading-relaxed max-w-[360px]">
            Straight answers, before you spend a minute on a call. If yours isn&apos;t here, ask us when we stop by.
          </p>
        </div>
        <div className="space-y-12">
          {faqGroups.map((g) => (
            <div key={g.label}>
              <div className="font-mono text-[12px] tracking-[0.16em] uppercase text-[var(--color-muted)] pb-3 border-b border-black/80">
                {g.label}
              </div>
              {g.items.map(([q, a]) => (
                <details key={q} className="group border-b border-black/15">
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
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-t border-black/10 bg-[var(--color-paper-deep)]">
        <div className="max-w-6xl mx-auto px-5 py-24 grid lg:grid-cols-2 gap-14 items-center">
          <div>
            <SectionLabel>Pricing</SectionLabel>
            <h2 className="font-display text-[44px] md:text-[64px] leading-[1] tracking-[-0.01em]">
              One price. Everything included.
            </h2>
            <p className="mt-6 text-[17px] text-[var(--color-muted)] leading-relaxed max-w-[460px]">
              Try it free for 30 days. If your regulars aren&apos;t coming back more, take the stand off the counter and
              you owe nothing.
            </p>
          </div>
          <div className="relative">
            <div className="rounded-[20px] bg-[var(--color-receipt)] border border-black/15 p-8 md:p-10">
              <div className="flex items-end gap-2">
                <span className="font-display text-[96px] leading-[0.8]">$39</span>
                <span className="text-[16px] text-[var(--color-muted)] pb-2">a month, one location</span>
              </div>
              <ul className="mt-8 grid sm:grid-cols-2 gap-x-6 gap-y-3 text-[16px]">
                {[
                  "Apple Wallet card",
                  "Unlimited members",
                  "Stamper on any phone",
                  "Lock-screen offers",
                  "Printed QR stand",
                  "Set up in person",
                ].map((f) => (
                  <li key={f} className="flex gap-2.5 items-baseline">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-stamp)] shrink-0 translate-y-[-2px]" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/login" className="mt-9 h-14 rounded-full bg-[var(--color-ink)] text-[var(--color-paper)] text-[17px] font-medium flex items-center justify-center gap-2">
                Start your free month <ArrowRight size={18} />
              </Link>
              <p className="mt-4 text-[14px] text-[var(--color-muted)] text-center">
                Up to three locations: $69 a month.
              </p>
            </div>
            <RubberStamp className="absolute -top-12 -right-3 md:-right-8 bg-[var(--color-paper-deep)]/60">
              Founding shop · $29 for life
            </RubberStamp>
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="bg-[var(--color-stamp)] text-white">
        <div className="max-w-6xl mx-auto px-5 py-20 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <h2 className="font-display text-[44px] md:text-[72px] leading-[0.98] max-w-[720px]">
            Put your card in their pocket this week.
          </h2>
          <Link href="/login" className="h-14 px-7 rounded-full bg-white text-[var(--color-ink)] text-[17px] font-medium inline-flex items-center justify-center gap-2 shrink-0">
            Start free <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-5 py-10 flex flex-col sm:flex-row gap-4 justify-between text-[14px] text-[var(--color-muted)]">
        <Logo size={24} />
        <span>Loyalty cards for local shops · Set up in person in central New Jersey</span>
        <Link href="/login" className="hover:text-[var(--color-ink)]">Owner sign in</Link>
      </footer>
    </div>
  );
}
