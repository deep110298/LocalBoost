# LocalBoost

Apple Wallet loyalty cards for local shops, with a free demo for owners. Next.js 16 + Supabase + Vercel.

- Start with `HANDOFF.md`: current state, where everything lives, and the task list in order.
- Setup details (Apple certificates, Vercel secrets, Supabase auth URLs) are in `SETUP.md`.
- Work on the `loyalty-wallet` branch; `main` still has the old product until PR #1 is merged.
- Public settings live in `src/lib/config.ts`, not in env vars. Secrets (Apple, Google, Anthropic) are env vars.
- Public routes go through the token-checked `lb_*` Postgres functions; never add a service-role key to the app.
- Before pushing: `npx tsc --noEmit`, `npx eslint src`, `npm run build`.
