const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://localhost:3000/api/performance';

test.describe('Performance & Load API Tests', () => {

    test('GET /delay?ms=1000 - respond after 1 second', async ({ request }) => {
    const start = Date.now();
    const response = await request.get(`${BASE_URL}/delay?ms=1000`);
    const duration = Date.now() - start;

    expect(response.status()).toBe(200);
    // The response should be roughly >=1000ms
    expect(duration).toBeGreaterThanOrEqual(1000);
  });

  test('POST /delay - respond after 500ms', async ({ request }) => {
    const start = Date.now();
    const response = await request.post(`${BASE_URL}/delay`, {
      data: { ms: 500 }
    });
    const duration = Date.now() - start;

    expect(response.status()).toBe(200);
    expect(duration).toBeGreaterThanOrEqual(500);
  });

  test('GET /large?kb=50 - JSON response size ~50 KB', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/large?kb=50`);
    expect(response.status()).toBe(200);

    const body = await response.json();
    const jsonString = JSON.stringify(body);
    const sizeInKB = Buffer.byteLength(jsonString, 'utf8') / 1024;

    expect(sizeInKB).toBeGreaterThanOrEqual(50 * 0.9); // allow 10% margin
    expect(sizeInKB).toBeLessThanOrEqual(50 * 1.1);
  });

  test('GET /ping - minimal response', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/ping`);
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('ok', true);
    expect(body).toHaveProperty('ts');
    expect(typeof body.ts).toBe('number')

  });

  test('GET /cpu?ms=100 - CPU busy test', async ({ request }) => {
    const start = Date.now();
    const response = await request.get(`${BASE_URL}/cpu?ms=100`);
    const duration = Date.now() - start;

    expect(response.status()).toBe(200);
    expect(duration).toBeGreaterThanOrEqual(100);
  });

  test('GET /stream - NDJSON streaming', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/stream?chunks=5&size=1024`);
    expect(response.status()).toBe(200);

    const text = await response.text();
    const lines = text.trim().split('\n');
    expect(lines.length).toBe(5);

    // Each line should be valid JSON
    for (const line of lines) {
      const obj = JSON.parse(line);
      expect(obj).toHaveProperty('chunk');
      expect(obj).toHaveProperty('data');
      expect(Buffer.byteLength(JSON.stringify(obj.data), 'utf8')).toBeGreaterThanOrEqual(1024);
    }
  });

});
