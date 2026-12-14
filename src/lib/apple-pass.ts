import "server-only";
import http2 from "node:http2";
import { PKPass } from "passkit-generator";
import { PASS_ICONS } from "./pass-icons";
import { appUrl, stampDots, type PassBundle } from "./loyalty";

// Apple Wallet: signing .pkpass files and pushing update pings.
//
// Env (set in Vercel; PEM text, or the same PEM base64-encoded on one line):
//   APPLE_PASS_TYPE_ID         e.g. pass.site.localboost.loyalty
//   APPLE_TEAM_ID              10-character Apple team id
//   APPLE_PASS_CERT            Pass Type ID certificate (PEM)
//   APPLE_PASS_KEY             its private key (PEM)
//   APPLE_PASS_KEY_PASSPHRASE  optional, if the key is encrypted
//   APPLE_WWDR_CERT            Apple WWDR intermediate certificate G4 (PEM)

function pem(name: string): string | undefined {
  const raw = process.env[name]?.trim();
  if (!raw) return undefined;
  if (raw.includes("-----BEGIN")) return raw.replace(/\\n/g, "\n");
  return Buffer.from(raw, "base64").toString("utf8");
}

export function appleConfigured(): boolean {
  return Boolean(
    process.env.APPLE_PASS_TYPE_ID &&
      process.env.APPLE_TEAM_ID &&
      pem("APPLE_PASS_CERT") &&
      pem("APPLE_PASS_KEY") &&
      pem("APPLE_WWDR_CERT")
  );
}

export function passTypeId(): string {
  return process.env.APPLE_PASS_TYPE_ID ?? "";
}

function hexToRgb(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}

/** Builds and signs a store card for one customer. */
export function buildApplePass(b: PassBundle, opts: { demo?: boolean } = {}): Buffer {
  const ready = b.stamps >= b.stamps_required;
  const backFields: { key: string; label: string; value: string; attributedValue?: string }[] = [
    {
      key: "how",
      label: "How it works",
      value: `Show this card at checkout to get a stamp. Collect ${b.stamps_required} stamps for: ${b.reward}.`,
    },
    { key: "redeemed", label: "Rewards earned", value: String(b.rewards_redeemed) },
  ];
  if (b.google_review_url) {
    backFields.push({
      key: "review",
      label: "Enjoying your visits?",
      value: b.google_review_url,
      attributedValue: `<a href="${b.google_review_url}">Leave us a Google review</a>`,
    });
  }
  backFields.push({
    key: "card",
    label: "Your card online",
    value: `${appUrl()}/c/${b.id}?t=${b.auth_token}`,
  });
  if (opts.demo) {
    backFields.length = 0;
    backFields.push({
      key: "demo",
      label: "Demo card",
      value: `This is a preview of ${b.business_name}'s loyalty card, made with LocalBoost. Customers get the same card by scanning a QR at your register.`,
    });
  }
  backFields.push({ key: "powered", label: "", value: "Loyalty card by LocalBoost" });

  const passJson = {
    formatVersion: 1,
    passTypeIdentifier: passTypeId(),
    teamIdentifier: process.env.APPLE_TEAM_ID,
    serialNumber: opts.demo ? `demo-${b.id}` : b.id,
    ...(opts.demo ? {} : { authenticationToken: b.auth_token, webServiceURL: `${appUrl()}/api/wallet/apple` }),
    organizationName: b.business_name,
    description: `${b.business_name} loyalty card`,
    logoText: b.business_name,
    backgroundColor: hexToRgb(b.bg_color),
    foregroundColor: hexToRgb(b.fg_color),
    labelColor: hexToRgb(b.accent_color),
    sharingProhibited: true,
    storeCard: {
      headerFields: [
        {
          key: "count",
          label: "STAMPS",
          value: `${Math.min(b.stamps, b.stamps_required)}/${b.stamps_required}`,
          changeMessage: "Stamp added: %@",
        },
      ],
      primaryFields: [
        {
          key: "dots",
          label: ready ? "REWARD READY — SHOW AT CHECKOUT" : "YOUR CARD",
          value: stampDots(b.stamps, b.stamps_required),
        },
      ],
      secondaryFields: [
        ...(b.customer_name ? [{ key: "name", label: "MEMBER", value: b.customer_name }] : []),
        { key: "reward", label: "REWARD", value: b.reward, changeMessage: "%@" },
      ],
      auxiliaryFields: b.offer
        ? [{ key: "offer", label: "LATEST OFFER", value: b.offer, changeMessage: "%@" }]
        : [],
      backFields,
    },
    barcodes: [
      {
        format: "PKBarcodeFormatQR",
        message: b.id,
        messageEncoding: "iso-8859-1",
        altText: (b.customer_name ?? "Member").slice(0, 20),
      },
    ],
  };

  const buffers: Record<string, Buffer> = {
    "pass.json": Buffer.from(JSON.stringify(passJson)),
  };
  for (const [name, b64] of Object.entries(PASS_ICONS)) buffers[name] = Buffer.from(b64, "base64");

  const pass = new PKPass(buffers, {
    wwdr: pem("APPLE_WWDR_CERT")!,
    signerCert: pem("APPLE_PASS_CERT")!,
    signerKey: pem("APPLE_PASS_KEY")!,
    signerKeyPassphrase: process.env.APPLE_PASS_KEY_PASSPHRASE || undefined,
  });
  return pass.getAsBuffer();
}

/**
 * Pings each device so Wallet fetches the latest pass. The payload is
 * empty by design: the visible lock-screen text comes from the changed
 * field's changeMessage. Failures are logged, never thrown.
 */
export async function pushPassUpdates(tokens: string[]): Promise<number> {
  const unique = [...new Set(tokens.filter(Boolean))];
  if (!unique.length || !appleConfigured()) return 0;

  const client = http2.connect("https://api.push.apple.com:443", {
    cert: pem("APPLE_PASS_CERT"),
    key: pem("APPLE_PASS_KEY"),
    passphrase: process.env.APPLE_PASS_KEY_PASSPHRASE || undefined,
  });
  client.on("error", (e) => console.error("[apns] connection error", e));

  const send = (token: string) =>
    new Promise<boolean>((resolve) => {
      const req = client.request({
        ":method": "POST",
        ":path": `/3/device/${token}`,
        // Wallet pass pings use only the topic; no push-type or priority.
        "apns-topic": passTypeId(),
        "content-type": "application/json",
      });
      let status = 0;
      req.on("response", (h) => (status = Number(h[":status"])));
      req.on("error", () => resolve(false));
      req.setTimeout(8000, () => {
        req.close();
        resolve(false);
      });
      req.on("end", () => {
        if (status !== 200) console.warn("[apns] push failed", status);
        resolve(status === 200);
      });
      req.resume();
      req.end("{}");
    });

  try {
    const results = await Promise.all(unique.map(send));
    return results.filter(Boolean).length;
  } finally {
    client.close();
  }
}
