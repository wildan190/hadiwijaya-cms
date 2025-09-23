import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const protectedRoutes = ['/dashboard'];
const authRoutes = ['/login', '/register'];
const publicRoutes = ['/login', '/register']; // Explicitly public routes

export function middleware(request: NextRequest) {
  const sessionToken = request.cookies.get('session')?.value;
  const { pathname } = request.nextUrl;

  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route)) || pathname === '/';

  // If the user is logged in
  if (sessionToken) {
    // If they try to access an auth route (login/register), redirect to dashboard
    if (authRoutes.includes(pathname)) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    // If they are accessing the root, redirect to dashboard
    if (pathname === '/') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    // Otherwise, allow access
    return NextResponse.next();
  }
  
  // If the user is not logged in
  if (!sessionToken) {
    // If they are trying to access a protected route, redirect to login
    if (isProtectedRoute) {
       // Special case for root path when not logged in, redirect to login
      if (pathname === '/') {
          return NextResponse.redirect(new URL('/login', request.url));
      }
      // For all other protected routes, redirect
      if (!publicRoutes.includes(pathname)) {
          return NextResponse.redirect(new URL('/login', request.url));
      }
    }
    // Allow access to public routes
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
