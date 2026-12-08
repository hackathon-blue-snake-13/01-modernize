import { createAccountServer } from './server.js';

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

const server = createAccountServer();
server.listen(port, '127.0.0.1', () => {
  console.log(`Account Management System: http://127.0.0.1:${port}`);
});
