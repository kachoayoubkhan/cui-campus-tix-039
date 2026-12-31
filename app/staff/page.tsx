import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { authOptions } from '@/lib/auth';
import { catalogue } from '@/lib/api';
import { Reservations } from '@/components/reservations';

export const dynamic = 'force-dynamic';
export const metadata = {title: 'Staff desk'};

export default async function Staff() {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/login');
  if (session.user.role !== 'staff') redirect('/dashboard');
  const {data} = await catalogue(1, '', 100, (await headers()).get('x-correlation-id'));
  return <Reservations staff events={data} username={session.user.name!}/>;
}
