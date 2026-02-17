# QA API Testing Playground

Minimal **Node.js Express** application that exposes REST APIs for **API testing**: functional, validation, performance, edge cases, and error handling. Use it with any HTTP client or testing framework (Postman, REST Assured, k6, Jest, etc.).

## Quick start

```bash
npm install
npm start
```

Server runs at **http://localhost:3000** (override with `PORT`).

```bash
curl http://localhost:3000
```

---

## Base URL

All examples use `http://localhost:3000`. Replace with your host/port if different.

---

## 1. Functional testing (`/api/functional`)

CRUD-style endpoints and positive flows.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/functional/items` | List items (supports `?page=1&limit=10`) |
| GET | `/api/functional/items/:id` | Get item by id — **200** or **404** |
| POST | `/api/functional/items` | Create item — **201**; body: `{ "name", "value" }` |
| PUT | `/api/functional/items/:id` | Replace item — **200** or **404** |
| PATCH | `/api/functional/items/:id` | Partial update — **200** or **404** |
| DELETE | `/api/functional/items/:id` | Delete item — **204** or **404** |
| ANY | `/api/functional/echo` | Echo method, query, headers, body — **200** |
| GET | `/api/functional/status/:code` | Return success status **200**, **201**, or **204** |

**Examples**

```bash
# Create
curl -X POST http://localhost:3000/api/functional/items -H "Content-Type: application/json" -d '{"name":"Test","value":1}'

# List with pagination
curl "http://localhost:3000/api/functional/items?page=1&limit=5"

# Echo (positive test)
curl -X POST http://localhost:3000/api/functional/echo -H "Content-Type: application/json" -d '{"foo":"bar"}'
```

---

## 2. Validation & error handling (`/api/validation`)

Required fields, schemas, and structured error responses.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/validation/user` | Create user — **201** if valid, **422** if validation fails. Required: `email` (valid format), `name` (string). Optional: `age` (0–150) |
| GET | `/api/validation/search` | Search — **200** if `q` present, **400** if missing/empty. Optional: `?limit=10` (1–50) |
| POST | `/api/validation/json-only` | Accepts only `Content-Type: application/json` — **415** otherwise |
| GET | `/api/validation/with-request-id` | Requires header `X-Request-ID` (length 1–64) — **400** if missing/invalid |
| POST | `/api/validation/strict-number` | Body must have `value` (number, not NaN) — **422** otherwise |

**Examples**

```bash
# Valid user
curl -X POST http://localhost:3000/api/validation/user -H "Content-Type: application/json" -d '{"email":"a@b.com","name":"Alice"}'

# Invalid user (422)
curl -X POST http://localhost:3000/api/validation/user -H "Content-Type: application/json" -d '{"email":"bad","name":""}'

# Missing query (400)
curl http://localhost:3000/api/validation/search

# Wrong Content-Type (415)
curl -X POST http://localhost:3000/api/validation/json-only -H "Content-Type: text/plain" -d "hello"
```

---

## 3. Performance & load testing (`/api/performance`)

Delay, payload size, and throughput.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/performance/delay?ms=1000` | Respond after delay (ms). Max **30000** |
| POST | `/api/performance/delay` | Same; body: `{ "ms" }` or `{ "delay" }` |
| GET | `/api/performance/large?kb=10` | JSON response ~**kb** KB (1–5000). Default 10 |
| GET | `/api/performance/ping` | Minimal response for high RPS baseline |
| GET | `/api/performance/cpu?ms=100` | CPU busy for **ms** ms (max 5000). Use for load tests only |
| GET | `/api/performance/stream?chunks=10&size=1024` | NDJSON stream; **chunks** and **size** (bytes) configurable |

**Examples**

```bash
# 2s delay
curl "http://localhost:3000/api/performance/delay?ms=2000"

# ~100 KB response
curl "http://localhost:3000/api/performance/large?kb=100"

