'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';

import { SearchDialog } from '@/components/layout/search-dialog';
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { NAV_LINKS, SITE, WHATSAPP_DEFAULT_MESSAGE, whatsappLink } from '@/lib/site';
import { useHydrated } from '@/lib/use-hydrated';
import { cn } from '@/lib/utils';
import { useCartCount, useCartStore } from '@/store/cart';

const iconButton =
  'relative rounded-full p-2.5 text-ink-700 transition-colors duration-200 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

export function Navbar() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const count = useCartCount();
  const openCart = useCartStore((state) => state.openCart);

  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const isDev = process.env.NODE_ENV === 'development';

  return (
    <>
      {/* Announcement strip — scrolls away, the nav below stays pinned. */}
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-[1400px] items-center justify-center gap-2 px-4 py-2.5 text-center">
          <Truck className="size-3.5 shrink-0 text-gold-400" aria-hidden="true" />
          <p className="text-xs tracking-wider">
            <span>Complimentary shipping above ₹15,000</span>
            <span className="mx-2 text-primary-foreground/40" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline">Studio appointments in Coimbatore</span>
          </p>
        </div>
      </div>

      <header
        className={cn(
          'sticky top-0 z-40 w-full transition-all duration-300',
          scrolled ? 'border-b border-border/80 bg-background/95 backdrop-blur-md' : 'bg-background',
        )}
      >
        <nav
          aria-label="Main navigation"
          className="mx-auto flex h-20 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
        >
          {/* Mobile hamburger */}
          <div className="flex items-center lg:hidden">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className={iconButton}
                  aria-label="Open menu"
                  aria-expanded={menuOpen}
                >
                  <Menu className="size-5" />
                </button>
              </SheetTrigger>
              <SheetContent className="flex w-[85vw] max-w-sm flex-col p-0">
                <SheetTitle className="sr-only">Site navigation</SheetTitle>

                <div className="border-b border-ink-100 p-6">
                  <Link
                    href="/"
                    onClick={() => setMenuOpen(false)}
                    className="font-serif text-2xl tracking-tight"
                  >
                    <span className="font-semibold text-primary">{SITE.shortName}</span>
                    <span className="ml-1 text-ink-500 font-normal">Aari Couture</span>
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">Handcrafted in Coimbatore</p>
                </div>

                <div className="flex flex-1 flex-col justify-between overflow-y-auto">
                  <ul className="flex flex-col py-4">
                    {NAV_LINKS.map(({ href, label }) => {
                      const active = isActive(href);
                      return (
                        <li key={href}>
                          <Link
                            href={href}
                            onClick={() => setMenuOpen(false)}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                              'flex items-center justify-between px-6 py-3 text-base transition-colors',
                              active
                                ? 'bg-primary/5 font-medium text-primary'
                                : 'text-ink-700 hover:bg-muted hover:text-foreground',
                            )}
                          >
                            <span>{label}</span>
                          </Link>
                        </li>
                      );
                    })}

                    {isDev ? (
                      <li className="mt-4 border-t border-ink-100 pt-4">
                        <Link
                          href="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2 px-6 py-3 text-sm font-medium text-primary"
                        >
                          <ShieldCheck className="size-4" />
                          <span>Admin (Local Only)</span>
                        </Link>
                      </li>
                    ) : null}
                  </ul>

                  <div className="mt-auto border-t border-ink-100 p-6">
                    <a
                      href={whatsappLink(WHATSAPP_DEFAULT_MESSAGE)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-md bg-[#25D366] px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1DA851]"
                    >
                      <WhatsAppIcon className="size-4" />
                      <span>Chat with atelier</span>
                    </a>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Brand mark */}
          <Link
            href="/"
            className="flex flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <span className="font-serif text-2xl tracking-tight sm:text-[1.7rem]">
              <span className="font-semibold text-primary">{SITE.shortName}</span>
              <span className="ml-1 text-ink-500 font-normal">Aari Couture</span>
            </span>
            <span className="hidden text-[10px] tracking-widest text-muted-foreground uppercase sm:block">
              Atelier · Coimbatore
            </span>
          </Link>

          {/* Desktop editorial navigation links */}
          <ul className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map(({ href, label }) => {
              const active = isActive(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative py-1 text-sm tracking-wide transition-colors duration-200',
                      active
                        ? 'font-medium text-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {label}
                    {active ? (
                      <span
                        className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary"
                        aria-hidden="true"
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}

            {isDev ? (
              <li>
                <Link
                  href="/admin"
                  aria-current={isActive('/admin') ? 'page' : undefined}
                  className={cn(
                    'relative flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary transition-colors hover:bg-primary/20',
                    isActive('/admin') && 'border-primary bg-primary text-primary-foreground hover:bg-primary',
                  )}
                >
                  <ShieldCheck className="size-3.5" />
                  Admin (Local)
                </Link>
              </li>
            ) : null}
          </ul>

          {/* Actions */}
          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className={iconButton}
              aria-label="Search products"
            >
              <Search className="size-5" />
            </button>

            <button
              type="button"
              onClick={openCart}
              className={iconButton}
              aria-label={
                hydrated && count > 0 ? `Open bag, ${count} items` : 'Open shopping bag'
              }
            >
              <ShoppingBag className="size-5" />
              {hydrated && count > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground tabular-nums">
                  {count > 9 ? '9+' : count}
                </span>
              ) : null}
            </button>
          </div>
        </nav>
      </header>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
