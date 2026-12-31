import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MoveRight } from 'lucide-react';
import { EventCard } from '@/components/event-card';
import { events } from '@/lib/catalogue';

export default function Home() {
  return <>
    <section className="hero">
      <div className="hero-copy">
        <h1>Find your next<br/>campus event.</h1>
        <p>Discover talks, workshops and more at COMSATS. Reserve your seat in a few clicks.</p>
        <Link href="/resources" className="button dark">Explore events <ArrowRight size={20}/></Link>
      </div>
      <Image priority unoptimized width={560} height={415} src="/art/ticket.svg" className="hero-art" alt=""/>
    </section>
    <section aria-labelledby="upcoming">
      <div className="flex justify-between gap-3 items-center mb-6 mt-12">
        <h2 id="upcoming">Coming up</h2>
        <Link className="text-link" href="/resources">All events <MoveRight size={20}/></Link>
      </div>
      <div className="grid-cards">{events.slice(0,3).map(e => <EventCard event={e} key={e.id}/>)}</div>
    </section>
  </>;
}
