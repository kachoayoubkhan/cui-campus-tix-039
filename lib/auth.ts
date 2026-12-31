import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { api } from './api';

export const authOptions: NextAuthOptions = {
  providers: [CredentialsProvider({
    name: 'Campus account',
    credentials: { username: { type: 'text' }, password: { type: 'password' } },
    async authorize(credentials, req) {
      if (!credentials?.username || !credentials.password) return null;
      const response = await api('/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: credentials.username.trim(), password: credentials.password }),
      }, req.headers?.['x-correlation-id']);
      if (!response.ok) return null;
      const {user, accessToken} = await response.json();
      if (!user?.username || !['staff', 'student'].includes(user.role) || !accessToken) return null;
      return { id: user.username, name: user.username, role: user.role, accessToken };
    },
  })],
  pages: {signIn: '/login'},
  session: {strategy: 'jwt', maxAge: 7200},
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.role = token.role;
      return session;
    },
  },
};
