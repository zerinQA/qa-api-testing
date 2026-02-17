/**
 * QA API Testing Playground
 * Minimal Express server exposing REST APIs for functional, validation,
 * performance, and edge-case testing.
 */
const express = require('express');
const functionalRoutes = require('./routes/functional');
const validationRoutes = require('./routes/validation');
const performanceRoutes = require('./routes/performance');
const edgeCaseRoutes = require('./routes/edge-cases');
const errorRoutes = require('./routes/errors');

const app = express();
const PORT = process.env.PORT || 3000;

// JSON parser — catch syntax errors for negative testing
app.use((req, res, next) => {
  express.json({ strict: false })(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        error: 'Invalid JSON',
        message: err.message || 'Syntax error in request body',
      });
    }
    next();
  });
});
app.use(express.text({ type: 'text/*' }));

app.use('/api/functional', functionalRoutes);
app.use('/api/validation', validationRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/edge-cases', edgeCaseRoutes);
app.use('/api/errors', errorRoutes);

// Health / info
app.get('/', (req, res) => {
  res.json({
    name: 'QA API Testing Playground',
    version: '1.0.0',
    docs: '/api/docs',
    endpoints: {
      functional: '/api/functional',
      validation: '/api/validation',
      performance: '/api/performance',
      edgeCases: '/api/edge-cases',
      errors: '/api/errors',
    },
  });
});

app.get('/api/docs', (req, res) => {
  res.json({
    message: 'See README.md in the project root for full API documentation',
    endpoints: ['/api/functional', '/api/validation', '/api/performance', '/api/edge-cases', '/api/errors'],
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', path: req.path });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

app.listen(PORT, () => {
  console.log(`QA API Playground listening on http://localhost:${PORT}`);
});

module.exports = app;
