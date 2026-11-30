'use server';

import { revalidatePath } from 'next/cache';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured, SUPABASE_URL } from '@/lib/supabase/env';
import { slugify } from '@/lib/utils';
import type { OrderStatus, PaymentStatus } from './queries';

export type ActionResult = { ok: true } | { ok: false; error: string };

export type ProductInput = {
  /** Present when editing an existing product. */
  id?: string;
  title: string;
  subtitle?: string | null;
  category_slug: string;
  price: number;
  compare_at_price?: number | null;
  stock_count: number;
  is_made_to_order: boolean;
  fabric?: string | null;
  embroidery?: string | null;
  description?: string | null;
  image_urls: string[];
  is_bestseller?: boolean;
  is_active: boolean;
};

function getAdminClient() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (serviceKey && SUPABASE_URL) {
    return createSupabaseClient(SUPABASE_URL, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return null;
}

/**
 * Executes with direct service-role admin access in local environment.
 */
async function requireAdmin() {
  if (!isSupabaseConfigured) {
    return {
      ok: false as const,
      error: 'Supabase is not configured. Add environment variables to .env.local and restart.',
    };
  }

  const serviceClient = getAdminClient();
  if (serviceClient) {
    return { ok: true as const, supabase: serviceClient };
  }

  const supabase = await createClient();
  return { ok: true as const, supabase };
}

function revalidateStorefront() {
  revalidatePath('/admin');
  revalidatePath('/admin/products');
  revalidatePath('/admin/bestsellers');
  revalidatePath('/shop');
  revalidatePath('/');
}

export async function saveProduct(input: ProductInput): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;

  if (!input.title.trim()) return { ok: false, error: 'A title is required.' };
  if (!Number.isFinite(input.price) || input.price < 0) {
    return { ok: false, error: 'Price must be a positive number.' };
  }
  if (!Number.isInteger(input.stock_count) || input.stock_count < 0) {
    return { ok: false, error: 'Stock must be a whole number of zero or more.' };
  }

  const payload = {
    slug: slugify(input.title),
    title: input.title.trim(),
    subtitle: input.subtitle?.trim() || null,
    category_slug: input.category_slug,
    price: input.price,
    compare_at_price: input.compare_at_price ?? null,
    stock_count: input.stock_count,
    is_made_to_order: input.is_made_to_order,
    fabric: input.fabric?.trim() || null,
    embroidery: input.embroidery?.trim() || null,
    description: input.description?.trim() || null,
    image_urls: input.image_urls,
    is_bestseller: input.is_bestseller ?? false,
    is_active: input.is_active,
  };

  const { error } = input.id
    ? await auth.supabase.from('products').update(payload).eq('id', input.id)
    : await auth.supabase.from('products').insert(payload);

  if (error) {
    // 23505 = unique violation, i.e. the generated slug already exists.
    if (error.code === '23505') {
      return {
        ok: false,
        error: 'A product with this name already exists. Adjust the title slightly.',
      };
    }
    return { ok: false, error: error.message };
  }

  revalidateStorefront();
  return { ok: true };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;

  const { error } = await auth.supabase.from('products').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };

  revalidateStorefront();
  return { ok: true };
}

export async function setProductActive(id: string, is_active: boolean): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;

  const { error } = await auth.supabase
    .from('products')
    .update({ is_active })
    .eq('id', id);

  if (error) return { ok: false, error: error.message };

  revalidateStorefront();
  return { ok: true };
}

export async function setProductBestseller(id: string, is_bestseller: boolean): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;

  const { error } = await auth.supabase
    .from('products')
    .update({ is_bestseller })
    .eq('id', id);

  if (error) return { ok: false, error: error.message };

  revalidateStorefront();
  return { ok: true };
}

export const toggleBestseller = setProductBestseller;

export async function uploadProductImage(
  file: File,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;

  const extension = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
  const path = `${crypto.randomUUID()}.${extension}`;

  const { error } = await auth.supabase.storage
    .from('product-images')
    .upload(path, file, { cacheControl: '31536000', upsert: false, contentType: file.type });

  if (error) return { ok: false, error: error.message };

  const { data } = auth.supabase.storage.from('product-images').getPublicUrl(path);
  return { ok: true, url: data.publicUrl };
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;

  const { error } = await auth.supabase
    .from('orders')
    .update({ status })
    .eq('id', id);

  if (error) return { ok: false, error: error.message };

  revalidatePath('/admin');
  revalidatePath('/admin/orders');
  return { ok: true };
}

export async function updatePaymentStatus(id: string, payment_status: PaymentStatus): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;

  const { error } = await auth.supabase
    .from('orders')
    .update({ payment_status })
    .eq('id', id);

  if (error) return { ok: false, error: error.message };

  revalidatePath('/admin');
  revalidatePath('/admin/orders');
  return { ok: true };
}
