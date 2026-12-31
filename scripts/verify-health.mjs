import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const execute = promisify(execFile);
const id = 'exam-FA23-BCS-039';
const health = [];
mkdirSync('evidence', {recursive: true});

async function check(port, healthy) {
  const origin = 'http://127.0.0.1:' + port;
  const url = origin + '/api/health';
  const server = spawn(process.execPath, [
    'node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port),
  ], {
    env: {...process.env, NEXTAUTH_URL: origin, NEXTAUTH_SECRET: randomUUID(),
      API_BASE_URL: healthy ? origin + '/api/v1' : 'http://127.0.0.1:1/api/v1',
      BOOKING_TEST_ID: randomUUID(), NEXT_TELEMETRY_DISABLED: '1'},
    stdio: ['ignore','pipe','pipe'],
  });
  let output = '';
  server.stdout.on('data', chunk => { output += chunk; });
  server.stderr.on('data', chunk => { output += chunk; });
  try {
    for (let i = 0; i < 100 && !output.includes('Ready in'); i++) {
      if (server.exitCode !== null) throw new Error(output);
      await delay(150);
    }
    assert.match(output, /Ready in/);
    const {stdout} = await execute('curl', ['-sS', '-i', '-H', 'x-correlation-id: ' + id, url]);
    const [headers, data] = stdout.split(/\r?\n\r?\n/);
    const result = JSON.parse(data);
    const status = Number(headers.split(' ')[1]);
    assert.equal(status, healthy ? 200 : 503);
    assert.equal(result.dependencies.api, healthy ? 'up' : 'down');
    assert.ok(result.timestamp && typeof result.uptime === 'number');
    assert.ok(headers.toLowerCase().includes('x-correlation-id: ' + id.toLowerCase()));
    health.push({status, ...result});
    console.log(status, result);
    if (healthy) {
      await delay(250);
      const lines = output.split(/\r?\n/).filter(line => line.startsWith('{') && line.includes(id));
      assert.ok(lines.filter(line => JSON.parse(line).path === '/api/health').length >= 2);
      const command = 'curl -i -H "x-correlation-id: ' + id + '" ' + url;
      const evidence = [command, stdout, '', 'Pino', ...lines, ''].join('\n');
      writeFileSync('evidence/logs.txt', evidence);
    }
  } finally {
    if (server.exitCode === null) {
      const closed = once(server, 'exit');
      server.kill();
      await closed;
    }
  }
}

await check(3221, true);
await check(3222, false);
writeFileSync('evidence/health.json', JSON.stringify(health, null, 2) + '\n');
