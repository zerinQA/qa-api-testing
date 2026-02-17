const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://localhost:3000/api/validation';

test.describe('Validation & Error Handling API Tests', () => {

  test('POST /user - valid user (201)', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/user`, {
      data: {
        email: 'alex@example.com',
        name: 'Alex',
        age: 25
      }
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body).toHaveProperty('id');
    expect(body.email).toBe('alex@example.com');
    expect(body.name).toBe('Alex');
  });

  test('POST /user - invalid user (422)', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/user`, {
      data: {
        email: 'invalid-email',
        name: '',
        age: 200
      }
    });

    expect(response.status()).toBe(422);
    const body = await response.json();
    expect(body).toHaveProperty('error');
    expect(body.error.toLowerCase()).toContain('validation');
  });

  test('GET /search - valid query (200)', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/search?q=test&limit=5`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(Array.isArray(body.results || body)).toBeTruthy();
  });

  test('GET /search - missing query (400)', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/search`);
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body).toHaveProperty('error');
  });

  test('POST /json-only - valid JSON (200)', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/json-only`, {
      data: { foo: 'bar' }
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.body.foo).toBe('bar');
  });

  test('POST /json-only - invalid Content-Type (415)', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/json-only`, {
      data: 'hello',
      headers: { 'Content-Type': 'text/plain' }
    });
    expect(response.status()).toBe(415);
  });

  test('GET /with-request-id - valid header (200)', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/with-request-id`, {
      headers: { 'X-Request-ID': 'abc123' }
    });
    expect(response.status()).toBe(200);
  });

  test('GET /with-request-id - missing header (400)', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/with-request-id`);
    expect(response.status()).toBe(400);
  });

  test('GET /with-request-id - invalid header length (400)', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/with-request-id`, {
      headers: { 'X-Request-ID': '' }
    });
    expect(response.status()).toBe(400);
  });

  test('POST /strict-number - valid number (200)', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/strict-number`, {
      data: { value: 123 }
    });
    expect(response.status()).toBe(200);
  });

  test('POST /strict-number - missing value (422)', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/strict-number`, {
      data: {}
    });
    expect(response.status()).toBe(422);
  });

  test('POST /strict-number - NaN value (422)', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/strict-number`, {
      data: { value: 'NaN' }
    });
    expect(response.status()).toBe(422);
  });

});
