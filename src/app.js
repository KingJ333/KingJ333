const express = require('express');
const helmet = require('helmet');

const { apiLimiter } = require('./middleware/rateLimiter');
const authRouter = require('./routes/auth');
const apiRouter = require('./routes/api');

const app = express();

app.disable('x-powered-by');
// If this app runs behind a reverse proxy or load balancer, set
// `app.set('trust proxy', <hop count>)` so req.ip reflects the real client
// address rather than the proxy's. Only enable it when a proxy actually
// sits in front — otherwise clients can spoof X-Forwarded-For and bypass
// IP-based rate limiting entirely. See README for details.

app.use(helmet());
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/auth', authRouter);
app.use('/api', apiLimiter, apiRouter);

module.exports = app;
