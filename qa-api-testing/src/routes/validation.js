/**
 * Validation and error-handling: required fields, schemas, error responses.
 */
const express = require('express');
const router = express.Router();

// POST requiring specific body shape — 200 if valid, 422 if invalid
router.post('/user', (req, res) => {
  const body = req.body;
  if (!body || typeof body !== 'object') {
    return res.status(422).json({
      error: 'Validation failed',
      details: [{ field: 'body', message: 'JSON object required' }],
    });
  }
  const { email, name, age } = body;
  const details = [];
  if (!email || typeof email !== 'string') {
    details.push({ field: 'email', message: 'Required, must be string' });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    details.push({ field: 'email', message: 'Invalid email format' });
  }
  if (!name || typeof name !== 'string') {
    details.push({ field: 'name', message: 'Required, must be string' });
  }
  if (age !== undefined) {
    const n = Number(age);
    if (Number.isNaN(n) || n < 0 || n > 150) {
      details.push({ field: 'age', message: 'Must be number between 0 and 150' });
    }
  }
  if (details.length > 0) {
    return res.status(422).json({ error: 'Validation failed', details });
  }
  res.status(201).json({
    id: 'usr_' + Date.now(),
    email: body.email,
    name: body.name,
    age: body.age == null ? null : Number(body.age),
    createdAt: new Date().toISOString(),
  });
});

// GET requiring query params
router.get('/search', (req, res) => {
  const { q, limit } = req.query;
  if (!q || q.trim() === '') {
    return res.status(400).json({
      error: 'Missing or empty required query parameter',
      required: ['q'],
    });
  }
  const maxLimit = Math.min(50, parseInt(limit, 10) || 10);
  if (maxLimit < 1) {
    return res.status(400).json({ error: 'limit must be between 1 and 50' });
  }
  res.json({
    query: q,
    limit: maxLimit,
    results: [],
    message: 'Use this endpoint to test required query validation',
  });
});

// POST requiring specific Content-Type
router.post('/json-only', (req, res) => {
  const contentType = req.get('Content-Type') || '';
  if (!contentType.includes('application/json')) {
    return res.status(415).json({
      error: 'Unsupported Media Type',
      expected: 'application/json',
      received: contentType || '(none)',
    });
  }
  res.json({ accepted: true, body: req.body });
});

// Header validation (e.g. X-Request-ID)
router.get('/with-request-id', (req, res) => {
  const id = req.get('X-Request-ID');
  if (!id || id.length < 1 || id.length > 64) {
    return res.status(400).json({
      error: 'Header X-Request-ID required',
      constraints: 'Length 1–64',
    });
  }
  res.json({ requestId: id, received: true });
});

// Optional body validation with type checks
router.post('/strict-number', (req, res) => {
  const body = req.body;
  if (body === undefined || body === null) {
    return res.status(422).json({ error: 'Body required' });
  }
  if (typeof body.value !== 'number') {
    return res.status(422).json({
      error: 'Validation failed',
      details: [{ field: 'value', message: 'Must be a number', type: typeof body.value }],
    });
  }
  if (Number.isNaN(body.value)) {
    return res.status(422).json({
      error: 'Validation failed',
      details: [{ field: 'value', message: 'NaN not allowed' }],
    });
  }
  res.json({ value: body.value, doubled: body.value * 2 });
});

module.exports = router;
