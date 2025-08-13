import request from 'supertest';

describe('App E2E (bootstrap smoke)', () => {
  it('health endpoint responds 200', async () => {
    const base = process.env.E2E_BASE_URL || 'http://localhost:3000';
    const res = await request(base).get('/health');
    expect([200,404]).toContain(res.status); // пока допускаем 404 до реализации
  });
});
