# LocalBoost — handoff for Claude Code

Written 2026-12-14. Read this first, then `SETUP.md`.

## What LocalBoost is now

Apple Wallet loyalty cards for local shops (cafes, bakeries, salons, barbers) in central New Jersey.

- A QR stand by the register opens `/j/<shop>`. The customer types a first name and the signed `.pkpass` opens the "Add to Apple Wallet" sheet. About 10 seconds, no app, no signup.
- Staff stamp cards from `/dashboard/stamp` (camera scan or search by name). Each stamp updates the card on the customer's phone through Apple's pass web service and APNs push.
- Owners try it first with a **free demo** at `/demo`. They give name, email and phone, find their shop with Google Places, see their own card, can add it to their own Wallet, and get an estimate of members, extra visits and sales. Every demo is saved as a lead.
- Pricing: **$20/month for one location, $35/month for several locations**, with 30 days free and no contract. There is no founding offer. Billing isn't built yet.

## Where things are

| Thing | Value |
| --- | --- |
| GitHub repo | `deep110298/LocalBoost` |
| Working branch | `loyalty-wallet` (all new work is here; `main` is still the old restaurant-website product) |
| Pull request | https://github.com/deep110298/LocalBoost/pull/1 (open, not merged) |
| Vercel project | `uselocalboost` (team `deep110298s-projects`), domains `www.localboost.site`, `localboost.site` |
| Branch preview | `uselocalboost-git-loyalty-wallet-deep110298s-projects.vercel.app` (builds on every push) |
| Supabase project | `localboost`, ref `ksuyzdqqqheypdbjijfw`, region us-east-1, free plan |
| Database schema | `supabase/schema.sql` then `supabase/migrations/002_demo_leads.sql` (both already applied) |
| Design board | "LocalBoost site and demo directions" in Claude (direction B on white was chosen) |

## Stack and layout

Next.js 16.5 (App Router, Turbopack), React 19, Tailwind 4, Supabase (auth + Postgres), `passkit-generator`, `qrcode`, `jsqr`. Fonts are bundled in `src/fonts/` (Geist, Geist Mono, Bricolage Grotesque).

| Area | Files |
| --- | --- |
| Public settings (Supabase URL, anon key, site URL, pass type id) | `src/lib/config.ts`. These are built in on purpose: the Vercel connector can't write env vars, and the old `NEXT_PUBLIC_SUPABASE_*` vars on Vercel point at the previous database and are ignored. |
| Landing page | `src/app/page.tsx`, `src/components/landing/art.tsx`, `src/components/logo.tsx`, `src/components/wallet-card.tsx` |
| Free demo | `src/app/demo/page.tsx`, `src/app/demo/demo-start.tsx`, `src/app/demo/[id]/page.tsx`, `src/app/demo/[id]/demo-result.tsx` |
| Demo APIs | `src/app/api/demo/route.ts` (create), `src/app/api/demo/[id]/route.ts` (save tweaks), `src/app/api/demo/[id]/pass/route.ts` (demo .pkpass) |
| Shop search | `src/lib/places.ts`, `src/app/api/places/search`, `src/app/api/places/photo` |
| Demo card styling and AI note | `src/lib/demo-style.ts` (Claude if `ANTHROPIC_API_KEY`, else rules by shop type) |
| Estimate model | `src/lib/estimate.ts` (assumptions listed word for word on the page) |
| Customer join | `src/app/j/[slug]`, `src/app/api/join/[slug]/route.ts` |
| Web card fallback | `src/app/c/[id]` |
| Apple Wallet signing + push | `src/lib/apple-pass.ts`, `src/lib/pass-icons.ts` |
| Apple pass web service | `src/app/api/wallet/apple/v1/[...path]/route.ts`, `src/app/api/wallet/apple/pass/[id]/route.ts` |
| Owner dashboard | `src/app/dashboard/*` (Home, Stamp, Members, Card, QR stand, Settings, Leads) |
| Stamping / card saves | `src/app/api/stamp/route.ts`, `src/app/api/program/route.ts` |
| Shop loader | `src/lib/shop.ts` |

**Security model:** public routes use only the anon key. They call `SECURITY DEFINER` functions (`lb_*`) that check each card's or demo's own secret token. Owner tables use RLS by `auth.uid()`. No service-role key is needed by the app (only the optional signup-watch cron uses one).

