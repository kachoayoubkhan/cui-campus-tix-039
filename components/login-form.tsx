'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { signIn, getSession } from 'next-auth/react';

export function LoginForm({destination}: {destination: string}) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      const response = await signIn('credentials', {
        username: values.get('username'), password: values.get('password'), redirect: false,
      });
      if (!response?.ok || response.error) {
        setError('Check your username and password and try again.');
        setBusy(false);
        return;
      }
      const session = await getSession();
      window.location.assign(session?.user.role === 'staff' ? '/staff' : destination);
    } catch {
      setError('Unable to sign in right now. Please try again.');
      setBusy(false);
    }
  }

  return <form method="post" onSubmit={submit} className="grid gap-5">
    <label>Username<input disabled={!ready} className="field" name="username" autoComplete="username" required/></label>
    <label>Password<input disabled={!ready} className="field" type="password" name="password" autoComplete="current-password" required/></label>
    {error && <p role="alert" className="alert">{error}</p>}
    <button className="button dark" disabled={!ready || busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
  </form>;
}
