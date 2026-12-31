'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { nextSteps, day, clock, type Booking, type Resource, type Status } from '@/lib/catalogue';
import { BookingForm } from './booking-form';

type Props = {staff?: boolean; username: string; events: Resource[]; selected?: string};
type Change = {resourceId: string} | {id: string; status: Status};

async function request<T>(staff: boolean, change?: Change): Promise<T> {
  const response = await fetch('/api/reservations' + (staff ? '?scope=staff' : ''), {
    method: !change ? 'GET' : staff ? 'PATCH' : 'POST',
    headers: {'Content-Type':'application/json'}, body: JSON.stringify(change), cache: 'no-store',
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || result.error?.message || 'Try again shortly.');
  return result.data;
}

export function Reservations(props: Props) {
  const [client] = useState(() => new QueryClient());
  return <QueryClientProvider client={client}><Board {...props}/></QueryClientProvider>;
}

function Board({ staff = false, username, events, selected }: Props) {
  const client = useQueryClient();
  const router = useRouter();
  const key = ['reservations', username, staff];
  const list = useQuery({ queryKey: key, queryFn: () => request<Booking[]>(staff), retry: 1 });
  const action = useMutation({
    mutationFn: (change: Change) => request<Booking>(staff, change),
    onMutate: async change => {
      await client.cancelQueries({queryKey: key});
      const previous = client.getQueryData<Booking[]>(key) ?? [];
      if ('resourceId' in change) {
        const optimistic: Booking = { ...change, student: username, id: 'saving', status: 'pending',
          createdAt: new Date().toISOString() };
        client.setQueryData(key, [optimistic, ...previous]);
      }
      return {previous};
    },
    onError: (_error, _change, context) => {
      if (context) client.setQueryData(key, context.previous);
    },
    onSuccess: saved => {
      client.setQueryData<Booking[]>(key, rows => rows?.map(b =>
        b.id === 'saving' || b.id === saved.id ? saved : b));
    },
    onSettled: () => {
      router.refresh();
      return client.invalidateQueries({queryKey: key});
    },
  });

  return <>
    <div className="page-head">
      <h1>{staff ? 'Staff desk' : 'My reservations'}</h1>
      <span className="font-bold">Signed in as {username}</span>
    </div>
    <div className={'grid gap-8 mt-9 ' + (!staff ? 'lg:grid-cols-[minmax(0,360px)_1fr]' : '')}>
      {!staff && <BookingForm events={events} selected={selected}
        clear={action.reset} busy={action.isPending || list.isPending || list.isError}
        reserve={resourceId => action.mutate({resourceId})}
        error={action.error?.message} success={action.isSuccess}/>}
      <section aria-label="Reservations" className="min-w-0">
        <h2 className="!text-2xl mb-5">{staff ? 'All reservations' : 'Your events'}</h2>
        {staff && action.error && <p className="alert" role="alert">{action.error.message}</p>}
        {list.isPending ? <p role="status">Loading reservations…</p> : list.isError ?
          <div role="alert" className="alert">Couldn’t load reservations. {list.error.message}{' '}
            <button onClick={() => list.refetch()} className="underline">Retry</button>
          </div> : list.data.length === 0 ?
          <div className="border-2 border-dashed border-ink/25 p-8 rounded-2xl">
            <p className="font-bold">No reservations yet.</p>
            {!staff && <Link href="/resources" className="text-link mt-3">Browse campus events</Link>}
          </div> :
          <ul aria-live="polite" className="grid gap-4">
            {list.data.map(booking => {
              const event = events.find(e => booking.resourceId === e.id);
              return <li key={booking.id} className="reservation">
                {event && <Image unoptimized width={104} height={60} alt="" className="rounded-lg hidden sm:block" src={'/art/' + event.art + '.svg'}/>}
                <div className="flex-1 min-w-36">
                  <h3 className="font-extrabold text-lg">{event?.title || 'Campus event'}</h3>
                  {event && <p className="text-sm text-muted">{day(event.startsAt)} at {clock(event.startsAt)} · {event.venue}</p>}
                  {staff && <p className="text-sm font-semibold mt-1">{booking.student}</p>}
                </div>
                <span className={'badge capitalize ' + (booking.status === 'pending' ? 'low' : booking.status === 'cancelled' ? 'sold' : '')}>
                  {booking.id === 'saving' ? 'Saving…' : booking.status}
                </span>
                {staff && nextSteps[booking.status].map(status =>
                  <button className="button small" disabled={action.isPending} key={status}
                    onClick={() => action.mutate({id: booking.id, status})}>
                    {status === 'confirmed' ? 'Confirm' : status === 'completed' ? 'Complete' : 'Cancel'}
                  </button>)}
              </li>;
            })}
          </ul>}
      </section>
    </div>
  </>;
}