**Database objects:** `businesses`, `loyalty_programs`, `passes`, `pass_registrations`, `stamp_events`, `events`, `demo_leads`, `lb_admins`. Functions: `lb_public_program`, `lb_join`, `lb_pass_bundle`, `lb_register_device`, `lb_unregister_device`, `lb_updated_passes`, `lb_stamp`, `lb_touch_all_passes`, `lb_create_demo`, `lb_get_demo`, `lb_update_demo`. The `demo_leads` / `lb_admins` part is in `supabase/migrations/002_demo_leads.sql`.

## Tasks, in order

### 1. Delete the test row
```sql
delete from demo_leads where shop_name = 'Connection Check Cafe';
```

### 2. Supabase sign-in URLs (dashboard only)
Authentication → URL Configuration:
- Site URL: `https://www.localboost.site`
- Redirect URLs: `https://www.localboost.site/auth/callback`, `https://localboost.site/auth/callback`, `https://*-deep110298s-projects.vercel.app/auth/callback`, `http://localhost:3000/auth/callback`

Without this, magic-link sign-in emails land on the wrong page.

### 3. Secrets in Vercel (Production + Preview, mark Sensitive)
| Name | Where it comes from |
| --- | --- |
| `GOOGLE_MAPS_API_KEY` | Google Cloud: enable **Places API (New)**, create an API key restricted to that API |
| `APPLE_TEAM_ID` | Apple Developer → Membership |
| `APPLE_PASS_CERT` | Pass Type ID `pass.site.localboost.loyalty` certificate as PEM, base64 on one line |
| `APPLE_PASS_KEY` | its private key as PEM, base64 on one line |
| `APPLE_PASS_KEY_PASSPHRASE` | the key's passphrase |
| `APPLE_WWDR_CERT` | Apple WWDR G4 intermediate as PEM, base64 |
| `ANTHROPIC_API_KEY` | optional, for the demo's AI-picked colors, reward and note |

Step-by-step certificate commands are in `SETUP.md` section 2. Redeploy after adding them. Until these are set: the demo search falls back to typing the shop name, and iPhones get the web card instead of the Wallet sheet.

### 4. Admin access to demo leads
After Deep picks the business email (planned: `hello@localboost.site`), run:
```sql
insert into lb_admins (email) values ('<sign-in email>');
```
He then sees Settings → Demo leads.

### 5. Business email on the domain
Set up `hello@localboost.site` (ImprovMX forwarding is free, or Zoho / Google Workspace for a full inbox) by adding its MX/TXT records in Vercel → Domains → localboost.site. Then put the address in the landing footer and in the demo page ("questions? email …").

### 6. Test on a real iPhone (needs tasks 2 and 3)
1. `/demo`: search a real shop, build the card, tap **Add to my Apple Wallet**.
2. Sign in at `/login`, set up the card on **Card**, print **QR stand**.
3. Scan the stand with an iPhone, type a name, add the card.
4. On another phone open **Stamp**, scan the card, tap **Add stamp**. The card should update within seconds with "Stamp added".
5. Change **Latest offer** on Card and save; members should get it on the lock screen.

If updates don't arrive, check Vercel runtime logs for `[apns]` and `[wallet log]`.

### 7. Merge
Once 1–6 pass, merge PR #1 into `main`. Production then switches from the old site to this one.

## Known gaps (not built)

- **Google Wallet:** Android gets the web card at `/c/<id>`.
- **Billing:** plans are shown; Stripe isn't wired up. `plan-section.tsx` only logs interest as an `events` row.
- **Staff logins:** staff use the owner's sign-in on the shop phone.
- **Rate limiting** on `/api/join/[slug]`; demos are capped at 5 per email per day in `lb_create_demo`.
- **Lint:** one old error in `src/app/login/page.tsx` (setState in effect), from before this work.
- **Old ops files:** the `company/` folder holds outreach notes and SOPs for the old website product; they're out of date.

## Things to keep true

- **Estimate assumptions** (`src/lib/estimate.ts`): 2 visits per customer per month, 10–25% of customers join, 0.25–0.6 extra visits per member per month, rewards cost 35% of price. They are Deep's starting guesses, not sourced. Keep them listed on the page whenever they change, and keep "estimate, not a promise".
- **Promises in the landing copy:** 15-minute in-person setup, no contract, 30 days free, $20 / $35. Change the copy if any of these change.
- **Brand:** white background, ink `#121110`, stamp red `#e0402a`, light gray `#f4f3f1`, Bricolage Grotesque for headings, Geist for text, Geist Mono for labels. Tokens are in `src/app/globals.css`.

## Commands

```bash
npm install
npm run dev          # http://localhost:3000
npx tsc --noEmit
npx eslint src
npm run build
```
