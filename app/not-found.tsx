import Link from 'next/link';
export default function Missing() {
  return <div className="page-head !block text-center">
    <p className="font-extrabold text-2xl mb-4">404</p>
    <h1>We couldn’t find this page</h1>
    <p className="my-5">Check the address or look for an event in the catalogue.</p>
    <Link href="/resources" className="button dark">Explore events</Link>
  </div>;
}
