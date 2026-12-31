import type { PageData, Resource } from './catalogue';

export function api(path: string, init: RequestInit = {}, correlationId?: string | null) {
  const base = process.env.API_BASE_URL?.trim().replace(/\/+$/, '');
  if (!base) throw new Error('API_BASE_URL is missing');
  const headers = new Headers(init.headers);
  if (correlationId) headers.set('x-correlation-id', correlationId);
  return fetch(base + path, {
    cache: 'no-store', signal: AbortSignal.timeout(10000), ...init, headers,
  });
}

export async function catalogue(page: number, query: string, limit: number, id: string | null) {
  const params = new URLSearchParams({ page: String(page), q: query, limit: String(limit) });
  const response = await api('/resources?' + params, {}, id);
  if (!response.ok) throw new Error('Could not load events');
  return response.json() as Promise<PageData>;
}

export async function lookup(id: string): Promise<Resource | null> {
  if (!/^[a-zA-Z0-9-]+$/.test(id)) return null;
  const response = await api('/resources/' + id, { cache: 'force-cache', next: {revalidate: 60} });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Event unavailable');
  return (await response.json()).data;
}
