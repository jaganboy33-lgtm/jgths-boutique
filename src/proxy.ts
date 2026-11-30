import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured, isDev } from '@/lib/supabase/env';

/**
 * Refreshes Supabase auth cookies and blocks /admin on production deployments.
 * Regular shoppers have full access to the boutique without login.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminRoute = pathname.startsWith('/admin');

  // Admin area is restricted to local development only.
  // On production (e.g. Vercel), block any access to /admin.
  if (isAdminRoute && !isDev) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  if (!isSupabaseConfigured) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  // Refresh auth tokens if any
  try {
    await supabase.auth.getUser();
  } catch {
    // Ignore error
  }

  return response;
}

export const middleware = proxy;

export const config = {
  // Everything except Next internals and static assets.
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2?)$).*)',
  ],
};
