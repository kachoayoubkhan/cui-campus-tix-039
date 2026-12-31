'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SessionProvider, signOut, useSession } from 'next-auth/react';
import { LogOut, UserRound } from 'lucide-react';

function AccountNav() {
  const {data} = useSession();
  const path = usePathname();
  const staff = data?.user.role === 'staff';
  const links = [['/', 'Home'], ['/resources', 'Events'], staff ? ['/staff', 'Staff desk'] : ['/dashboard', 'My reservations']];
  return <>
    <nav className="primary-nav flex items-center font-bold" aria-label="Main">
      {links.map(([href, label]) => <Link key={href} href={href}
        aria-current={path === href || path.startsWith(href + '/') ? 'page' : undefined}>{label}</Link>)}
    </nav>
    {data ? <button className="button small" onClick={() => signOut({callbackUrl: '/'})}>
      <LogOut size={17}/>Sign out</button>
    : <Link className="button small" href="/login"><UserRound size={17} strokeWidth={2.4}/>Sign in</Link>}
  </>;
}

export function Navigation() {
  return <SessionProvider><AccountNav/></SessionProvider>;
}
