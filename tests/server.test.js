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

describe('Joke Reviews API', () => {
    test('POST /api/joke/:id/review creates a review with a star rating', async () => {
        const res = await request(app)
            .post('/api/joke/2/review')
            .send({ rating: 4, comment: "Decent groan" })
            .set('Content-Type', 'application/json');
        expect(res.statusCode).toBe(201);
        expect(res.body.jokeId).toBe(2);
        expect(res.body.rating).toBe(4);
        expect(res.body.comment).toBe("Decent groan");
    });

    test('POST /api/joke/:id/review rejects missing rating', async () => {
        const res = await request(app)
            .post('/api/joke/2/review')
            .send({ comment: "no rating" })
            .set('Content-Type', 'application/json');
        expect(res.statusCode).toBe(400);
    });

    test('POST /api/joke/:id/review returns 404 for unknown joke', async () => {
        const res = await request(app)
            .post('/api/joke/9999/review')
            .send({ rating: 5 })
            .set('Content-Type', 'application/json');
        expect(res.statusCode).toBe(404);
    });

    test('GET /api/joke/:id/reviews returns count, average, and list', async () => {
        await request(app)
            .post('/api/joke/3/review')
            .send({ rating: 5 })
            .set('Content-Type', 'application/json');
        await request(app)
            .post('/api/joke/3/review')
            .send({ rating: 3 })
            .set('Content-Type', 'application/json');

        const res = await request(app).get('/api/joke/3/reviews');
        expect(res.statusCode).toBe(200);
        expect(res.body.jokeId).toBe(3);
        expect(res.body.count).toBe(2);
        expect(res.body.average).toBe(4);
        expect(Array.isArray(res.body.reviews)).toBe(true);
    });

    test('GET /api/joke/:id/reviews returns empty summary for joke with no reviews', async () => {
        const res = await request(app).get('/api/joke/10/reviews');
        expect(res.statusCode).toBe(200);
        expect(res.body.count).toBe(0);
        expect(res.body.average).toBe(0);
    });
});
