import { NextResponse, type NextRequest } from 'next/server';

/**
 * Middleware ochrony tras — działa na Edge Runtime (bez dostępu do React context).
 * Autentykacja oparta o cookie 'auth-role' ustawiane po stronie klienta.
 *
 * Trasy chronione:
 * - /dashboard/* → tylko admin
 * - /report/*    → admin + user (każdy zalogowany)
 * - /            → redirect do /login gdy brak sesji
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Pobieramy rolę z cookie — ustawiane przez AuthProvider po zalogowaniu
  const authRole = request.cookies.get('auth-role')?.value;
  const isAuthenticated = Boolean(authRole);

  // Strony publiczne — przepuszczamy bez sprawdzania
  const isPublicPath =
    pathname.startsWith('/login') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/zgloszenie') ||
    pathname.startsWith('/api/upload');
  if (isPublicPath) {
    return NextResponse.next();
  }

  // Niezalogowany → login
  if (!isAuthenticated) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Dashboard → tylko admin
  if (pathname.startsWith('/dashboard') && authRole !== 'admin') {
    return NextResponse.redirect(new URL('/report', request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Uruchamiamy middleware dla wszystkich tras oprócz statycznych plików
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icons).*)'],
};
