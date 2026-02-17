/**
 * Edge cases and malformed requests: empty body, special chars, long strings.
 */
const express = require('express');
const router = express.Router();

// Accepts empty body, empty array, empty object
router.post('/empty-body', (req, res) => {
  const body = req.body;
  const isEmpty =
    body === undefined ||
    body === null ||
    (Array.isArray(body) && body.length === 0) ||
    (typeof body === 'object' && Object.keys(body).length === 0);
  res.json({
    received: true,
    bodyType: Array.isArray(body) ? 'array' : typeof body,
    isEmpty,
    keys: typeof body === 'object' && body !== null ? Object.keys(body) : [],
  });
});

// Malformed JSON — send invalid JSON to any POST with Content-Type: application/json
// to get 400 Invalid JSON from the global parser (see src/index.js).
router.post('/malformed-json', (req, res) => {
  res.json({
    accepted: true,
    body: req.body,
    note: 'Send invalid JSON (e.g. {"broken") to this or any JSON endpoint to get 400',
  });
});

// Special characters and unicode
router.post('/unicode', (req, res) => {
  const body = req.body || {};
  const text = body.text ?? '';
  res.json({
    received: text,
    length: text.length,
    codePoints: [...text].length,
    sample: text.slice(0, 100),
  });
});

// Very long string (e.g. 1MB) — may hit body size limits
router.post('/long-string', (req, res) => {
  const body = req.body || {};
  const len = typeof body.length === 'number' ? Math.min(2_000_000, Math.max(0, body.length)) : 0;
  const str = 'a'.repeat(len);
  res.json({
    requestedLength: len,
    actualLength: str.length,
    first100: str.slice(0, 100),
  });
});

// Optional auth: valid token returns 200, invalid 401
const VALID_TOKEN = 'Bearer qa-test-token-12345';
router.get('/auth-optional', (req, res) => {
  const auth = req.get('Authorization');
  if (!auth) {
    return res.json({ authenticated: false, message: 'No Authorization header' });
  }
  if (auth !== VALID_TOKEN) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid or missing token',
      hint: 'Use Authorization: Bearer qa-test-token-12345 for success',
    });
  }
  res.json({ authenticated: true, user: 'qa-tester' });
});

// Idempotency: same id returns same result
const idempotentStore = new Map();
router.post('/idempotent', (req, res) => {
  const id = req.get('X-Idempotency-Key') || req.body?.idempotencyKey;
  if (!id) {
    return res.status(400).json({
      error: 'Idempotency key required',
      header: 'X-Idempotency-Key',
      orBodyField: 'idempotencyKey',
    });
  }
  if (idempotentStore.has(id)) {
    return res.json(idempotentStore.get(id));
  }
  const result = {
    id,
    value: req.body?.value ?? 'created',
    createdAt: new Date().toISOString(),
  };
  idempotentStore.set(id, result);
  res.status(201).json(result);
});

// Conflicting resource (409)
router.post('/conflict', (req, res) => {
  const key = (req.body && req.body.key) || req.query.key || 'default';
  const existing = { key, exists: true, createdAt: new Date().toISOString() };
  res.status(409).json({
    error: 'Conflict',
    message: 'Resource already exists',
    existing,
  });
});

// Query param edge cases: missing, empty, wrong type
router.get('/query-edge', (req, res) => {
  const { required, optional, number } = req.query;
  if (required === undefined || required === '') {
    return res.status(400).json({
      error: 'Query parameter "required" is required and must be non-empty',
    });
  }
  const num = number !== undefined ? parseInt(number, 10) : null;
  if (number !== undefined && (Number.isNaN(num) || num < 0)) {
    return res.status(400).json({
      error: 'Query parameter "number" must be a non-negative integer',
      received: number,
    });
  }
  res.json({
    required,
    optional: optional ?? null,
    number: num,
  });
});

module.exports = router;
