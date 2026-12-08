import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { AccountError, createAccount } from './account.js';

const publicFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']]
]);

function json(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

export function createAccountServer() {
  const account = createAccount();
  function accountDetails() {
    return { balance: account.balance(), transactions: account.transactions() };
  }
  async function handleRequest(request, response) {
    const path = new URL(request.url, 'http://localhost').pathname;
    if (request.method === 'GET' && path === '/api/account') {
      json(response, 200, accountDetails());
      return;
    }
    if (request.method === 'POST' && path === '/api/transactions') {
      if (request.headers.origin && request.headers.origin !== `http://${request.headers.host}`) {
        json(response, 403, { error: 'Origin not allowed.' });
        return;
      }
      if (!request.headers['content-type']?.toLowerCase().startsWith('application/json')) {
        json(response, 415, { error: 'Content-Type must be application/json.' });
        return;
      }
      let body = '';
      for await (const chunk of request) {
        body += chunk;
        if (body.length > 1024) {
          json(response, 413, { error: 'Request is too large.' });
          return;
        }
      }
      let data;
      try {
        data = JSON.parse(body);
      } catch {
        json(response, 400, { error: 'Invalid JSON.' });
        return;
      }
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        json(response, 400, { error: 'Invalid transaction.' });
        return;
      }
      try {
        account.transact(data.operation, data.amount);
      } catch (error) {
        if (!(error instanceof AccountError)) throw error;
        json(response, 400, { error: error.message });
        return;
      }
      json(response, 200, accountDetails());
      return;
    }
    const file = request.method === 'GET' && publicFiles.get(path);
    if (!file) {
      json(response, 404, { error: 'Not found.' });
      return;
    }
    try {
      const content = await readFile(new URL(`./public/${file[0]}`, import.meta.url));
      response.writeHead(200, { 'Content-Type': file[1], 'Cache-Control': 'no-store' });
      response.end(content);
    } catch (error) {
      console.error('Unable to serve application file:', error);
      json(response, 500, { error: 'Unable to load application.' });
    }
  }
  return createServer((request, response) => {
    handleRequest(request, response).catch(error => {
      console.error('Unable to handle request:', error);
      if (!response.headersSent && !response.destroyed) {
        json(response, 500, { error: 'Unable to process request.' });
      } else {
        response.destroy();
      }
    });
  });
}
