const rateLimit = require('express-rate-limit');

const MINUTE = 60 * 1000;

const jsonRateLimitHandler = (req, res /*, next, options */) => {
  res.status(429).json({
    error: 'Too many requests. Please try again later.',
  });
};

/**
 * General-purpose limiter for public API routes.
 * Keyed by IP, generous enough for normal use but stops scraping/flooding.
 */
const apiLimiter = rateLimit({
  windowMs: 15 * MINUTE,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonRateLimitHandler,
});

/**
 * Per-IP limiter for the login route. Only failed attempts count, so a
 * legitimate user who eventually succeeds isn't penalized for typos.
 */
const authIpLimiter = rateLimit({
  windowMs: 15 * MINUTE,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: jsonRateLimitHandler,
});

/**
 * Per-account limiter for the login route, keyed by the submitted username
 * rather than IP. Stops credential-stuffing attacks that spread attempts
 * against one account across many IPs to dodge authIpLimiter.
 */
const authAccountLimiter = rateLimit({
  windowMs: 15 * MINUTE,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => {
    const username = req.body && req.body.username;
    return typeof username === 'string' && username.trim()
      ? username.trim().toLowerCase()
      : req.ip;
  },
  handler: jsonRateLimitHandler,
});

module.exports = { apiLimiter, authIpLimiter, authAccountLimiter };
