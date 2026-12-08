const form = document.querySelector('#transaction');
const balance = document.querySelector('#balance');
const refresh = document.querySelector('#refresh');
const loading = document.querySelector('#loading');
const message = document.querySelector('#message');
const ledger = document.querySelector('#ledger');
const ledgerEntries = document.querySelector('#ledger-entries');
const emptyLedger = document.querySelector('#empty-ledger');
const confirmation = document.querySelector('#confirmation');
const notice = document.querySelector('#notice');

function showNotice(title, text) {
  document.querySelector('#notice-title').textContent = title;
  document.querySelector('#notice-text').textContent = text;
  notice.showModal();
}

function confirmTransaction(operation, amount) {
  document.querySelector('#confirmation-text').textContent = `Confirm ${operation} of ${amount}?`;
  confirmation.returnValue = '';
  return new Promise(resolve => {
    confirmation.addEventListener('close', () => resolve(confirmation.returnValue === 'confirm'), { once: true });
    confirmation.showModal();
  });
}

function renderAccount(data) {
  balance.textContent = data.balance;
  ledgerEntries.replaceChildren();
  ledger.hidden = data.transactions.length === 0;
  emptyLedger.hidden = data.transactions.length !== 0;
  for (const transaction of [...data.transactions].reverse()) {
    const row = document.createElement('tr');
    const date = document.createElement('td');
    const type = document.createElement('td');
    const amount = document.createElement('td');
    const runningBalance = document.createElement('td');
    date.textContent = new Date(transaction.timestamp).toLocaleString();
    type.textContent = transaction.operation === 'credit' ? 'Credit' : 'Debit';
    amount.className = transaction.operation;
    amount.textContent = `${transaction.operation === 'credit' ? '+' : '-'}${Number(transaction.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    runningBalance.textContent = Number(transaction.balance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    row.append(date, type, amount, runningBalance);
    ledgerEntries.append(row);
  }
}

async function request(path, options) {
  loading.hidden = false;
  form.querySelectorAll('input, select, button').forEach(element => { element.disabled = true; });
  refresh.disabled = true;
  message.textContent = '';
  let response;
  try {
    response = await fetch(path, options);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Request failed.');
    renderAccount(data);
    return true;
  } catch (error) {
    const uncertain = options?.method === 'POST' && (!response || response.ok || response.status >= 500);
    const detail = uncertain
      ? `${error.message} The transaction may have been processed. Refresh and review the ledger before retrying.`
      : error.message;
    showNotice('Unable to complete request', detail);
    return false;
  } finally {
    loading.hidden = true;
    form.querySelectorAll('input, select, button').forEach(element => { element.disabled = false; });
    refresh.disabled = false;
  }
}

refresh.addEventListener('click', () => request('/api/account'));
form.addEventListener('submit', async event => {
  event.preventDefault();
  const operation = document.querySelector('#operation').value;
  const amount = document.querySelector('#amount').value.trim();
  if (!await confirmTransaction(operation, amount)) {
    message.textContent = 'Transaction cancelled.';
    return;
  }
  const success = await request('/api/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ operation, amount })
  });
  if (success) {
    form.reset();
    showNotice('Transaction complete', `Amount ${operation === 'credit' ? 'credited' : 'debited'}.`);
  }
});

request('/api/account');
