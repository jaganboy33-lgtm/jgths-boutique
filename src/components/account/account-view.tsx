'use client';

import Link from 'next/link';
import { MessageCircle, Ruler, ShoppingBag, Trash } from 'lucide-react';

import { PageHero } from '@/components/layout/page-hero';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/format';
import { SITE, WHATSAPP_DEFAULT_MESSAGE, whatsappLink } from '@/lib/site';
import { useHydrated } from '@/lib/use-hydrated';
import { useCartCount, useCartSubtotal } from '@/store/cart';
import { MEASUREMENT_LABELS, useMeasurementStore } from '@/store/measurements';

export function AccountView() {
  const hydrated = useHydrated();
  const saved = useMeasurementStore((state) => state.saved);
  const clear = useMeasurementStore((state) => state.clear);
  const cartCount = useCartCount();
  const cartSubtotal = useCartSubtotal();

  return (
    <>
      <PageHero
        eyebrow="Your profile"
        title="Your atelier profile"
        description="Your saved measurements and bag in one place. Everything here lives privately in this browser on this device."
      />

      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_20rem] lg:gap-12">
          {/* Measurements */}
          <section className="rounded-xl border border-ink-100 bg-card p-6 shadow-soft sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="flex items-center gap-2 font-serif text-2xl">
                  <Ruler className="size-5 text-gold-600" aria-hidden="true" />
                  Saved measurements
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Used to pre-fill your made-to-measure orders.
                </p>
              </div>

              {hydrated && saved ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clear}
                  className="gap-1.5 text-xs text-muted-foreground hover:text-destructive"
                >
                  <Trash className="size-3.5" />
                  Clear
                </Button>
              ) : null}
            </div>

            <div className="mt-6 border-t border-ink-100 pt-6">
              {!hydrated ? (
                <div className="h-28 animate-pulse rounded-lg bg-ivory-200" />
              ) : saved ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {MEASUREMENT_LABELS.map(({ key, label }) => (
                    <div key={key} className="rounded-lg bg-ivory-100 p-3">
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="mt-1 font-serif text-lg font-medium">
                        {saved[key] ? `${saved[key]} ${saved.unit}` : '—'}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-ink-200 p-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    No measurements saved yet. You can save your sizing on any made-to-order piece.
                  </p>
                  <Button asChild variant="outline" size="sm" className="mt-4">
                    <Link href="/shop">Browse Made-to-Order Pieces</Link>
                  </Button>
                </div>
              )}
            </div>
          </section>

          {/* Bag summary */}
          <aside className="flex flex-col gap-6">
            <div className="rounded-xl border border-ink-100 bg-card p-6 shadow-soft">
              <h2 className="flex items-center gap-2 font-serif text-xl">
                <ShoppingBag className="size-4 text-gold-600" aria-hidden="true" />
                Shopping Bag
              </h2>
              <div className="mt-4 border-t border-ink-100 pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Items</span>
                  <span className="font-medium">{hydrated ? cartCount : 0}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-serif font-medium">
                    {formatPrice(hydrated ? cartSubtotal : 0)}
                  </span>
                </div>
                <Button asChild className="mt-5 w-full">
                  <Link href="/cart">View Shopping Bag</Link>
                </Button>
              </div>
            </div>

            <div className="rounded-xl border border-ink-100 bg-ivory-100/60 p-6">
              <h3 className="font-serif text-lg">Direct Assistance</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Need a custom consultation, fabric recommendation, or bridal timeline?
              </p>
              <a
                href={whatsappLink(WHATSAPP_DEFAULT_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-primary hover:underline"
              >
                <MessageCircle className="size-4" />
                Message us on WhatsApp
              </a>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
