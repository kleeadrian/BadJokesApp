# Bad Jokes App

A simple Node.js + Express web app that serves bad jokes. Built to demonstrate GitHub Actions CI/CD pipelines.

## What this demo shows

This app **intentionally contains poor code quality** so GitHub Actions has plenty to flag. Look for:

- `var` instead of `let` / `const`
- `==` instead of `===`
- Unused variables (`unusedVariable`, `anotherUnused`, `unusedFrontendVar`)
- Dead code (`calculateJokeScore`, `formatJoke`, `doStuff`)
- Inconsistent semicolons
- Inconsistent quote styles
- Empty `catch` block behavior
- Missing input validation
- `console.log` left in production code

## Running locally

```bash
npm install
npm start
```

Then open http://localhost:3000

## Available scripts

| Script | What it does |
|---|---|
| `npm start` | Run the server |
| `npm test` | Run Jest test suite |
| `npm run lint` | Run ESLint (will fail — that's the point) |
| `npm run format` | Run Prettier in check mode (will fail) |

## GitHub Actions workflow

[.github/workflows/ci.yml](.github/workflows/ci.yml) defines four jobs that run on every push and PR to `main`:

1. **Lint** — runs ESLint in parallel on **Ubuntu, Windows, and macOS** (3-way OS matrix)
2. **Format check** — runs Prettier, catches formatting drift
3. **Test** — runs Jest across Node 18 and Node 20 (matrix build)
4. **Security audit** — runs `npm audit`

The lint job uses a matrix strategy with `fail-fast: false`, so all three OS runners
spin up concurrently and one failure won't cancel the others — great for showing how
GitHub Actions parallelizes work across runners.

## API endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/joke` | Random bad joke |
| GET | `/api/jokes` | All jokes |
| GET | `/api/joke/:id` | Specific joke by id |
| POST | `/api/joke` | Add a new joke |
