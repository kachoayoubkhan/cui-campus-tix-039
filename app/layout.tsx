import '@fontsource-variable/dm-sans';
import './globals.css';
import Link from 'next/link';
import { Navigation } from '@/components/navigation';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {default: 'CampusTix | CUI events', template: '%s | CampusTix'},
  description: 'Find events and reserve seats at COMSATS University Islamabad.',
};

export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="en"><body className="min-h-screen flex flex-col">
    <a className="sr-only focus:not-sr-only" href="#content">Skip to content</a>
    <header className="wrap flex flex-wrap items-center justify-between gap-4 py-6">
      <Link href="/" className="logo flex items-center gap-2">
        <svg width="42" height="38" viewBox="0 0 48 42" fill="none" aria-hidden="true">
          <g transform="rotate(-19 24 21)">
            <path d="M4 7h40v9a5 5 0 0 0 0 10v9H4v-9a5 5 0 0 0 0-10Z" fill="#ff7056" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/>
            <path d="m21 11 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1ZM34 11h2v5h-2zm0 8h2v5h-2zm0 8h2v5h-2z" fill="currentColor"/>
          </g>
        </svg>CampusTix
      </Link>
      <Navigation/>
    </header>
    <main id="content" className="wrap flex-1 pb-16">{children}</main>
    <footer className="border-t border-ink/20">
      <div className="wrap flex flex-wrap justify-between gap-2 py-6 text-sm font-semibold">
        <span>COMSATS University Islamabad</span>
        <span>Kacho Ayoub Khan <span className="ml-3 font-medium">FA23-BCS-039</span></span>
      </div>
    </footer>
  </body></html>;
}
