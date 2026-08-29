const request = require('supertest');
const app = require('../src/app');

describe('API rate limiter', () => {
  it('allows requests under the limit', async () => {
    const res = await request(app).get('/api/data');
    expect(res.status).toBe(200);
    expect(res.headers).toHaveProperty('ratelimit-limit');
  });

  it('blocks requests once the limit is exceeded', async () => {
    const limit = Number(
      (await request(app).get('/api/data')).headers['ratelimit-limit']
    );

    let lastRes;
    for (let i = 0; i < limit; i += 1) {
      lastRes = await request(app).get('/api/data');
    }

    expect(lastRes.status).toBe(429);
    expect(lastRes.body).toEqual({ error: 'Too many requests. Please try again later.' });
  });
});

describe('Auth login rate limiter', () => {
  it('rejects invalid credentials without revealing whether the user exists', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ username: 'nobody', password: 'wrong' });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Invalid username or password' });
  });

  it('accepts valid credentials for the demo user', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ username: 'demo', password: 'correct-horse-battery-staple' });

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/Welcome/);
  });

  it('locks out an account after repeated failed attempts, even without exceeding the IP limit', async () => {
    let lastRes;
    for (let i = 0; i < 6; i += 1) {
      lastRes = await request(app)
        .post('/auth/login')
        .send({ username: 'locked-out-user', password: 'wrong' });
    }

    expect(lastRes.status).toBe(429);
  });
});
