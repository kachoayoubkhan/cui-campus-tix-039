import { headers } from 'next/headers';
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react';
import Link from 'next/link';
import { EventCard } from '@/components/event-card';
import { catalogue } from '@/lib/api';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Events' };

type Props = {searchParams: Promise<{q?: string; page?: string}>};
export default async function Resources({searchParams}: Props) {
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q.trim().slice(0,120) : '';
  const page = Math.max(1, Math.min(100000, Math.trunc(Number(params.page)) || 1));
  const {data, meta} = await catalogue(page, q, 6, (await headers()).get('x-correlation-id'));
  const link = (p: number) => '/resources?' + new URLSearchParams({page:String(p),q});
  return <>
    <section className="page-head">
      <h1>Campus events</h1>
      <form className="search" action="/resources" method="get">
        <Search size={20} aria-hidden="true"/>
        <input type="search" name="q" aria-label="Search events" placeholder="Search by event or venue" maxLength={120} defaultValue={q} key={q}/>
        <button className="button dark small">Search</button>
      </form>
    </section>
    <div className="mt-8 mb-5 flex flex-wrap gap-3 items-center">
      <h2 className="!text-2xl">{meta.total} {meta.total === 1 ? 'event' : 'events'}{q && ' for “' + q + '”'}</h2>
      {q && <Link href="/resources" className="text-link"><X size={16}/> Clear search</Link>}
    </div>
    <div className="grid-cards">{data.map(e => <EventCard event={e} key={e.id}/>)}</div>
    {!data.length && <p>Try a different search or <Link className="underline" href="/resources">see all events</Link>.</p>}
    {meta.totalPages > 1 && data.length > 0 && <nav aria-label="Pagination" className="flex items-center justify-center gap-5 mt-9">
      {page > 1 && <Link className="button small" href={link(page-1)}><ArrowLeft size={16}/> Previous</Link>}
      <span className="font-semibold">Page {page} of {meta.totalPages}</span>
      {page < meta.totalPages && <Link className="button small" href={link(page+1)}>Next <ArrowRight size={16}/></Link>}
    </nav>}
  </>;
}
