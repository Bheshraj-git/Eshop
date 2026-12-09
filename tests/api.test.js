import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import createApp from '../server/app.js';

let server;
let baseUrl;
let dbConnected = false;

before(async () => {
  const app = createApp(async () => dbConnected);
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

async function requestJson(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const body = await response.json();
  return { status: response.status, headers: response.headers, body };
}

test('health endpoint reflects database readiness', async () => {
  dbConnected = false;
  let res = await requestJson('/api/health');
  assert.equal(res.status, 503);
  assert.equal(res.body.database, 'unavailable');
  assert.equal(res.headers.get('cache-control'), 'no-store');

  dbConnected = true;
  res = await requestJson('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.database, 'connected');
  dbConnected = false;
});

test('missing API routes and malformed JSON return structured errors', async () => {
  const missing = await requestJson('/api/unknown-endpoint');
  assert.equal(missing.status, 404);
  assert.equal(missing.body.error.message, 'Route not found.');

  const badJson = await requestJson('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{invalid',
  });
  assert.equal(badJson.status, 400);
  assert.equal(badJson.body.error.message, 'Invalid JSON request body.');

  const wrongType = await requestJson('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: 'hello',
  });
  assert.equal(wrongType.status, 415);
});

test('auth endpoints validate registration and login inputs', async () => {
  const post = (path, payload) => requestJson(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  assert.equal((await post('/api/auth/register', { name: '', email: 'a@b.com', password: 'password123' })).status, 400);
  assert.equal((await post('/api/auth/register', { name: 'Ada', email: 'bad', password: 'password123' })).status, 400);
  assert.equal((await post('/api/auth/register', { name: 'Ada', email: 'ada@example.com', password: '123' })).status, 400);
  assert.equal((await post('/api/auth/register', { name: 'Ada', email: 'ada@example.com', password: 'password123', confirmation: 'mismatch123' })).status, 400);
  assert.equal((await post('/api/auth/login', { email: 'bad', password: '' })).status, 400);
  assert.equal((await post('/api/auth/verify-email', { email: 'bad', code: '123456' })).status, 400);
  assert.equal((await post('/api/auth/verify-email', { email: 'ada@example.com', code: '12ab' })).status, 400);
  assert.equal((await post('/api/auth/resend-code', { email: 'bad' })).status, 400);
  assert.equal((await post('/api/auth/forgot-password', { email: 'bad' })).status, 400);
  assert.equal((await post('/api/auth/reset-password', { email: 'bad', code: '123456', password: 'Password123!' })).status, 400);
  assert.equal((await post('/api/auth/reset-password', { email: 'ada@example.com', code: '123', password: 'Password123!' })).status, 400);
  assert.equal((await post('/api/auth/reset-password', { email: 'ada@example.com', code: '123456', password: 'short' })).status, 400);
});

test('private user, order, and admin endpoints require authentication', async () => {
  assert.equal((await requestJson('/api/me')).status, 401);
  assert.equal((await requestJson('/api/me', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{"name":"Ada"}' })).status, 401);
  assert.equal((await requestJson('/api/orders')).status, 401);
  assert.equal((await requestJson('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status, 401);
  assert.equal((await requestJson('/api/admin/overview')).status, 401);
  assert.equal((await requestJson('/api/admin/orders')).status, 401);
  assert.equal((await requestJson('/api/admin/users')).status, 401);
  assert.equal((await requestJson('/api/admin/users/123', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{"role":"admin"}' })).status, 401);
  assert.equal((await requestJson('/api/admin/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status, 401);
});

test('catalog endpoints validate filters and return 503 when database is down', async () => {
  assert.equal((await requestJson('/api/products/Invalid!ID')).status, 400);
  assert.equal((await requestJson('/api/products?min=50&max=10')).status, 400);
  assert.equal((await requestJson('/api/products?sort=invalid')).status, 400);
  assert.equal((await requestJson('/api/products')).status, 503);
  assert.equal((await requestJson('/api/categories')).status, 503);
});

test('contact and newsletter endpoints validate input and handle unavailable DB', async () => {
  const post = (path, payload) => requestJson(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  assert.equal((await post('/api/contact', { name: '', email: 'bad', subject: '', message: '' })).status, 400);
  assert.equal((await post('/api/subscriptions', { email: 'bad-email' })).status, 400);
  assert.equal((await post('/api/contact', { name: 'Ada', email: 'ada@example.com', subject: 'Hi', message: 'Hello' })).status, 503);
  assert.equal((await post('/api/subscriptions', { email: 'ada@example.com' })).status, 503);
});
