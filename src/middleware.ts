import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const protectedRoutes = ['/dashboard'];
const authRoutes = ['/login', '/register'];

export function middleware(request: NextRequest) {
  const sessionToken = request.cookies.get('session')?.value;
  const { pathname } = request.nextUrl;

  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route)) || pathname === '/';
  const isAuthRoute = authRoutes.includes(pathname);

  // If the user is logged in
  if (sessionToken) {
    // If they try to access an auth route (login/register), redirect to dashboard
    if (isAuthRoute) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    // If they are accessing the root, also redirect to dashboard
    if (pathname === '/') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    // Otherwise, allow access to the requested protected route
    return NextResponse.next();
  }
  
  // If the user is NOT logged in
  if (!sessionToken) {
    // If they are trying to access a protected route, redirect to login
    if (isProtectedRoute && !isAuthRoute) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    // Otherwise, allow access to public routes (which are the auth routes)
    return NextResponse.next();
  }

  return NextResponse.next();
}

// Match all routes except for static assets and API routes
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
