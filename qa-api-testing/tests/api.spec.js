const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://localhost:3000/api/functional';

let createdItemId;

test.describe('Functional API Tests', () => {

  test.beforeAll(async ({ request }) => {
    const response = await request.post(`${BASE_URL}/items`, {
      data: {
        name: 'Initial Item',
        value: 100
      }
    });
    expect(response.status()).toBe(201);
    const body = await response.json();
    createdItemId = body.id;
  });

  test('GET /items - list items with pagination (200)', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/items?page=1&limit=5`);
    expect(response.status()).toBe(200);

    const body = await response.json();
    const itemArray = body.items || body;
    expect(Array.isArray(itemArray)).toBeTruthy();
  });

  test('GET /items/:id - get item by ID (200)', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/items/${createdItemId}`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.id).toBe(createdItemId);
  });

  test('POST /items - create new item (201)', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/items`, {
      data: {
        name: 'New Item',
        value: 200
      }
    });
    expect(response.status()).toBe(201);

    const body = await response.json();
    expect(body.name).toBe('New Item');
    expect(body.value).toBe(200);
  });

  test('PUT /items/:id - replace item (200)', async ({ request }) => {
    const response = await request.put(`${BASE_URL}/items/${createdItemId}`, {
      data: {
        name: 'Updated Item',
        value: 999
      }
    });
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.name).toBe('Updated Item');
    expect(body.value).toBe(999);
  });

  test('PATCH /items/:id - partial update (200)', async ({ request }) => {
    const response = await request.patch(`${BASE_URL}/items/${createdItemId}`, {
      data: {
        value: 555
      }
    });
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.value).toBe(555);
  });

  test('DELETE /items/:id - delete item (204)', async ({ request }) => {
    const response = await request.delete(`${BASE_URL}/items/${createdItemId}`);
    expect(response.status()).toBe(204);
  });

  test('GET deleted item returns 404', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/items/${createdItemId}`);
    expect(response.status()).toBe(404);
  });

  test('ANY /echo - echo request test (200)', async ({ request }) => {
    // POST example
    const postResponse = await request.post(`${BASE_URL}/echo`, {
      data: { foo: 'bar' }
    });
    expect(postResponse.status()).toBe(200);
    const postBody = await postResponse.json();
    expect(postBody.body.foo).toBe('bar');

    const getResponse = await request.get(`${BASE_URL}/echo?param=test`);
    expect(getResponse.status()).toBe(200);
    const getBody = await getResponse.json();
    expect(getBody.query.param).toBe('test');
  });

  test('GET /status/:code - custom status 201', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/status/201`);
    expect(response.status()).toBe(201);
  });

  test('GET /status/:code - custom status 204', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/status/204`);
    expect(response.status()).toBe(204);
  });

});
