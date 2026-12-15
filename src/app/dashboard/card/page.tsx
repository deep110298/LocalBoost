import { getShop } from "@/lib/shop";
import CardEditor from "./card-editor";

export const dynamic = "force-dynamic";

export default async function CardPage() {
  const { shop, program } = await getShop();
  return (
    <div>
      <h1 className="text-[28px] font-bold tracking-tight mb-1">Your card</h1>
      <p className="text-[15px] text-stone-500 mb-5">
        Changes update every card already in customers&apos; Wallets.
      </p>
      <CardEditor
        initial={{
          name: shop.name === "My business" ? "" : shop.name,
          google_review_url: shop.google_review_url ?? "",
          stamps_required: program.stamps_required,
          reward: program.reward,
          bg_color: program.bg_color,
          fg_color: program.fg_color,
          accent_color: program.accent_color,
          ask_name: program.ask_name,
          offer: program.offer ?? "",
        }}
      />
    </div>
  );
}
