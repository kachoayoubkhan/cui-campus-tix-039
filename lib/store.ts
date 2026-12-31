import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import { events, type Booking } from './catalogue';

const seed: Booking[] = [1, 2].map(i => ({
  id: 'seed-' + i, resourceId: events[i].id, student: 'student2',
  status: 'confirmed', createdAt: '2026-12-30T09:00:00Z',
}));
const key = 'reservations.json';
const folder = join(process.cwd(), '.data', process.env.BOOKING_TEST_ID || 'local');
const file = join(folder, key);

function localBookings() {
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as Booking[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    return structuredClone(seed);
  }
}

async function snapshot() {
  const result = await get(key, {access: 'private', useCache: false});
  if (!result) return { rows: structuredClone(seed), etag: undefined };
  if (result.statusCode !== 200) throw new Error('Unexpected store response');
  return { rows: await new Response(result.stream).json() as Booking[], etag: result.blob.etag };
}

export async function readBookings() {
  return process.env.VERCEL ? (await snapshot()).rows : localBookings();
}

export async function updateBookings(change: (rows: Booking[]) => Booking) {
  // The single local Next.js process performs the full update without yielding.
  if (!process.env.VERCEL) {
    mkdirSync(folder, {recursive: true});
    const rows = localBookings();
    const booking = change(rows);
    writeFileSync(file + '.tmp', JSON.stringify(rows));
    renameSync(file + '.tmp', file);
    return booking;
  }

  // Recheck capacity and status if another function won the write race.
  for (let attempt = 0; attempt < 4; attempt++) {
    const {rows, etag} = await snapshot();
    const booking = change(rows);
    try {
      await put(key, JSON.stringify(rows), {
        access: 'private', addRandomSuffix: false, contentType: 'application/json',
        ...(etag ? { ifMatch: etag, allowOverwrite: true } : { allowOverwrite: false }),
      });
      return booking;
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) continue;
      if (!etag && (await snapshot()).etag) continue;
      throw error;
    }
  }
  throw new Error('Concurrent writes. Try again.');
}
