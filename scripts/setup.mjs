import { writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

try {
  const origin = 'http://localhost:3000';
  writeFileSync('.env.local', [
    'NEXTAUTH_URL=' + origin,
    'API_BASE_URL=' + origin + '/api/v1',
    'NEXTAUTH_SECRET=' + randomBytes(32).toString('hex'),
    '',
  ].join('\n'), { flag: 'wx', mode: 0o600 });
  console.log('Created .env.local for port 3000');
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  console.log('Keeping existing .env.local');
}
