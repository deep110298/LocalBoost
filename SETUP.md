# LocalBoost — setup

LocalBoost is an Apple Wallet loyalty card for local shops. A QR stand at the
register opens `/j/<shop>`; the customer types a first name and the signed
`.pkpass` opens the "Add to Apple Wallet" sheet. Staff stamp cards from
`/dashboard/stamp`, and every stamp updates the card on the customer's phone.

## How it fits together

| Piece | Where |
| --- | --- |
| Join page (what the QR opens) | `src/app/j/[slug]` |
| Creates the card, returns the `.pkpass` | `src/app/api/join/[slug]/route.ts` |
| Web card fallback (Android, or before Apple certs) | `src/app/c/[id]` |
| Pass signing + APNs push | `src/lib/apple-pass.ts` |
| Apple's pass web service (register, updates, latest pass) | `src/app/api/wallet/apple/v1/[...path]/route.ts` |
| Staff stamper (camera QR scan + search by name) | `src/app/dashboard/stamp` |
| Card designer, offers, review link | `src/app/dashboard/card`, `src/app/api/program` |
| Printable QR stand | `src/app/dashboard/qr` |
| Database (tables, RLS, `lb_*` functions) | `supabase/schema.sql` |

Public routes use only the anon key. They go through `SECURITY DEFINER`
functions that check each card's own secret token, so no service-role key is
needed in the app.

## 1. Supabase (free plan)

Project `localboost` (ref `ksuyzdqqqheypdbjijfw`, us-east-1) already has
`supabase/schema.sql` applied.

In the Supabase dashboard → Authentication → URL Configuration:

- **Site URL:** `https://www.localboost.site`
- **Redirect URLs:** add `https://www.localboost.site/auth/callback`,
  `https://*-deep110298s-projects.vercel.app/auth/callback` and
  `http://localhost:3000/auth/callback`

Free-plan note: projects pause after a week with no activity. Open the
dashboard once to wake it if that happens.

## 2. Apple Wallet certificates (one time)

You need an Apple Developer Program membership.

1. developer.apple.com → Certificates, IDs & Profiles → Identifiers → **+** →
   **Pass Type IDs**. Use `pass.site.localboost.loyalty`.
2. Open it → **Create Certificate**. Make a CSR on a Mac (Keychain Access →
   Certificate Assistant → Request a Certificate from a Certificate Authority →
   Saved to disk), upload it, download `pass.cer`.
3. Double-click `pass.cer` so it lands in Keychain, then export it with its
   private key as `pass.p12` (set a password).
4. Convert to PEM:
   ```bash
   openssl pkcs12 -in pass.p12 -clcerts -nokeys -out pass-cert.pem -legacy
   openssl pkcs12 -in pass.p12 -nocerts -out pass-key.pem -legacy   # asks for a key passphrase
   ```
5. Download Apple's **WWDR intermediate certificate G4** from
   apple.com/certificateauthority and convert it:
   ```bash
   openssl x509 -inform der -in AppleWWDRCAG4.cer -out wwdr.pem
   ```
6. Base64 each PEM onto one line for Vercel: `base64 -i pass-cert.pem | tr -d '\n'`

## 3. Vercel environment variables

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://ksuyzdqqqheypdbjijfw.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → anon key |
| `NEXT_PUBLIC_APP_URL` | `https://www.localboost.site` (must be https for Wallet updates) |
| `APPLE_PASS_TYPE_ID` | `pass.site.localboost.loyalty` |
| `APPLE_TEAM_ID` | your 10-character Team ID (Membership page) |
| `APPLE_PASS_CERT` | base64 of `pass-cert.pem` (mark Sensitive) |
| `APPLE_PASS_KEY` | base64 of `pass-key.pem` (mark Sensitive) |
| `APPLE_PASS_KEY_PASSPHRASE` | the key passphrase from step 4 (Sensitive) |
| `APPLE_WWDR_CERT` | base64 of `wwdr.pem` |

| `GOOGLE_MAPS_API_KEY` | Google Cloud key with **Places API (New)** enabled (free demo shop search) |
| `ANTHROPIC_API_KEY` | optional: lets Claude pick each demo card's colors and reward and write the note |

Until the `APPLE_*` values are set, iPhones get the web card instead of the
Wallet sheet; everything else works.

## Free demo and leads

`/demo` asks for the owner's name, email and phone, finds their shop with
Google Places (or lets them type it), builds their card, lets them add it to
their own Apple Wallet and shows an estimate (`src/lib/estimate.ts`, every
assumption listed on the page). Each demo is saved in `demo_leads`.

To see leads in your dashboard (Settings → Demo leads), add your sign-in
email once in the Supabase SQL editor:

```sql
insert into lb_admins (email) values ('you@example.com');
```

Without `GOOGLE_MAPS_API_KEY`, owners type their shop name and type instead.

## 4. Test on a real iPhone

1. Sign in at `/login`, open **Card**, set name, reward and colors, save.
2. Open **QR stand**, scan it with an iPhone → type a name → Add.
3. On another phone (or the same), open **Stamp**, scan the card in Wallet,
   tap **Add stamp**. The card should update within a few seconds with a
   "Stamp added" notice.
4. Change **Latest offer** on the Card page and save: members get it on the
   lock screen.

If updates don't arrive, check Vercel logs for `[apns]` and `[wallet log]`
lines; Wallet posts its own errors to `/api/wallet/apple/v1/log`.

## Local development

```bash
cp .env.example .env.local   # fill in the values
npm install
npm run dev
```
Wallet can only reach an https `webServiceURL`, so test pass updates on a
deployed preview, not localhost.

## Not built yet

- Google Wallet (Android gets the web card for now)
- Separate staff logins (staff use the owner's sign-in on the shop phone)
- Rate limiting on the join endpoint
- Billing ($20 one shop / $35 several locations are shown; payment is collected manually for now)
