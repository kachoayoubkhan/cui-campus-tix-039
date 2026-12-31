import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(req: NextRequest) {
  const incoming = req.headers.get('x-correlation-id');
  const id = incoming && /^[\w.:-]{1,128}$/.test(incoming) ? incoming : crypto.randomUUID();
  const headers = new Headers(req.headers);
  headers.set('x-correlation-id', id);
  let response = NextResponse.next({ request: {headers} });
  const {pathname, search} = req.nextUrl;
  if (/^\/(dashboard|staff)(\/|$)/.test(pathname)) {
    const token = await getToken({ req });
    if (!token) {
      const url = new URL('/login', req.url);
      url.searchParams.set('callbackUrl', pathname + search);
      response = NextResponse.redirect(url);
    } else if (pathname.startsWith('/staff') && token.role !== 'staff') {
      response = NextResponse.redirect(new URL('/dashboard', req.url));
    } else if (pathname.startsWith('/dashboard') && token.role === 'staff') {
      response = NextResponse.redirect(new URL('/staff', req.url));
    }
  }
  response.headers.set('x-correlation-id', id);
  return response;
}
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|art/).*)'] };
