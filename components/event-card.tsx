import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Clock3, MapPin } from 'lucide-react';
import { type EventInfo, clock, formatDate } from '@/lib/catalogue';

export function Availability({ seats }: {seats: number}) {
  return <span className={'badge ' + (seats === 0 ? 'sold' : seats < 5 ? 'low' : '')}>
    {seats === 0 ? 'Sold out' : seats === 1 ? '1 seat left' : seats + ' seats left'}
  </span>;
}

export function EventCard({event}: {event: EventInfo & {seatsAvailable?: number}}) {
  return <Link className="event-card group" href={'/resources/' + event.id} prefetch={false}>
    <div className="relative">
      <Image width={600} height={300} unoptimized src={'/art/' + event.art + '.svg'} alt="" className="w-full border-b-2 border-ink"/>
      <time dateTime={event.startsAt} className="date-tab">
        {formatDate(event.startsAt,{month:'short'})}
        <b>{formatDate(event.startsAt,{day:'2-digit'})}</b>
      </time>
    </div>
    <div className="p-5">
      <div className="flex justify-between gap-2 items-start">
        <h3 className="font-extrabold text-xl tracking-tight">{event.title}</h3>
        <ArrowUpRight className="shrink-0 group-hover:rotate-12" aria-hidden="true"/>
      </div>
      <div className="mt-3 flex gap-x-4 gap-y-1 flex-wrap text-sm text-muted font-medium">
        <span className="inline-flex gap-1.5 items-center"><Clock3 size={16}/>{clock(event.startsAt)}</span>
        <span className="inline-flex gap-1.5 items-center"><MapPin size={16}/>{event.venue}</span>
      </div>
      {event.seatsAvailable !== undefined && <div className="mt-4"><Availability seats={event.seatsAvailable}/></div>}
    </div>
  </Link>;
}
