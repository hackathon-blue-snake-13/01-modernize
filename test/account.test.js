import test from 'node:test';
import assert from 'node:assert/strict';
import { createAccount, parseAmount } from '../src/modernized-accounting/account.js';

test('preserves balance, credit, exact debit and insufficient funds', () => {
  const account = createAccount();
  assert.equal(account.balance(), '001000.00');
  assert.equal(account.transact('credit', '50.25'), '001050.25');
  assert.equal(account.transact('debit', '1050.25'), '000000.00');
  assert.throws(() => account.transact('debit', '0.01'), /Insufficient funds/);
  assert.equal(account.balance(), '000000.00');
  assert.equal(account.transact('credit', '0'), '000000.00');
  assert.equal(createAccount().balance(), '001000.00');
});

test('keeps COBOL balance capacity and validates transactions without mutation', () => {
  const account = createAccount();
  for (let i = 0; i < 10; i++) account.transact('credit', '99999.99');
  assert.equal(account.balance(), '000999.90');
  const secondAccount = createAccount();
  assert.equal(secondAccount.transact('credit', '999999.99'), '000999.99');
  for (const value of ['', '-1', '1.001', '1000000', 'NaN', 1]) {
    assert.throws(() => parseAmount(value), /Enter an amount/);
  }
  assert.throws(() => account.transact('delete', '1'), /Invalid operation/);
  assert.equal(account.balance(), '000999.90');
});

test('records only successful transactions and keeps ledger isolated per account', () => {
  const account = createAccount();
  assert.deepEqual(account.transactions(), []);
  account.transact('credit', '10.5');
  account.transact('debit', '5');
  assert.throws(() => account.transact('debit', '5000'), /Insufficient funds/);
  assert.throws(() => account.transact('credit', '-1'), /Enter an amount/);
  const entries = account.transactions();
  assert.equal(entries.length, 2);
  assert.deepEqual(
    entries.map(({ operation, amount, balance }) => ({ operation, amount, balance })),
    [
      { operation: 'credit', amount: '000010.50', balance: '001010.50' },
      { operation: 'debit', amount: '000005.00', balance: '001005.50' }
    ]
  );
  assert.ok(!Number.isNaN(Date.parse(entries[0].timestamp)));
  entries[0].amount = 'changed';
  assert.equal(account.transactions()[0].amount, '000010.50');
  assert.deepEqual(createAccount().transactions(), []);
});
