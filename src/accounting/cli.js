import { createInterface } from 'node:readline';
import { stdin, stdout } from 'node:process';
import { AccountError, createAccount, parseAmount } from './account.js';

const account = createAccount();
const lines = createInterface({ input: stdin, crlfDelay: Infinity });
const input = lines[Symbol.asyncIterator]();

async function prompt(message) {
  stdout.write(message);
  const result = await input.next();
  return result.done ? null : result.value.trim();
}

try {
  while (true) {
    console.log('--------------------------------\nAccount Management System\n1. View Balance\n2. Credit Account\n3. Debit Account\n4. Exit\n5. View Transactions\n--------------------------------');
    const choice = await prompt('Enter your choice (1-5): ');
    if (choice === null || choice === '4') break;
    if (choice === '1') {
      console.log(`Current balance: ${account.balance()}`);
      continue;
    }
    if (choice === '5') {
      const transactions = account.transactions();
      if (transactions.length === 0) {
        console.log('No transactions yet.');
      } else {
        console.log('Date | Operation | Amount | Balance');
        for (const transaction of transactions.reverse()) {
          const sign = transaction.operation === 'credit' ? '+' : '-';
          console.log(`${transaction.timestamp} | ${transaction.operation} | ${sign}${transaction.amount} | ${transaction.balance}`);
        }
      }
      continue;
    }
    if (choice !== '2' && choice !== '3') {
      console.log('Invalid choice, please select 1-5.');
      continue;
    }

    const operation = choice === '2' ? 'credit' : 'debit';
    const amount = await prompt(`Enter ${operation} amount: `);
    if (amount === null) break;
    try {
      parseAmount(amount);
      const confirmation = await prompt(`Confirm ${operation} of ${amount}? (yes/no): `);
      if (confirmation === null) break;
      if (confirmation.toLowerCase() !== 'yes') {
        console.log('Transaction cancelled.');
        continue;
      }
      const balance = account.transact(operation, amount);
      console.log(`Amount ${operation === 'credit' ? 'credited' : 'debited'}. New balance: ${balance}`);
    } catch (error) {
      if (!(error instanceof AccountError)) throw error;
      console.error(error.message);
    }
  }
} finally {
  lines.close();
}
console.log('Exiting the program. Goodbye!');
