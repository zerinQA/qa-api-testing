/**
 * Explicit error responses: 4xx and 5xx for negative and fault-injection testing.
 */
const express = require('express');
const router = express.Router();

// Any status code (400, 401, 403, 404, 409, 422, 500, 502, 503)
router.all('/status/:code', (req, res) => {
  const code = parseInt(req.params.code, 10);
  const allowed = [400, 401, 403, 404, 409, 422, 500, 502, 503];
  if (!Number.isInteger(code) || code < 100 || code > 599) {
    return res.status(400).json({
      error: 'Invalid status code',
      allowed,
      usage: 'GET /api/errors/status/404',
    });
  }
  if (!allowed.includes(code)) {
    return res.status(400).json({
      error: 'Status not in allowed list for this endpoint',
      allowed,
    });
  }
  const messages = {
    400: 'Bad Request',
    401: 'Unauthorized',
    403: 'Forbidden',
    404: 'Not Found',
    409: 'Conflict',
    422: 'Unprocessable Entity',
    500: 'Internal Server Error',
    502: 'Bad Gateway',
    503: 'Service Unavailable',
  };
  const body = {
    status: code,
    error: messages[code] || 'Error',
    path: req.path,
    timestamp: new Date().toISOString(),
  };
  res.status(code).json(body);
});

// Simulate server error (500) with message
router.get('/server-error', (req, res) => {
  const message = req.query.message || 'Simulated server error for QA';
  res.status(500).json({
    error: 'Internal Server Error',
    message,
    code: 'SIMULATED_ERROR',
  });
});

// Simulate timeout (delay then 504-style or 503)
router.get('/timeout', (req, res) => {
  const ms = Math.min(30000, parseInt(req.query.ms, 10) || 5000);
  setTimeout(() => {
    res.status(503).json({
      error: 'Service Unavailable',
      message: 'Request took too long (simulated)',
      delayMs: ms,
    });
  }, ms);
});

// Rate limit simulation (429)
router.get('/rate-limited', (req, res) => {
  res.set('X-RateLimit-Limit', '10');
  res.set('X-RateLimit-Remaining', '0');
  res.set('Retry-After', '60');
  res.status(429).json({
    error: 'Too Many Requests',
    message: 'Rate limit exceeded',
    retryAfter: 60,
  });
});

// Validation error (422) with field-level details
router.post('/validation-error', (req, res) => {
  res.status(422).json({
    error: 'Validation failed',
    details: [
      { field: 'email', message: 'Invalid email format' },
      { field: 'age', message: 'Must be a positive number' },
    ],
    traceId: 'val-' + Date.now(),
  });
});

module.exports = router;
