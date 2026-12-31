import { NextRequest } from 'next/server';
import { SignJWT, jwtVerify } from 'jose';
import { revalidatePath } from 'next/cache';
import { events, nextSteps, type Booking, type Status, type Role } from '@/lib/catalogue';
import { readBookings, updateBookings } from '@/lib/store';
import { ApiError, body, json, logged } from '@/lib/http';

export const dynamic = 'force-dynamic';
const users = [
  { username: 'student1', role: 'student' },
  { username: 'staff1', role: 'staff' },
] as const;

function secret() {
  if (!process.env.NEXTAUTH_SECRET) throw new Error('Missing secret');
  return new TextEncoder().encode('campus-api:' + process.env.NEXTAUTH_SECRET);
}

async function login(req: Request) {
  const { username, password } = await body(req);
  const user = users.find(u => u.username === username);
  if (!user || password !== 'pass1234') throw new ApiError(401, 'Incorrect username or password.');
  const accessToken = await new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: 'HS256' }).setSubject(user.username)
    .setAudience('campus-api').setIssuedAt().setExpirationTime('2h').sign(secret());
  return json({ accessToken, user });
}

async function requireRole(req: Request, role: Role) {
  const token = req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
  const verified = token && await jwtVerify(token, secret(), {
    algorithms: ['HS256'], audience: 'campus-api',
  }).catch(() => null);
  if (!verified || !verified.payload.sub) throw new ApiError(401, 'Sign in again to continue.');
  if (verified.payload.role !== role) throw new ApiError(403, 'This action requires a ' + role + ' account.');
  return verified.payload.sub;
}

function available(event: typeof events[number], rows: Booking[]) {
  const taken = rows.filter(b => b.resourceId === event.id && b.status !== 'cancelled').length;
  return { ...event, seatsAvailable: Math.max(0, event.capacity - taken) };
}

async function resources(req: NextRequest, id?: string) {
  if (id) {
    const event = events.find(e => e.id === id);
    if (!event) throw new ApiError(404, 'Event not found.');
    return json({ data: available(event, await readBookings()) });
  }
  const params = req.nextUrl.searchParams;
  const page = Number(params.get('page') || 1);
  const limit = Number(params.get('limit') || 6);
  const q = (params.get('q') || '').trim().toLowerCase();
  if (![page, limit].every(n => Number.isSafeInteger(n) && n > 0) || limit > 100 || q.length > 120) {
    throw new ApiError(422, 'Invalid page, limit or search term.');
  }
  const rows = await readBookings();
  const matches = events.filter(e => [e.title, e.description, e.venue, e.category]
    .some(field => field.toLowerCase().includes(q)));
  return json({
    data: matches.slice((page - 1) * limit, page * limit).map(e => available(e, rows)),
    meta: { page, limit, total: matches.length, totalPages: Math.ceil(matches.length / limit) },
  });
}

async function createBooking(req: Request) {
  const student = await requireRole(req, 'student');
  const data = await body(req);
  const event = events.find(e => e.id === data.resourceId);
  if (!event || Object.keys(data).length !== 1) throw new ApiError(422, 'Choose a valid event.');
  const saved = await updateBookings(rows => {
    if (Date.parse(event.startsAt) <= Date.now()) throw new ApiError(409, 'This event has already started.');
    if (!available(event, rows).seatsAvailable) {
      throw new ApiError(409, 'No seats left. Choose another event or check again after a cancellation.');
    }
    if (rows.some(b => b.student === student && b.resourceId === event.id && b.status !== 'cancelled')) {
      throw new ApiError(409, 'You already have a reservation for this event.');
    }
    const booking: Booking = { id: crypto.randomUUID(), student, resourceId: event.id,
      status: 'pending', createdAt: new Date().toISOString() };
    rows.unshift(booking);
    return booking;
  });
  revalidatePath('/resources/' + event.id);
  return json({ data: saved }, 201);
}

async function advance(req: Request, id: string) {
  await requireRole(req, 'staff');
  const {status} = await body(req);
  if (typeof status !== 'string' || !Object.hasOwn(nextSteps, status)) {
    throw new ApiError(422, 'Choose a valid status.');
  }
  const saved = await updateBookings(rows => {
    const booking = rows.find(b => b.id === id);
    if (!booking) throw new ApiError(404, 'Reservation not found.');
    if (!nextSteps[booking.status].includes(status as Status)) {
      throw new ApiError(409, 'That status change is not allowed. Refresh the list.');
    }
    booking.status = status as Status;
    return booking;
  });
  revalidatePath('/resources/' + saved.resourceId);
  return json({ data: saved });
}

type Context = { params: Promise<{path: string[]}> };
function handle(req: NextRequest, {params}: Context) {
  return logged(req, async () => {
    const {path} = await params;
    const route = req.method + ' ' + path.join('/');
    if (route === 'POST auth/login') return login(req);
    if (req.method === 'GET' && path[0] === 'resources' && path.length <= 2) return resources(req, path[1]);
    if (route === 'POST bookings') return createBooking(req);
    if (route === 'GET bookings/mine') {
      const user = await requireRole(req, 'student');
      return json({ data: (await readBookings()).filter(b => b.student === user) });
    }
    if (route === 'GET bookings') {
      await requireRole(req, 'staff');
      return json({ data: await readBookings() });
    }
    if (req.method === 'PATCH' && path.length === 3 && path[0] === 'bookings' && path[2] === 'status') {
      return advance(req, path[1]);
    }
    throw new ApiError(404, 'Unknown endpoint.');
  });
}
export { handle as GET, handle as POST, handle as PATCH };
