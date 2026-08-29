const express = require('express');

const router = express.Router();

// Example public endpoint. The general apiLimiter is applied at the app
// level to every /api/* route, so nothing extra is needed here.
router.get('/data', (req, res) => {
  res.json({ message: 'This is rate-limited public data.', timestamp: Date.now() });
});

module.exports = router;
