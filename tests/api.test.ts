import request from 'supertest';
import app from '../src/app';

const VALID_BODY = {
  principal: 1000,
  rate: 0.05,
  timesCompounded: 12,
  years: 10,
};

// ─── POST /compound-interest ──────────────────────────────────────────────────

describe('POST /compound-interest', () => {
  it('returns 200 with the correct calculation result', async () => {
    const res = await request(app).post('/compound-interest').send(VALID_BODY);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      principal: 1000,
      rate: 0.05,
      timesCompounded: 12,
      years: 10,
      amount: 1647.01,
      interest: 647.01,
    });
  });

  it('returns 400 when body is empty', async () => {
    const res = await request(app).post('/compound-interest').send({});

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('message');
  });

  it('returns 400 and names the missing field (principal)', async () => {
    const { principal: _p, ...body } = VALID_BODY;
    const res = await request(app).post('/compound-interest').send(body);

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('principal');
  });

  it('returns 400 and names the missing field (rate)', async () => {
    const { rate: _r, ...body } = VALID_BODY;
    const res = await request(app).post('/compound-interest').send(body);

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('rate');
  });

  it('returns 400 when principal is zero', async () => {
    const res = await request(app)
      .post('/compound-interest')
      .send({ ...VALID_BODY, principal: 0 });

    expect(res.status).toBe(400);
  });

  it('returns 400 when principal is negative', async () => {
    const res = await request(app)
      .post('/compound-interest')
      .send({ ...VALID_BODY, principal: -500 });

    expect(res.status).toBe(400);
  });

  it('returns 400 when rate is a string', async () => {
    const res = await request(app)
      .post('/compound-interest')
      .send({ ...VALID_BODY, rate: '5%' });

    expect(res.status).toBe(400);
  });

  it('returns 400 when timesCompounded is not an integer', async () => {
    const res = await request(app)
      .post('/compound-interest')
      .send({ ...VALID_BODY, timesCompounded: 1.5 });

    expect(res.status).toBe(400);
  });

  it('returns 400 when years is negative', async () => {
    const res = await request(app)
      .post('/compound-interest')
      .send({ ...VALID_BODY, years: -1 });

    expect(res.status).toBe(400);
  });

  it('returns 200 with amount = principal when rate=0 and years=0', async () => {
    const res = await request(app)
      .post('/compound-interest')
      .send({ ...VALID_BODY, rate: 0, years: 0 });

    expect(res.status).toBe(200);
    expect(res.body.amount).toBe(1000);
    expect(res.body.interest).toBe(0);
  });

  it('returns Content-Type application/json', async () => {
    const res = await request(app).post('/compound-interest').send(VALID_BODY);

    expect(res.headers['content-type']).toMatch(/application\/json/);
  });
});

  it('returns 400 when body contains malformed JSON', async () => {
    const res = await request(app)
      .post('/compound-interest')
      .set('Content-Type', 'application/json')
      .send('{"principal": 1000, "rate": }'); // intentionally broken JSON

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('message');
  });

// ─── GET /health ──────────────────────────────────────────────────────────────

describe('GET /health', () => {
  it('returns 200 with { status: "ok" }', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

// ─── Unknown routes ───────────────────────────────────────────────────────────

describe('Unknown routes', () => {
  it('returns 404 for an unknown GET path', async () => {
    const res = await request(app).get('/unknown-path');

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('message');
  });

  it('returns 404 for an unknown POST path', async () => {
    const res = await request(app).post('/not-a-route').send({});

    expect(res.status).toBe(404);
  });
});
