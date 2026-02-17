/**
 * Performance and load testing: delay, payload size, throughput.
 */
const express = require('express');
const router = express.Router();

// Configurable delay (ms) — for latency/throughput tests
router.get('/delay', (req, res) => {
  const ms = Math.min(30000, Math.max(0, parseInt(req.query.ms, 10) || 0));
  const start = Date.now();
  setTimeout(() => {
    res.json({
      requestedMs: ms,
      actualMs: Date.now() - start,
      message: 'Use ?ms=1000 for 1s delay (max 30000)',
    });
  }, ms);
});

// POST delay (same as GET but for POST-based load tests)
router.post('/delay', (req, res) => {
  const body = req.body || {};
  const ms = Math.min(30000, Math.max(0, parseInt(body.ms || body.delay, 10) || 0));
  const start = Date.now();
  setTimeout(() => {
    res.json({
      requestedMs: ms,
      actualMs: Date.now() - start,
    });
  }, ms);
});

// Large payload — for response size / parsing tests
router.get('/large', (req, res) => {
  const size = Math.min(5000, Math.max(1, parseInt(req.query.kb, 10) || 10));
  const chunk = 'x'.repeat(1024);
  const payload = [];
  for (let i = 0; i < size; i++) payload.push(chunk);
  const body = { sizeKb: size, data: payload.join('') };
  res.json(body);
});

// Small fast response — for high RPS baseline
router.get('/ping', (req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

// CPU-bound simulation (busy loop for N ms) — use sparingly
router.get('/cpu', (req, res) => {
  const ms = Math.min(5000, Math.max(0, parseInt(req.query.ms, 10) || 100));
  const start = Date.now();
  while (Date.now() - start < ms) {}
  res.json({
    requestedMs: ms,
    actualMs: Date.now() - start,
    warning: 'Blocks event loop; use for load testing only',
  });
});

// Stream chunked response (for streaming/backpressure tests)
router.get('/stream', (req, res) => {
  const chunks = Math.min(100, Math.max(1, parseInt(req.query.chunks, 10) || 10));
  const chunkSize = Math.min(10240, Math.max(1, parseInt(req.query.size, 10) || 1024));
  res.setHeader('Content-Type', 'application/x-ndjson');
  let sent = 0;
  const send = () => {
    if (sent >= chunks) {
      res.end();
      return;
    }
    const line = JSON.stringify({ chunk: sent + 1, data: 'x'.repeat(chunkSize) }) + '\n';
    res.write(line);
    sent++;
    setImmediate(send);
  };
  setImmediate(send);
});

module.exports = router;
