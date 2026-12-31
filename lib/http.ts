import pino from 'pino';
import { NextRequest, NextResponse } from 'next/server';

const logger = pino({ base: undefined });
export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export function json(payload: unknown, status = 200) {
  return NextResponse.json(payload, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

export async function body(req: Request) {
  const data = await req.json().catch(() => null);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new ApiError(422, 'Provide a JSON object.');
  }
  return data as Record<string, unknown>;
}

export async function logged(req: NextRequest, run: () => Promise<Response>) {
  const correlationId = req.headers.get('x-correlation-id') || crypto.randomUUID();
  const log = logger.child({ correlationId, method: req.method, path: req.nextUrl.pathname });
  const start = Date.now();
  log.info('Request started');
  let response: Response;
  try {
    response = await run();
  } catch (error) {
    if (error instanceof ApiError) response = json({ message: error.message }, error.status);
    else {
      log.error({ kind: error instanceof Error ? error.name : 'unknown' }, 'Dependency error');
      response = json({ message: 'The booking service is unavailable. Try again shortly.' }, 503);
    }
  }
  log.info({ status: response.status, durationMs: Date.now() - start }, 'Request finished');
  return response;
}
