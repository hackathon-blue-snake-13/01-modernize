import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createAccountServer } from '../src/modernized-accounting/server.js';

test('web API exposes a shared in-memory account and validates submissions', async t => {
  const server = createAccountServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const getAccount = async () => (await fetch(`${base}/api/account`)).json();
  const transact = (body, extra = {}) => fetch(`${base}/api/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...extra },
    body: JSON.stringify(body)
  });
  assert.deepEqual(await getAccount(), { balance: '001000.00', transactions: [] });
  let response = await transact({ operation: 'credit', amount: '10.05' });
  assert.equal(response.status, 200);
  let details = await response.json();
  assert.equal(details.balance, '001010.05');
  assert.equal(details.transactions.length, 1);
  assert.equal(details.transactions[0].operation, 'credit');
  response = await transact({ operation: 'debit', amount: '5' });
  details = await response.json();
  assert.equal(details.balance, '001005.05');
  assert.equal(details.transactions[1].operation, 'debit');
  response = await transact({ operation: 'debit', amount: '1010.06' });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /Insufficient funds/);
  response = await transact({ operation: 'delete', amount: '1' });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /Invalid operation/);
  response = await transact(null);
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /Invalid transaction/);
  response = await transact({ operation: 'debit', amount: '5' }, { Origin: 'http://example.com' });
  assert.equal(response.status, 403);
  response = await fetch(`${base}/api/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: 'x'.repeat(1025)
  });
  assert.equal(response.status, 413);
  details = await getAccount();
  assert.equal(details.balance, '001005.05');
  assert.equal(details.transactions.length, 2);
  assert.equal((await fetch(base)).status, 200);
  assert.equal((await fetch(`${base}/missing`)).status, 404);
});

test('terminal confirms transactions and preserves the menu flow', async () => {
  const child = spawn(process.execPath, ['src/modernized-accounting/cli.js'], { stdio: ['pipe', 'pipe', 'pipe'] });
  let output = '';
  child.stdout.setEncoding('utf8').on('data', chunk => { output += chunk; });
  child.stderr.setEncoding('utf8').on('data', chunk => { output += chunk; });
  child.stdin.end('5\n1\n2\n50.25\nno\n1\n2\n50.25\nyes\n3\n5\nyes\n3\n1050.26\nyes\n5\n1\n4\n');
  const [code] = await once(child, 'close');
  assert.equal(code, 0);
  assert.match(output, /Transaction cancelled/);
  assert.match(output, /No transactions yet/);
  assert.match(output, /Amount credited\. New balance: 001050\.25/);
  assert.match(output, /credit \| \+000050\.25 \| 001050\.25/);
  assert.match(output, /debit \| -000005\.00 \| 001045\.25/);
  assert.match(output, /Insufficient funds/);
  assert.match(output, /Current balance: 001045\.25/);
  assert.match(output, /Exiting the program/);
});
