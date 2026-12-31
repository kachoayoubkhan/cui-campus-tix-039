import { getToken } from 'next-auth/jwt';
import { NextRequest } from 'next/server';
import { api } from '@/lib/api';
import { ApiError, body, json, logged } from '@/lib/http';

export const dynamic = 'force-dynamic';

// The browser only sees its encrypted, HTTP-only session cookie.
function handle(req: NextRequest) {
  return logged(req, async () => {
    const token = await getToken({ req });
    if (!token?.accessToken) throw new ApiError(401, 'Sign in to continue.');
    const staff = req.method === 'PATCH' || req.nextUrl.searchParams.get('scope') === 'staff';
    if (token.role !== (staff ? 'staff' : 'student')) throw new ApiError(403, 'Access denied.');
    let path = staff || req.method === 'POST' ? '/bookings' : '/bookings/mine';
    let payload: string | undefined;
    if (req.method !== 'GET') {
      if (req.headers.get('content-type')?.split(';')[0] !== 'application/json') {
        throw new ApiError(415, 'Expected JSON.');
      }
      const data = await body(req);
      if (req.method === 'PATCH') {
        if (typeof data.id !== 'string' || !/^[\w-]+$/.test(data.id)) throw new ApiError(422, 'Invalid ID.');
        path += '/' + data.id + '/status';
        payload = JSON.stringify({status: data.status});
      } else {
        if (staff) throw new ApiError(403, 'Student account required.');
        payload = JSON.stringify({resourceId: data.resourceId});
      }
    }
    const response = await api(path, {
      method: req.method, body: payload,
      headers: {Authorization: 'Bearer ' + token.accessToken, 'Content-Type': 'application/json'},
    }, req.headers.get('x-correlation-id'));
    return json(await response.json(), response.status);
  });
}
export { handle as GET, handle as POST, handle as PATCH };
