const express = require('express');
const bcrypt = require('bcryptjs');
const { authIpLimiter, authAccountLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Demo user store. Password is "correct-horse-battery-staple", hashed with bcrypt.
// Replace with a real user lookup (database) in production.
const DEMO_USERS = {
  demo: {
    username: 'demo',
    passwordHash: '$2a$10$QU0Lm2jn7av7VIodlUNzhOr3h2skBP1qtSK9OfvEppKh2rJxXD5CK',
  },
};

// Used to compare against when the username doesn't exist, so response
// timing doesn't leak whether an account is real.
const DUMMY_HASH = '$2a$10$VQaolWm8vXiIC7cGKGPxSOfX86VDZbl1JO7pJ86UKl.wJu/P3UL3S';

router.post('/login', authIpLimiter, authAccountLimiter, async (req, res) => {
  const { username, password } = req.body || {};

  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'username and password are required' });
  }

  const user = DEMO_USERS[username.trim().toLowerCase()];
  // Always run bcrypt.compare, even for unknown users, against a dummy hash
  // so response timing doesn't leak whether the username exists.
  const hashToCheck = user ? user.passwordHash : DUMMY_HASH;
  const isValid = await bcrypt.compare(password, hashToCheck).catch(() => false);

  if (!user || !isValid) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  return res.json({ message: `Welcome, ${user.username}!` });
});

module.exports = router;
