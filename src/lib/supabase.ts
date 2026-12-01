import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://hsgmuckashzbypsicmls.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Qc67A3fcuL86ioxF6w36fg_yfX1OY_L';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export interface Listing {
  id: string | number;
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string | null;
  image_url: string | null;
  created_at: string;
}

export type NewListingPayload = Omit<Listing, 'id' | 'created_at'>;

const LISTING_COLUMNS =
  'id, title, price_krw, category, seller_name, campus_zone, urgency_badge, image_url, created_at';

export async function fetchListings() {
  return supabase
    .from('listings')
    .select(LISTING_COLUMNS)
    .order('created_at', { ascending: false });
}

export async function createListing(payload: NewListingPayload) {
  return supabase
    .from('listings')
    .insert([
      {
        title: payload.title,
        price_krw: payload.price_krw,
        category: payload.category,
        seller_name: payload.seller_name,
        campus_zone: payload.campus_zone,
        urgency_badge: payload.urgency_badge || null,
        image_url: payload.image_url || null,
      },
    ])
    .select(LISTING_COLUMNS)
    .single();
}

export async function deleteListing(id: string | number) {
  return supabase.from('listings').delete().eq('id', id);
}

export async function seedListings(items: NewListingPayload[]) {
  return supabase
    .from('listings')
    .insert(
      items.map((item) => ({
        title: item.title,
        price_krw: item.price_krw,
        category: item.category,
        seller_name: item.seller_name,
        campus_zone: item.campus_zone,
        urgency_badge: item.urgency_badge || null,
        image_url: item.image_url || null,
      })),
    )
    .select(LISTING_COLUMNS);
}

export const SUPABASE_RLS_SQL = `-- 인하공전 마켓 listings 테이블 권한 및 RLS 설정
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.listings TO anon, authenticated;

ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read listings"
ON public.listings FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Allow public insert listings"
ON public.listings FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Allow public delete listings"
ON public.listings FOR DELETE
TO anon, authenticated
USING (true);`;
