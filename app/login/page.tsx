import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import { authOptions } from '@/lib/auth';
import { LoginForm } from '@/components/login-form';

export const metadata = {title: 'Sign in'};
export default async function Login({searchParams}: {searchParams: Promise<{callbackUrl?: string}>}) {
  const session = await getServerSession(authOptions);
  if (session) redirect(session.user.role === 'staff' ? '/staff' : '/dashboard');
  const {callbackUrl} = await searchParams;
  const destination = typeof callbackUrl === 'string' && /^\/dashboard(\?event=[\w-]+)?$/.test(callbackUrl)
    ? callbackUrl : '/dashboard';
  return <section className="panel mt-6 grid md:grid-cols-2 overflow-hidden bg-white">
    <div className="bg-sun hidden md:grid place-items-center p-8 border-r-2 border-ink">
      <Image unoptimized src="/art/ticket.svg" width={560} height={415} alt=""/>
    </div>
    <div className="p-7 lg:p-14">
      <h1>Sign in</h1>
      <p className="text-muted mt-3 mb-6">Use your campus account to manage reservations.</p>
      <LoginForm destination={destination}/>
      <details className="mt-6 text-sm text-muted">
        <summary className="font-bold cursor-pointer">Lab demo accounts</summary>
        <p className="mt-2">Sign in as <b>student1</b> or <b>staff1</b> with password <b>pass1234</b>.</p>
      </details>
    </div>
  </section>;
}
