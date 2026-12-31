'use client';

import { useState } from 'react';
import { Ticket } from 'lucide-react';
import { day, clock, type Resource } from '@/lib/catalogue';

type Props = {
  events: Resource[]; selected?: string; busy: boolean; error?: string; success: boolean;
  reserve: (id: string) => void; clear: () => void;
};
export function BookingForm({events, selected, busy, error, success, reserve, clear}: Props) {
  const [value, setValue] = useState(selected || '');
  const [invalid, setInvalid] = useState(false);
  const event = events.find(e => e.id === value);
  return <form className="panel bg-white min-w-0 p-6 grid gap-5 h-fit" onSubmit={e => {
    e.preventDefault();
    if (!event) { setInvalid(true); return; }
    reserve(event.id);
  }}>
    <h2 className="!text-2xl">Reserve a seat</h2>
    <label className="min-w-0">Event
      <select className="field text-sm" value={value} disabled={busy} aria-invalid={invalid}
        onChange={e => {setValue(e.target.value); setInvalid(false); clear();}}>
        <option value="">Choose an event</option>
        {events.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
      </select>
    </label>
    {event && <p className="text-sm text-muted">{day(event.startsAt)} at {clock(event.startsAt)} PKT<br/>{event.venue}
      <span className="block mt-1 text-ink font-bold">
        {event.seatsAvailable === 0 ? 'Sold out' : event.seatsAvailable === 1 ? '1 seat left' : event.seatsAvailable + ' seats left'}
      </span>
    </p>}
    <button className="button dark" disabled={busy}><Ticket size={19}/>{busy ? 'Reserving…' : 'Reserve seat'}</button>
    {(invalid || error) && <p role="alert" className="alert">{invalid ? 'Choose an event to reserve a seat.' : error}</p>}
    {success && <p role="status" className="font-bold text-emerald-800">Reservation sent for staff approval.</p>}
  </form>;
}
