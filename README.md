# Stockroom — Warehouse Management System

A responsive warehouse floor and inventory application built for the IIT Bombay Full-Stack Software Engineer design round. The UI is React + TypeScript; the API is Django REST Framework with SQLite for local evaluation and PostgreSQL for the hosted demo.

## Repositories and hosted demo

- UI repository: [Ashtta/warehouse-ui](https://github.com/Ashtta/warehouse-ui)
- API repository: [Ashtta/warehouse-api](https://github.com/Ashtta/warehouse-api) — [API setup and routes](https://github.com/Ashtta/warehouse-api/blob/main/README.md)
- Hosted UI: https://warehouse-ui-7wyt.onrender.com
- Hosted API: https://warehouse-api-xy5t.onrender.com
- API health check: https://warehouse-api-xy5t.onrender.com/health/
- Browser login: https://warehouse-ui-7wyt.onrender.com/
- Demo usernames: `demo_admin`, `demo_auditor`, `demo_technician`. Hosted passwords are provided separately in the assessment form and are intentionally not checked in.

The hosted UI and API were deployed on Render Free and manually checked with all three roles. Free services can sleep while idle, so the first request may have a cold-start delay. The free PostgreSQL database is scheduled to expire on December 28, 2026; disclose this limitation in the assessment form. No paid hosting or custom domain is used.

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

Run `npm test` from `warehouse-ui` after both servers are running and the three roles are seeded. Playwright uses Chromium, the supplied local `EVAL_*` credentials, and outputs the complete JSON report to `PLAYWRIGHT_JSON_OUTPUT_FILE` when set. The suite covers technician load/unload, auditor read-only UI and seven-day chart plus API denial, and admin account creation and protection against self-disable/self-demotion. Verified locally with Node.js v26.13.1, npm 11.20.0, Django 5.2.19 and Python 3.10.7: `npm install` succeeded (0 reported vulnerabilities), `npm run build` succeeded, fresh migrations and `seed_demo` succeeded, and `npm test` passed **3/3 tests** in 31.5 seconds. The full JSON result is [playwright-report.json](playwright-report.json). Tests ran against the built UI served locally and the local Django API using disposable local-only credentials; the Playwright suite was not run against the hosted services.

## Design and AI

- [Design decisions, data model, validation and limitations](DESIGN.md)
- [AI usage and verification record](AI_USAGE.md)

## Known limitations

Synthetic historical occupancy is fixed seed data and does not recalculate when current pallets change. Re-seeding restores the standard synthetic history and fills missing sample stock without replacing occupied bays. The Render Free API may sleep while idle, and the hosted free PostgreSQL database expires on December 28, 2026. These hosted limitations must be disclosed in the assessment form.

## Free hosted demo deployment

The API is deployed as a Render Web Service backed by Render PostgreSQL. The UI is deployed as a Render Static Site. The API uses `DATABASE_URL` for the internal PostgreSQL connection, while the UI build uses `API_BASE_URL=https://warehouse-api-xy5t.onrender.com`; API CORS is configured for the exact hosted UI origin. Deployment setup, build/start commands, and environment variables are documented in the [API README](https://github.com/Ashtta/warehouse-api#free-render-deployment). Hosted passwords are configured only in Render environment settings and are supplied separately in the assessment form.
