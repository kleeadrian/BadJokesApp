const request = require('supertest');
const app = require('../server');

describe('Bad Jokes API', () => {
    // ── Original endpoints ──────────────────────────────────────────────────

    test('GET /api/joke returns a random joke', async () => {
        const res = await request(app).get('/api/joke');
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('setup');
        expect(res.body).toHaveProperty('punchline');
        expect(res.body).toHaveProperty('category');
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
        expect(res.body).toHaveProperty('category');
    });

    test('GET /api/joke/:id returns 404 for missing joke', async () => {
        const res = await request(app).get('/api/joke/9999');
        expect(res.statusCode).toBe(404);
        expect(res.body).toHaveProperty('error');
    });

    test('POST /api/joke creates a new joke', async () => {
        const newJoke = { setup: "Test setup?", punchline: "Test punchline!", category: "test" };
        const res = await request(app)
            .post('/api/joke')
            .send(newJoke)
            .set('Content-Type', 'application/json');
        expect(res.statusCode).toBe(201);
        expect(res.body.setup).toBe(newJoke.setup);
        expect(res.body.category).toBe('test');
    });

    test('POST /api/joke uses default category when not provided', async () => {
        const newJoke = { setup: "No category?", punchline: "Still funny!" };
        const res = await request(app)
            .post('/api/joke')
            .send(newJoke)
            .set('Content-Type', 'application/json');
        expect(res.statusCode).toBe(201);
        expect(res.body.category).toBe('general');
    });

    // ── Search ──────────────────────────────────────────────────────────────

    test('GET /api/jokes/search returns matching jokes', async () => {
        const res = await request(app).get('/api/jokes/search?q=coffee');
        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
        expect(res.body[0].setup.toLowerCase()).toContain('coffee');
    });

    test('GET /api/jokes/search is case-insensitive', async () => {
        const res = await request(app).get('/api/jokes/search?q=ATOMS');
        expect(res.statusCode).toBe(200);
        expect(res.body.length).toBeGreaterThan(0);
    });

    test('GET /api/jokes/search returns empty array for no matches', async () => {
        const res = await request(app).get('/api/jokes/search?q=xyzzynonexistent');
        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBe(0);
    });

    test('GET /api/jokes/search returns 400 when q is missing', async () => {
        const res = await request(app).get('/api/jokes/search');
        expect(res.statusCode).toBe(400);
        expect(res.body).toHaveProperty('error');
    });

    // ── Categories ──────────────────────────────────────────────────────────

    test('GET /api/jokes/categories returns list of categories', async () => {
        const res = await request(app).get('/api/jokes/categories');
        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body).toContain('science');
        expect(res.body).toContain('food');
    });

    test('GET /api/jokes/category/:category returns a joke in that category', async () => {
        const res = await request(app).get('/api/jokes/category/food');
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('setup');
        expect(res.body.category).toBe('food');
    });

    test('GET /api/jokes/category/:category returns 404 for unknown category', async () => {
        const res = await request(app).get('/api/jokes/category/nonexistent');
        expect(res.statusCode).toBe(404);
        expect(res.body).toHaveProperty('error');
    });

    // ── Update ──────────────────────────────────────────────────────────────

    test('PUT /api/joke/:id updates an existing joke', async () => {
        const update = { setup: "Updated setup?", punchline: "Updated punchline!", category: "updated" };
        const res = await request(app)
            .put('/api/joke/2')
            .send(update)
            .set('Content-Type', 'application/json');
        expect(res.statusCode).toBe(200);
        expect(res.body.setup).toBe(update.setup);
        expect(res.body.punchline).toBe(update.punchline);
        expect(res.body.category).toBe(update.category);
        expect(res.body.id).toBe(2);
    });

    test('PUT /api/joke/:id partially updates a joke', async () => {
        const before = await request(app).get('/api/joke/3');
        const res = await request(app)
            .put('/api/joke/3')
            .send({ setup: "Only setup changed?" })
            .set('Content-Type', 'application/json');
        expect(res.statusCode).toBe(200);
        expect(res.body.setup).toBe('Only setup changed?');
        expect(res.body.punchline).toBe(before.body.punchline);
    });

    test('PUT /api/joke/:id returns 404 for missing joke', async () => {
        const res = await request(app)
            .put('/api/joke/9999')
            .send({ setup: "Ghost?" })
            .set('Content-Type', 'application/json');
        expect(res.statusCode).toBe(404);
        expect(res.body).toHaveProperty('error');
    });

    test('PUT /api/joke/:id returns 400 when body has no fields', async () => {
        const res = await request(app)
            .put('/api/joke/1')
            .send({})
            .set('Content-Type', 'application/json');
        expect(res.statusCode).toBe(400);
        expect(res.body).toHaveProperty('error');
    });

    // ── Delete ──────────────────────────────────────────────────────────────

    test('DELETE /api/joke/:id removes a joke and returns 204', async () => {
        // First create a joke to delete so we don't disturb seed data
        const created = await request(app)
            .post('/api/joke')
            .send({ setup: "Doomed?", punchline: "Yes.", category: "test" })
            .set('Content-Type', 'application/json');
        const id = created.body.id;

        const del = await request(app).delete(`/api/joke/${id}`);
        expect(del.statusCode).toBe(204);

        const get = await request(app).get(`/api/joke/${id}`);
        expect(get.statusCode).toBe(404);
    });

    test('DELETE /api/joke/:id returns 404 for missing joke', async () => {
        const res = await request(app).delete('/api/joke/9999');
        expect(res.statusCode).toBe(404);
        expect(res.body).toHaveProperty('error');
    });
});
