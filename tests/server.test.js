const request = require('supertest');
const app = require('../server');

describe('Bad Jokes API', () => {
    test('GET /api/joke returns a random joke', async () => {
        const res = await request(app).get('/api/joke');
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('setup');
        expect(res.body).toHaveProperty('punchline');
    });

    test('GET /api/jokes returns all jokes', async () => {
        const res = await request(app).get('/api/jokes');
        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
    });

    test('GET /api/joke/:id returns a specific joke', async () => {
        const res = await request(app).get('/api/joke/1');
        expect(res.statusCode).toBe(200);
        expect(res.body.id).toBe(1);
    });

    test('GET /api/joke/:id returns 404 for missing joke', async () => {
        const res = await request(app).get('/api/joke/9999');
        expect(res.statusCode).toBe(404);
    });

    test('POST /api/joke creates a new joke', async () => {
        const newJoke = { setup: "Test setup?", punchline: "Test punchline!" };
        const res = await request(app)
            .post('/api/joke')
            .send(newJoke)
            .set('Content-Type', 'application/json');
        expect(res.statusCode).toBe(201);
        expect(res.body.setup).toBe(newJoke.setup);
    });
});
