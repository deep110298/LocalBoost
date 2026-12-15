import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Fonts are bundled in the repo (src/fonts), so builds never depend on
// fetching from Google Fonts.
const geistSans = localFont({
  src: "../fonts/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
});
const geistMono = localFont({
  src: "../fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});
const bricolage = localFont({
  src: "../fonts/BricolageGrotesque-Variable.woff2",
  variable: "--font-bricolage",
  weight: "200 800",
  display: "swap",
});

const title = "LocalBoost — regulars, on repeat";
const description =
  "Customers scan a QR by your register and your stamp card lands in their Apple Wallet in about ten seconds. No app, no signup.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.localboost.site"),
  title,
  description,
  openGraph: {
    title,
    description,
    url: "https://www.localboost.site",
    siteName: "LocalBoost",
    locale: "en_US",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
