import { NextRequest } from 'next/server';
import { api } from '@/lib/api';
import { json, logged } from '@/lib/http';

export const dynamic = 'force-dynamic';

export function GET(req: NextRequest) {
  return logged(req, async () => {
    let up = false;
    try {
      const response = await api('/resources?page=1&limit=1', {
        signal: AbortSignal.timeout(5000),
      }, req.headers.get('x-correlation-id'));
      up = response.ok && Array.isArray((await response.json()).data);
    } catch {
      up = false;
    }
    return json({
      status: up ? 'healthy' : 'unhealthy',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      dependencies: { api: up ? 'up' : 'down' },
    }, up ? 200 : 503);
  });
}
