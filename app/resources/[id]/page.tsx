import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarDays, MapPin, Ticket } from 'lucide-react';
import { lookup } from '@/lib/api';
import { clock, formatDate } from '@/lib/catalogue';
import { Availability } from '@/components/event-card';

export const revalidate = 60;
export function generateStaticParams() { return []; }

export default async function Detail({params}: {params: Promise<{id:string}>}) {
  const event = await lookup((await params).id);
  if (!event) notFound();
  return <>
    <Link className="text-link mt-6 mb-7" href="/resources"><ArrowLeft size={18}/>All events</Link>
    <article className="grid md:grid-cols-2 items-start gap-8 lg:gap-14">
      <Image priority unoptimized width={600} height={300} className="panel w-full" alt="" src={'/art/' + event.art + '.svg'}/>
      <div>
        <Availability seats={event.seatsAvailable}/>
        <h1 className="mt-4 mb-6">{event.title}</h1>
        <p className="flex gap-3 font-semibold"><CalendarDays size={22}/>{formatDate(event.startsAt,{dateStyle:'full'})} at {clock(event.startsAt)} PKT</p>
        <p className="flex gap-3 font-semibold mt-3"><MapPin size={22}/>{event.venue}</p>
        <p className="my-7 text-muted leading-relaxed text-lg">{event.description}</p>
        <Link className="button dark" href={event.seatsAvailable ? '/dashboard?event=' + event.id : '/resources'}>
          <Ticket size={20}/>{event.seatsAvailable ? 'Reserve a seat' : 'Find another event'}
        </Link>
      </div>
    </article>
  </>;
}
