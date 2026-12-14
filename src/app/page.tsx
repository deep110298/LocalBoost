import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { LandingNav } from "@/components/landing-nav";
import { WalletCard } from "@/components/wallet-card";
import {
  ArrowRight,
  Check,
  QrCode,
  ScanLine,
  Bell,
  Smartphone,
  BarChart3,
  Star,
  Printer,
  Gift,
} from "lucide-react";

const marqueeItems = [
  "No app to download",
  "No signup forms",
  "Apple Wallet in seconds",
  "Lock-screen offers",
  "Staff stamper on any phone",
  "Printed QR stand included",
  "See who comes back",
];

const steps = [
  {
    n: "01",
    icon: QrCode,
    title: "Customer scans the stand",
    desc: "A QR stand sits by your register. Customers point their camera at it while they wait.",
  },
  {
    n: "02",
    icon: Smartphone,
    title: "Card lands in their Wallet",
    desc: "They type a first name and tap Add to Apple Wallet. About ten seconds, start to finish.",
  },
  {
    n: "03",
    icon: ScanLine,
    title: "Stamp at every visit",
    desc: "Your cashier scans the card with the shop's phone. The stamp shows up on their card instantly.",
  },
];

const features = [
  { icon: Smartphone, title: "Lives in Apple Wallet", desc: "Right next to their credit cards. No app, no account, no password to forget." },
  { icon: Bell, title: "Lock-screen offers", desc: "Change your offer and every member sees it on their lock screen. No texting fees." },
  { icon: ScanLine, title: "Stamper on any phone", desc: "Open the stamper page, scan, tap Add stamp. No new hardware, no POS changes." },
  { icon: Star, title: "More Google reviews", desc: "Your review link sits on the back of every card your regulars carry." },
  { icon: BarChart3, title: "See who comes back", desc: "Members, visits, rewards and your repeat rate, on one simple screen." },
  { icon: Printer, title: "We set it up for you", desc: "We design your card, print your stand and show your team how it works." },
];

const plans = [
  {
    name: "Local",
    price: 39,
    tagline: "For one shop",
    features: [
      "Apple Wallet loyalty card",
      "Unlimited members and stamps",
      "Staff stamper on any phone",
      "Lock-screen offers",
      "Printed QR stand",
      "Monthly results",
    ],
    highlight: true,
  },
  {
    name: "Local Plus",
    price: 69,
    tagline: "Up to 3 locations",
    features: ["Everything in Local", "Up to 3 locations", "Unlimited offers", "Priority setup help"],
  },
];

