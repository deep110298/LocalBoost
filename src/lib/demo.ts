// Shape of a demo lead as the public functions return it (no token/email/phone).
export interface DemoLead {
  id: string;
  owner_name: string;
  shop_name: string;
  address: string | null;
  category: string | null;
  rating: number | null;
  review_count: number | null;
  photo_name: string | null;
  reward: string;
  stamps_required: number;
  bg_color: string;
  fg_color: string;
  accent_color: string;
  summary: string | null;
  customers_per_day: number | null;
  avg_ticket: number | null;
  added_to_wallet: boolean;
}
