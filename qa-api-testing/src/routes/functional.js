/**
 * Functional testing: CRUD-style endpoints, positive flows, status codes.
 */
const express = require('express');
const router = express.Router();

// In-memory store for testing (reset on restart)
const store = new Map();
let nextId = 1;

// GET list (pagination)
router.get('/items', (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const offset = (page - 1) * limit;
  const all = Array.from(store.values());
  const items = all.slice(offset, offset + limit);
  res.json({
    items,
    pagination: {
      page,
      limit,
      total: all.length,
      hasMore: offset + items.length < all.length,
    },
  });
});

// GET by id — 200 or 404
router.get('/items/:id', (req, res) => {
  const id = req.params.id;
  const item = store.get(id);
  if (!item) {
    return res.status(404).json({ error: 'Item not found', id });
  }
  res.json(item);
});

// POST create — 201
router.post('/items', (req, res) => {
  const id = String(nextId++);
  const body = req.body || {};
  const item = {
    id,
    name: body.name ?? 'Unnamed',
    value: body.value ?? 0,
    createdAt: new Date().toISOString(),
  };
  store.set(id, item);
  res.status(201).location(`/api/functional/items/${id}`).json(item);
});

// PUT replace — 200 or 404
router.put('/items/:id', (req, res) => {
  const id = req.params.id;
  if (!store.has(id)) {
    return res.status(404).json({ error: 'Item not found', id });
  }
  const body = req.body || {};
  const item = {
    id,
    name: body.name ?? 'Unnamed',
    value: body.value ?? 0,
    updatedAt: new Date().toISOString(),
  };
  store.set(id, item);
  res.json(item);
});

// PATCH partial update — 200 or 404
router.patch('/items/:id', (req, res) => {
  const id = req.params.id;
  const existing = store.get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Item not found', id });
  }
  const body = req.body || {};
  const item = {
    ...existing,
    ...(body.name !== undefined && { name: body.name }),
    ...(body.value !== undefined && { value: body.value }),
    updatedAt: new Date().toISOString(),
  };
  store.set(id, item);
  res.json(item);
});

// DELETE — 204 or 404
router.delete('/items/:id', (req, res) => {
  const id = req.params.id;
  if (!store.has(id)) {
    return res.status(404).json({ error: 'Item not found', id });
  }
  store.delete(id);
  res.status(204).send();
});

// Echo: returns request method, headers, query, body (for positive flow checks)
router.all('/echo', (req, res) => {
  res.json({
    method: req.method,
    query: req.query,
    headers: req.headers,
    body: req.body,
    timestamp: new Date().toISOString(),
  });
});

// Explicit status code (positive: 200, 201, 204)
router.get('/status/:code', (req, res) => {
  const code = parseInt(req.params.code, 10);
  const allowed = [200, 201, 204];
  if (!allowed.includes(code)) {
    return res.status(400).json({ error: 'Use /api/errors/status/:code for error codes', allowed });
  }
  if (code === 204) return res.status(204).send();
  res.status(code).json({ status: code, message: 'OK' });
});

module.exports = router;