const faqs = [
  {
    q: "Do my customers need to download anything?",
    a: "No. The card goes straight into Apple Wallet, which every iPhone already has. Android customers get a web card they can save to their home screen.",
  },
  {
    q: "Can people stamp their own cards?",
    a: "No. The QR at the register only signs people up. Stamps are added by your staff, who scan the customer's card.",
  },
  {
    q: "What do I need at the counter?",
    a: "The QR stand we give you, and any phone with a camera for the stamper.",
  },
  {
    q: "What does it cost to start?",
    a: "Nothing. Try it free for 30 days, no credit card. Founding shops lock in $29 a month for life.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip" style={{ background: "var(--color-cream)", color: "var(--color-espresso)" }}>
      <LandingNav />

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-5 pt-12 md:pt-20 pb-12 grid md:grid-cols-[1.15fr_1fr] gap-12 items-center">
        <div className="text-center md:text-left">
          <Reveal delay={60}>
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-stone-200 px-3.5 py-1.5 text-[13px] font-medium text-stone-600 mb-6">
              <Gift size={15} style={{ color: "var(--color-chili)" }} /> Loyalty cards for local shops
            </div>
          </Reveal>
          <Reveal delay={100}>
            <h1 className="font-display font-semibold tracking-[-0.02em] leading-[1.03] text-[42px] md:text-[72px] mb-6">
              Turn first visits into{" "}
              <em className="font-display italic font-medium" style={{ color: "var(--color-chili)" }}>
                regulars.
              </em>
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="text-[17px] md:text-[20px] text-stone-500 max-w-xl mx-auto md:mx-0 leading-relaxed mb-8">
              A QR stand at your register puts your stamp card in customers&apos; Apple Wallet in seconds. No app,
              no signup, no paper cards to lose.
            </p>
          </Reveal>
          <Reveal delay={220}>
            <div className="flex flex-col sm:flex-row items-center gap-3 justify-center md:justify-start">
              <Link href="/login" className="btn-primary !min-h-[56px] !px-9 !text-[17px] w-full sm:w-auto shadow-xl shadow-red-900/20">
                Start free for 30 days <ArrowRight size={18} className="ml-1.5" />
              </Link>
              <a href="#how" className="btn-secondary !min-h-[56px] !px-8 w-full sm:w-auto">
                See how it works
              </a>
            </div>
            <p className="text-[14px] text-stone-400 mt-4">No credit card. Set up in one visit.</p>
          </Reveal>
        </div>

        <Reveal delay={200}>
          <div className="relative mx-auto w-[300px] rounded-[44px] bg-stone-900 p-3 shadow-2xl animate-floaty">
            <div className="rounded-[34px] bg-[#f2f2f7] px-3 pt-10 pb-8 min-h-[520px]">
              <div className="text-center text-[13px] font-semibold text-stone-500 mb-4">Wallet</div>
              <WalletCard
                name="Chai & Co"
                reward="Free masala chai"
                stampsRequired={8}
                stamps={5}
                bg="#1c1917"
                fg="#ffffff"
                accent="#f5c542"
                member="Priya"
                offer="Free cookie with any chai this Friday"
              />
              <div className="mt-5 mx-2 rounded-2xl bg-white/90 p-3 shadow flex gap-3 items-start">
                <span className="w-8 h-8 rounded-lg bg-stone-900 shrink-0" />
                <span className="text-[12px] leading-snug text-stone-700">
                  <b>Chai & Co</b>
                  <br />
                  Stamp added: 5/8
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Marquee */}
      <div className="border-y border-stone-900/10 bg-white/60 overflow-hidden py-4">
        <div className="flex gap-10 whitespace-nowrap animate-marquee w-max">
          {[...marqueeItems, ...marqueeItems].map((m, i) => (
            <span key={i} className="text-[15px] font-medium text-stone-500 flex items-center gap-10">
              {m} <span style={{ color: "var(--color-chili)" }}>●</span>
            </span>
          ))}
        </div>
      </div>

      {/* How it works */}
      <section id="how" className="max-w-6xl mx-auto px-5 py-20">
        <Reveal>
          <h2 className="font-display text-[34px] md:text-[48px] font-semibold tracking-tight text-center mb-12">
            Ten seconds to join. One scan per visit.
          </h2>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-5">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 80}>
              <div className="card p-7 h-full">
                <div className="flex items-center justify-between mb-5">
                  <span className="w-12 h-12 rounded-2xl flex items-center justify-center text-white" style={{ background: "var(--color-chili)" }}>
                    <s.icon size={24} />
                  </span>
                  <span className="font-display text-[28px] text-stone-300">{s.n}</span>
                </div>
                <h3 className="text-[20px] font-semibold mb-2">{s.title}</h3>
                <p className="text-[16px] text-stone-500 leading-relaxed">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-white border-y border-stone-900/10">
        <div className="max-w-6xl mx-auto px-5 py-20">
          <Reveal>
            <h2 className="font-display text-[34px] md:text-[48px] font-semibold tracking-tight text-center mb-3">
              Everything a paper punch card isn&apos;t.
            </h2>
            <p className="text-center text-[17px] text-stone-500 mb-12">Built for cafes, bakeries, dessert shops, salons and barbers.</p>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 70}>
                <div className="rounded-2xl border border-stone-200 p-6 h-full">
                  <f.icon size={26} style={{ color: "var(--color-chili)" }} className="mb-4" />
                  <h3 className="text-[18px] font-semibold mb-1.5">{f.title}</h3>
                  <p className="text-[15px] text-stone-500 leading-relaxed">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-4xl mx-auto px-5 py-20">
        <Reveal>
          <h2 className="font-display text-[34px] md:text-[48px] font-semibold tracking-tight text-center mb-3">Simple pricing</h2>
          <p className="text-center text-[17px] text-stone-500 mb-12">
            30 days free. Founding shops lock in <b className="text-stone-800">$29/month for life</b>.
          </p>
        </Reveal>
        <div className="grid md:grid-cols-2 gap-5">
          {plans.map((p) => (
            <div
              key={p.name}
              className={`rounded-3xl p-8 ${p.highlight ? "text-white shadow-2xl shadow-red-900/20" : "card"}`}
              style={p.highlight ? { background: "var(--color-espresso)" } : undefined}
            >
              <div className="text-[15px] font-semibold opacity-70">{p.tagline}</div>
              <div className="text-[24px] font-bold mt-1">{p.name}</div>
              <div className="mt-4 mb-6">
                <span className="text-[48px] font-bold tracking-tight">${p.price}</span>
                <span className="opacity-60">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-3 text-[15px]">
                    <Check size={18} style={{ color: p.highlight ? "#f5c542" : "var(--color-chili)" }} className="shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/login" className={`${p.highlight ? "btn-primary" : "btn-secondary"} w-full`}>
                Start free
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-5 pb-20">
        <h2 className="font-display text-[32px] font-semibold tracking-tight text-center mb-8">Questions</h2>
        <div className="card divide-y divide-stone-100">
          {faqs.map((f) => (
            <details key={f.q} className="p-5 group">
              <summary className="text-[17px] font-medium cursor-pointer list-none flex justify-between gap-4">
                {f.q}
                <span className="text-stone-400 group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="text-[15px] text-stone-500 mt-3 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t border-stone-900/10 py-10 text-center text-[14px] text-stone-400">
        © {new Date().getFullYear()} LocalBoost · Loyalty cards for local shops in New Jersey
      </footer>
    </div>
  );
}
