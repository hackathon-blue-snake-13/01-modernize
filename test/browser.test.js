import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

test('browser ledger and custom dialogs handle cancellation, errors and successful transactions', async () => {
  const handlers = {};
  const controls = [{}, {}, {}];
  const createElement = () => ({
    children: [],
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; }
  });
  const dialog = () => ({
    addEventListener(event, handler) { this.handler = handler; },
    showModal() { this.open = true; },
    close(value = '') {
      this.open = false;
      this.returnValue = value;
      const handler = this.handler;
      this.handler = undefined;
      if (handler) handler();
    }
  });
  const elements = {
    '#transaction': {
      querySelectorAll: () => controls,
      addEventListener: (event, handler) => { handlers[event] = handler; },
      reset() { this.resetCalled = true; }
    },
    '#balance': createElement(),
    '#refresh': { addEventListener: (event, handler) => { handlers.refresh = handler; } },
    '#loading': {},
    '#message': {},
    '#ledger': {},
    '#ledger-entries': createElement(),
    '#empty-ledger': {},
    '#confirmation': dialog(),
    '#confirmation-text': {},
    '#notice': dialog(),
    '#notice-title': {},
    '#notice-text': {},
    '#operation': { value: 'credit' },
    '#amount': { value: '10.00' }
  };
  let resolveFetch;
  let rejectFetch;
  let calls = 0;
  const fetch = () => {
    calls++;
    return new Promise((resolve, reject) => {
      resolveFetch = resolve;
      rejectFetch = reject;
    });
  };
  const source = await readFile(new URL('../src/modernized-accounting/public/app.js', import.meta.url), 'utf8');
  runInNewContext(source, {
    document: { querySelector: selector => elements[selector], createElement },
    fetch
  });
  assert.equal(elements['#loading'].hidden, false);
  assert.ok(controls.every(control => control.disabled));
  resolveFetch({ ok: true, json: async () => ({ balance: '001000.00', transactions: [] }) });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(elements['#balance'].textContent, '001000.00');
  assert.equal(elements['#empty-ledger'].hidden, false);
  assert.equal(elements['#loading'].hidden, true);

  const cancelled = handlers.submit({ preventDefault() {} });
  assert.equal(elements['#confirmation'].open, true);
  elements['#confirmation'].close('cancel');
  await cancelled;
  assert.equal(calls, 1);
  assert.equal(elements['#message'].textContent, 'Transaction cancelled.');

  const failed = handlers.submit({ preventDefault() {} });
  elements['#confirmation'].close('confirm');
  await Promise.resolve();
  assert.equal(elements['#loading'].hidden, false);
  assert.ok(controls.every(control => control.disabled));
  resolveFetch({ ok: false, status: 400, json: async () => ({ error: 'Insufficient funds for this debit.' }) });
  await failed;
  assert.equal(elements['#notice'].open, true);
  assert.match(elements['#notice-text'].textContent, /Insufficient funds/);
  assert.equal(elements['#loading'].hidden, true);
  assert.ok(controls.every(control => !control.disabled));
  assert.doesNotMatch(elements['#notice-text'].textContent, /may have been processed/);
  elements['#notice'].close();

  const interrupted = handlers.submit({ preventDefault() {} });
  elements['#confirmation'].close('confirm');
  await Promise.resolve();
  rejectFetch(new Error('Connection lost'));
  await interrupted;
  assert.match(elements['#notice-text'].textContent, /may have been processed/);
  assert.match(elements['#notice-text'].textContent, /Refresh and review the ledger before retrying/);
  assert.equal(elements['#loading'].hidden, true);
  elements['#notice'].close();

  const serverError = handlers.submit({ preventDefault() {} });
  elements['#confirmation'].close('confirm');
  await Promise.resolve();
  resolveFetch({ ok: false, status: 500, json: async () => ({ error: 'Server error' }) });
  await serverError;
  assert.match(elements['#notice-text'].textContent, /may have been processed/);
  elements['#notice'].close();

  const unreadableResponse = handlers.submit({ preventDefault() {} });
  elements['#confirmation'].close('confirm');
  await Promise.resolve();
  resolveFetch({ ok: true, status: 200, json: async () => { throw new Error('Invalid response'); } });
  await unreadableResponse;
  assert.match(elements['#notice-text'].textContent, /may have been processed/);
  elements['#notice'].close();

  const successful = handlers.submit({ preventDefault() {} });
  elements['#confirmation'].close('confirm');
  await Promise.resolve();
  const transactions = [
    { timestamp: '2026-01-01T00:00:00.000Z', operation: 'credit', amount: '000010.00', balance: '001010.00' },
    { timestamp: '2026-01-02T00:00:00.000Z', operation: 'debit', amount: '000002.00', balance: '001008.00' }
  ];
  resolveFetch({ ok: true, json: async () => ({ balance: '001008.00', transactions }) });
  await successful;
  assert.equal(elements['#balance'].textContent, '001008.00');
  assert.equal(elements['#notice-title'].textContent, 'Transaction complete');
  assert.equal(elements['#transaction'].resetCalled, true);
  assert.equal(elements['#ledger'].hidden, false);
  const rows = elements['#ledger-entries'].children;
  assert.equal(rows[0].children[1].textContent, 'Debit');
  assert.equal(rows[0].children[2].className, 'debit');
  assert.equal(rows[0].children[2].textContent, '-2.00');
  assert.equal(rows[1].children[1].textContent, 'Credit');
  assert.equal(rows[1].children[2].className, 'credit');
  assert.equal(rows[1].children[2].textContent, '+10.00');
});
