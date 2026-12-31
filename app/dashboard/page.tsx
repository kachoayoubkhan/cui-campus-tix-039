import { getServerSession } from 'next-auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { catalogue } from '@/lib/api';
import { Reservations } from '@/components/reservations';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'My reservations' };

export default async function Dashboard({searchParams}: {searchParams: Promise<{event?: string}>}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/login');
  if (session.user.role !== 'student') redirect('/staff');
  const {data} = await catalogue(1, '', 100, (await headers()).get('x-correlation-id'));
  const selected = (await searchParams).event;
  return <Reservations events={data} username={session.user.name!} selected={selected}/>;
}
