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

const readForm = (request) =>
  new Promise((resolve, reject) => {
    let body = '';
    request.on('data', (chunk) => (body += chunk));
    request.on('end', () => resolve(Object.fromEntries(new URLSearchParams(body))));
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
      if (!String(body.email).includes('@')) {
        return send(response, 400, { message: 'Invalid customer email' });
      }
      if (body.email === 'duplicate@example.com') {
        return send(response, 409, { message: 'Customer already exists' });
      }
      return send(response, 201, { id: randomUUID(), ...body, createdAt: new Date().toISOString() });
    }

    if (url.pathname === '/appointments' || url.pathname === '/appointments/form') {
      if (request.headers.authorization !== `Bearer ${validToken}`) {
        return send(response, 401, { message: 'Unauthorized' });
      }
      const appointmentId = url.searchParams.get('appointmentId') || 'APT-MOCK';

      if (request.method === 'GET') {
        return send(response, 200, {
          appointments: [{
            id: 'APT-1001',
            customerId: url.searchParams.get('customerId') || 'CUST-1001',
            date: url.searchParams.get('date') || '2026-09-01',
            slot: '09:00',
            reason: 'General consultation',
          }],
        });
      }
      if (request.method === 'POST') {
        const body = url.pathname.endsWith('/form') ? await readForm(request) : await readJson(request);
        if (!body.customerId || !body.date || !body.slot) {
          return send(response, 400, { message: 'Invalid appointment data' });
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
          return send(response, 400, { message: 'Invalid appointment date' });
        }
        if (!/^\d{2}:\d{2}$/.test(body.slot)) {
          return send(response, 400, { message: 'Invalid appointment slot' });
        }
        return send(response, 201, { id: randomUUID(), ...body });
      }
      if (request.method === 'PUT') {
        await readJson(request);
        if (!url.searchParams.get('appointmentId')) {
          return send(response, 400, { message: 'appointmentId is required' });
        }
        if (appointmentId === 'UNKNOWN') {
          return send(response, 404, { message: 'Appointment not found' });
        }
        return send(response, 200, { message: 'Appointment updated', id: appointmentId });
      }
      if (request.method === 'PATCH') {
        await readJson(request);
        if (appointmentId === 'UNKNOWN') {
          return send(response, 404, { message: 'Appointment not found' });
        }
        return send(response, 200, { message: 'Appointment patched', id: appointmentId });
      }
      if (request.method === 'DELETE') {
        if (appointmentId === 'UNKNOWN') {
          return send(response, 404, { message: 'Appointment not found' });
        }
        return send(response, 200, { message: 'Appointment deleted', id: appointmentId });
      }
    }

    if (request.headers.authorization !== `Bearer ${validToken}`) {
      return send(response, 401, { message: 'Unauthorized' });
    }
    if (request.method === 'POST' && url.pathname === '/users') {
      const body = await readJson(request);
      if (!body.firstName || !body.lastName || !String(body.email).includes('@')) {
        return send(response, 400, { message: 'Invalid user data' });
      }
      return send(response, 201, { id: randomUUID(), ...body });
    }
    if (request.method === 'GET' && url.pathname === '/users/search') {
      const query = url.searchParams.get('query');
      if (!query) return send(response, 400, { message: 'Search query is required' });
      return send(response, 200, {
        users: [{ id: 'USER-101', firstName: query, lastName: 'Sample', email: 'sample@example.com' }],
      });
    }
    if (request.method === 'GET' && url.pathname === '/slots') {
      if (url.searchParams.get('appointmentId') === 'UNKNOWN') {
        return send(response, 404, { message: 'Appointment not found' });
      }
      return send(response, 200, {
        slots: [{
          id: 'SLOT-101',
          appointmentId: url.searchParams.get('appointmentId') || 'APT-3001',
          time: '10:30',
          available: true,
        }],
      });
    }
    if (request.method === 'POST' && url.pathname === '/bookings') {
      const body = await readJson(request);
      if (!body.userId || !body.appointmentId || !body.slotId) {
        return send(response, 400, { message: 'Invalid booking data' });
      }
      return send(response, 201, { id: randomUUID(), ...body, status: 'CREATED' });
    }
    if (request.method === 'PATCH' && url.pathname === '/bookings/reserve') {
      await readJson(request);
      if (url.searchParams.get('bookingId') === 'UNKNOWN') {
        return send(response, 404, { message: 'Booking not found' });
      }
      return send(response, 200, {
        id: url.searchParams.get('bookingId') || 'BOOK-101',
        userId: 'USER-101', appointmentId: 'APT-3001', slotId: 'SLOT-101', status: 'RESERVED',
      });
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
