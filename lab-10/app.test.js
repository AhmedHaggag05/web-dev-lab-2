const request = require('supertest');
const app = require('./app');

test('GET /api/health returns ok', async () => {
    const response = await request(app).get('/api/health');
    expect(response.statusCode).toBe(201);
    expect(response.body).toEqual({ status: 'ok' });
});
