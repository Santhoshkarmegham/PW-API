const http = require('node:http');
const { randomUUID } = require('node:crypto');

const port = 3100;
const validToken = 'mock-access-token-for-local-testing';

const readJson = (request) =>
  new Promise((resolve, reject) => {
    let body = '';
    request.on('data', (chunk) => (body += chunk));
    request.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
    request.on('error', reject);
  });

const send = (response, status, body) => {
  response.writeHead(status, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(body));
};

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  if (request.method === 'GET' && url.pathname === '/health') return send(response, 200, { ok: true });

  try {
    if (request.method === 'POST' && url.pathname === '/oauth/token') {
      const body = await readJson(request);
      const valid =
        url.searchParams.get('type') === 'client_credentials' &&
        body.clientId === 'smoke-client-id' &&
        body.clientSecret === 'smoke-client-secret';
      return valid
        ? send(response, 200, { access_token: validToken, token_type: 'Bearer', expires_in: 3600 })
        : send(response, 401, { message: 'Invalid client credentials' });
    }

    if (request.method === 'POST' && url.pathname === '/customers') {
      if (request.headers.authorization !== `Bearer ${validToken}`) {
        return send(response, 401, { message: 'Unauthorized' });
      }
      const body = await readJson(request);
      if (!body.firstName || !body.lastName || !body.email) {
        return send(response, 400, { message: 'Invalid customer data' });
      }
      return send(response, 201, { id: randomUUID(), ...body, createdAt: new Date().toISOString() });
    }
    return send(response, 404, { message: 'Not found' });
  } catch (error) {
    return send(response, 400, { message: error instanceof Error ? error.message : 'Bad request' });
  }
});

server.listen(port, '127.0.0.1', () => console.log(`Mock API listening on http://127.0.0.1:${port}`));

const shutdown = () => server.close(() => process.exit(0));
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
