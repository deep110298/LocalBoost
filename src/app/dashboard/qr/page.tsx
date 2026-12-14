import QRCode from "qrcode";
import { getShop } from "@/lib/shop";
import { appUrl } from "@/lib/loyalty";
import PrintButton from "./print-button";

export const dynamic = "force-dynamic";

// Printable counter sign. Print at 100% on letter paper; the stand is the
// top half (fits a 5x7 acrylic sign holder when trimmed).
export default async function QrPage() {
  const { shop, program } = await getShop();
  const url = `${appUrl()}/j/${shop.slug}`;
  const svg = await QRCode.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M" });

  return (
    <div>
      <div className="print:hidden flex items-center justify-between mb-5">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight">QR stand</h1>
          <p className="text-[15px] text-stone-500">Print it and put it by the register.</p>
        </div>
        <PrintButton />
      </div>

      <div
        id="stand"
        className="mx-auto w-full max-w-[5in] aspect-[5/7] rounded-3xl flex flex-col items-center justify-between p-8 text-center print:shadow-none print:rounded-none"
        style={{ background: program.bg_color, color: program.fg_color }}
      >
        <div>
          <div className="text-[15px] font-semibold tracking-widest uppercase" style={{ color: program.accent_color }}>
            Rewards card
          </div>
          <div className="mt-2 text-[30px] font-bold leading-tight">{shop.name}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 w-[62%]">
          <div dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
        <div>
          <div className="text-[22px] font-bold leading-snug">
            Scan to get your card
          </div>
          <div className="mt-1 text-[16px] opacity-90">
            {program.stamps_required} stamps = {program.reward}
          </div>
          <div className="mt-3 text-[13px] opacity-70">No app. No signup. Adds to Apple Wallet in seconds.</div>
        </div>
      </div>
      <p className="print:hidden text-center text-[13px] text-stone-500 mt-4 break-all">{url}</p>
    </div>
  );
}
