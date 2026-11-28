# Stockroom — Warehouse Management System

A responsive warehouse floor and inventory application built for the IIT Bombay Full-Stack Software Engineer design round. The UI is React + TypeScript; the API is Django REST Framework with SQLite for local evaluation.

## Repositories and demo

- UI repository: [Ashtta/warehouse-ui](https://github.com/Ashtta/warehouse-ui)
- API repository: [Ashtta/warehouse-api](https://github.com/Ashtta/warehouse-api) — [API setup and routes](https://github.com/Ashtta/warehouse-api/blob/main/README.md)
- Hosted UI / API: **not deployed yet**
- Browser login: `/` (local UI at `http://127.0.0.1:5173/`)
- Demo usernames: `demo_admin`, `demo_auditor`, `demo_technician`. Passwords are injected via environment variables and are intentionally not checked in.

## Requirements and local run

Supported runtimes: Python 3.10+ and Node.js 20+. Start the API and UI in separate terminals. The evaluator supplies the demo account variables; for local use set your own disposable passwords in the shell or an ignored `.env` file.

API setup/migrate/seed instructions are in the [API README](https://github.com/Ashtta/warehouse-api/blob/main/README.md). In brief: create a virtual environment, `pip install -r requirements.txt`, set `SQLITE_PATH` and the three `EVAL_*_PASSWORD` values, then run `python manage.py migrate --noinput` and `python manage.py seed_demo`.

UI:

```sh
npm install
npm start
```

The dev server honors `HOST` and `PORT` via Vite. `API_BASE_URL` (or `VITE_API_BASE_URL` / `REACT_APP_API_BASE_URL`) configures the API origin. The test target reads `UI_BASE_URL` or `BASE_URL`.

## Tests

Run `npm test` from `warehouse-ui` after both servers are running and the three roles are seeded. Playwright uses Chromium, the supplied local `EVAL_*` credentials, and outputs the complete JSON report to `PLAYWRIGHT_JSON_OUTPUT_FILE` when set. The suite covers technician load/unload, auditor read-only UI and seven-day chart plus API denial, and admin account creation and protection against self-disable/self-demotion. Verified locally with Node.js v26.13.1, npm 11.20.0, Django 5.2.19 and Python 3.10.7: `npm install` succeeded (0 reported vulnerabilities), `npm run build` succeeded, fresh migrations and `seed_demo` succeeded, and `npm test` passed **3/3 tests** in 31.5 seconds. The full JSON result is [playwright-report.json](playwright-report.json). Tests ran against the built UI served locally and the local Django API; credentials were disposable local-only values.

## Design and AI

- [Design decisions, data model, validation and limitations](DESIGN.md)
- [AI usage and verification record](AI_USAGE.md)

## Current limitations

Public UI and API repositories are available at the links above. Hosted deployments have not been configured. The API uses SQLite locally and supports PostgreSQL via `DATABASE_URL` for hosting. Synthetic historical occupancy is fixed seed data and does not recalculate when current pallets change. Re-seeding restores the standard synthetic history and fills missing sample stock without replacing occupied bays.

## Free hosted demo deployment

The assessment's hosted-demo requirement is not completed yet. The deployment target is Render Free: create the API service and a PostgreSQL database using the [API deployment instructions](https://github.com/Ashtta/warehouse-api#free-render-deployment), then create this repository as a **Static Site** with build command `npm ci && npm run build` and publish directory `dist`. Set the UI build environment variable `API_BASE_URL` to `https://<api-service>.onrender.com`. After Render assigns the UI URL, set the API's `CORS_ALLOWED_ORIGINS` to that exact HTTPS origin and redeploy the API.

Configure the hosted demo passwords only in Render's environment-variable settings. Render Free web services can sleep while idle; Render Free Postgres expires 30 days after creation. The service may cold-start, and the database expiration must be disclosed in the submission form. Creating the services requires connecting the GitHub repositories to a Render account.