# Ping (load test baseline)
curl http://localhost:3000/api/performance/ping
```

---

## 4. Edge cases & malformed requests (`/api/edge-cases`)

Empty body, unicode, long strings, auth, idempotency, conflicts.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/edge-cases/empty-body` | Accepts empty body / `{}` / `[]` — **200** |
| POST | `/api/edge-cases/malformed-json` | Documented endpoint; send invalid JSON to any JSON endpoint for **400** |
| POST | `/api/edge-cases/unicode` | Echo `body.text` (unicode-safe) |
| POST | `/api/edge-cases/long-string` | Body `{ "length": N }` — returns string of length N (capped) |
| GET | `/api/edge-cases/auth-optional` | **200** with `Authorization: Bearer qa-test-token-12345`; **401** otherwise |
| POST | `/api/edge-cases/idempotent` | **201** first time for key; same **200** for same `X-Idempotency-Key` or `idempotencyKey` |
| POST | `/api/edge-cases/conflict` | Always **409** Conflict |
| GET | `/api/edge-cases/query-edge` | Requires non-empty `required`; optional `number` (non-negative integer) — **400** on violation |

**Examples**

```bash
# Empty body
curl -X POST http://localhost:3000/api/edge-cases/empty-body -H "Content-Type: application/json" -d '{}'

# Auth (positive)
curl -H "Authorization: Bearer qa-test-token-12345" http://localhost:3000/api/edge-cases/auth-optional

# Auth (negative)
curl http://localhost:3000/api/edge-cases/auth-optional

# Idempotent (same key twice)
curl -X POST http://localhost:3000/api/edge-cases/idempotent -H "Content-Type: application/json" -H "X-Idempotency-Key: key-1" -d '{"value":1}'
curl -X POST http://localhost:3000/api/edge-cases/idempotent -H "Content-Type: application/json" -H "X-Idempotency-Key: key-1" -d '{"value":2}'
```

---

## 5. Explicit error responses (`/api/errors`)

Predictable 4xx/5xx for negative and fault-injection tests.

| Method | Endpoint | Description |
|--------|----------|-------------|
| ANY | `/api/errors/status/:code` | Return status **code**. Allowed: **400**, **401**, **403**, **404**, **409**, **422**, **500**, **502**, **503** |
| GET | `/api/errors/server-error?message=...` | **500** with optional message |
| GET | `/api/errors/timeout?ms=5000` | Delay then **503** (simulated timeout) |
| GET | `/api/errors/rate-limited` | **429** with `Retry-After`, `X-RateLimit-*` headers |
| POST | `/api/errors/validation-error` | **422** with field-level details (body ignored) |

**Examples**

```bash
# 404
curl -i http://localhost:3000/api/errors/status/404

# 500
curl http://localhost:3000/api/errors/status/500

# Rate limit (429)
curl -i http://localhost:3000/api/errors/rate-limited
```

---

## Testing matrix (summary)

| Category | Positive | Negative | Notes |
|----------|----------|----------|--------|
| **Functional** | CRUD 200/201/204, echo | 404 on missing id, 400 on bad status code | Pagination, all methods |
| **Validation** | Valid body/query/headers | 400/415/422, structured details | Email, number, Content-Type |
| **Performance** | delay, large, ping, stream | N/A | Use for load/latency tests |
| **Edge cases** | Empty body, unicode, auth, idempotent | 401, 409, 400 query | Malformed JSON → 400 globally |
| **Errors** | N/A | 400–503, 429 | Deterministic status and body |

---

## Project structure

```
qa/
├── package.json
├── README.md
└── src/
    ├── index.js          # App entry, JSON error handler, route mounting
    └── routes/
        ├── functional.js  # CRUD, echo, status
        ├── validation.js  # User, search, headers, strict types
        ├── performance.js # Delay, large, ping, cpu, stream
        ├── edge-cases.js  # Empty, unicode, auth, idempotent, conflict
        └── errors.js      # status/:code, server-error, timeout, 429, 422
```

---

## Scripts

- `npm start` — run server
- `npm run dev` — run with `--watch` (Node 18+)

---

## Compatibility

- Node.js **18+**
- Any HTTP client or test framework (Postman, Insomnia, curl, REST Assured, k6, Artillery, Jest, etc.)
