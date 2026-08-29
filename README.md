# Rate-Limited API

A small Express app demonstrating rate limiting to stop spam and brute-force
abuse against a login endpoint and public API routes.

## Why

- **Public API** (`GET /api/data`): a generous per-IP limiter stops scraping
  and request flooding without getting in the way of normal use.
- **Login** (`POST /auth/login`): two limiters stack on top of each other:
  - Per-IP: caps failed login attempts from a single address.
  - Per-account: caps failed attempts against a single username regardless
    of which IP they come from, so an attacker can't dodge the IP limit by
    rotating IPs (credential stuffing / distributed brute force).

  Only *failed* attempts count against either limiter
  (`skipSuccessfulRequests: true`), so a user who mistypes their password a
  couple of times and then logs in successfully isn't penalized.

  The login handler also compares against a bcrypt hash even for unknown
  usernames, so response timing doesn't leak whether an account exists.

## Run it

```bash
npm install
npm start        # starts on http://localhost:3000
```

Try it:

```bash
curl http://localhost:3000/api/data
curl -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"demo","password":"correct-horse-battery-staple"}'
```

Send more than 5 bad login attempts for the same username, or more than 10
from the same IP, or more than 100 requests to `/api/data` within 15
minutes, and you'll get back:

```json
{ "error": "Too many requests. Please try again later." }
```

with a `429 Too Many Requests` status.

## Tests

```bash
npm test
```

## Configuration notes

- Limits and window sizes live in `src/middleware/rateLimiter.js` — adjust
  `windowMs` / `max` per route as needed.
- The default store is in-memory, which only works correctly for a single
  process. If you run multiple instances behind a load balancer, swap in a
  shared store (e.g. [`rate-limit-redis`](https://www.npmjs.com/package/rate-limit-redis))
  so limits are enforced across all instances.
- If this app runs behind a reverse proxy or load balancer, set
  `app.set('trust proxy', <hop count>)` in `src/app.js` so `req.ip` reflects
  the real client address. **Only enable this when a proxy actually sits in
  front of the app** — otherwise a client can spoof the `X-Forwarded-For`
  header and bypass IP-based rate limiting entirely.
- Replace the in-memory `DEMO_USERS` store in `src/routes/auth.js` with a
  real user lookup before using this in production.
- `package-lock.json` isn't included on this branch; run `npm install` once
  after checkout to regenerate it.
