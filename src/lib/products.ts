import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export type StorefrontProduct = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  category_slug: string;
  price: number;
  compare_at_price: number | null;
  stock_count: number;
  is_made_to_order: boolean;
  fabric: string | null;
  embroidery: string | null;
  description: string | null;
  image_urls: string[];
  is_bestseller?: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export async function listBestsellers(limit = 6): Promise<StorefrontProduct[]> {
  if (!isSupabaseConfigured) return [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_bestseller', true)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data) return [];
    return data as StorefrontProduct[];
  } catch {
    return [];
  }
}
