'use client';

export default function ErrorPage({reset}: {reset: () => void}) {
  return <div className="page-head !block text-center" role="alert">
    <h1>Couldn’t load this page</h1>
    <p className="my-5">The booking service may be temporarily unavailable.</p>
    <button className="button dark" onClick={reset}>Try again</button>
  </div>;
}
