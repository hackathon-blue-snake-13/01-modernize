const CAPACITY = 100_000_000;

export class AccountError extends Error {}

export function parseAmount(value) {
  if (typeof value !== 'string' || !/^\d{1,6}(?:\.\d{1,2})?$/.test(value)) {
    throw new AccountError('Enter an amount from 0.00 to 999999.99 with at most two decimal places.');
  }
  const [whole, fraction = ''] = value.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

export function formatBalance(cents) {
  return `${Math.floor(cents / 100).toString().padStart(6, '0')}.${(cents % 100).toString().padStart(2, '0')}`;
}

export function createAccount() {
  let balance = 100_000;
  const transactions = [];

  return {
    balance() {
      return formatBalance(balance);
    },
    transactions() {
      return transactions.map(transaction => ({ ...transaction }));
    },
    transact(operation, amount) {
      if (operation !== 'credit' && operation !== 'debit') {
        throw new AccountError('Invalid operation.');
      }
      const cents = parseAmount(amount);
      if (operation === 'debit' && cents > balance) {
        throw new AccountError('Insufficient funds for this debit.');
      }
      const nextBalance = operation === 'credit' ? (balance + cents) % CAPACITY : balance - cents;
      const newBalance = formatBalance(nextBalance);
      transactions.push({
        operation,
        amount: formatBalance(cents),
        balance: newBalance,
        timestamp: new Date().toISOString()
      });
      balance = nextBalance;
      return newBalance;
    }
  };
}
