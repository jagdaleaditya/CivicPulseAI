# CivicPulse AI

Report a broken streetlight, review a proposed fix request and follow it through the city team's queue. CivicPulse is an independent civic reporting project by [Aditya Jagdale](https://github.com/jagdaleaditya) in Pune, India. It does not dispatch municipal crews or emergency services.

[Project website](https://civic-pulse-ai-three.vercel.app/#home) · [Issues](https://github.com/jagdaleaditya/CivicPulseAI/issues) · [LinkedIn](https://www.linkedin.com/in/jagdaleaditya)

![CivicPulse homepage featuring Pune’s Shaniwar Wada](docs/home.webp)

## Try both sides in a minute

Choose **Try demo** on the homepage. Open the water leak, switch to **Admin**, update the priority and status, and switch back to **Citizen** to see the change. Or create your own report, add a photo, then review and submit it. Sample reports stay in the current browser tab. Reset them with the circular arrow in the demo bar. Routing in this mode uses local rules.

| Module | What you can do |
| --- | --- |
| Citizen | Register, sign in, describe an issue, attach a photo, type a location or drop a pin, review routing, edit a pending report, filter reports and track progress. |
| Admin | Review the queue, search by title, location, citizen or ID, filter by department, category, priority or status, correct routing and update progress. |

![Citizen dashboard with sample data](docs/overview.webp)

## How a report moves through the system

1. The React client sends a signed-in citizen’s draft to Express. The title and description go to Groq. The separate photo and location fields stay out of the model input.
2. The server validates the model’s category, priority and summary. A fixed category table selects the department. Missing credentials, invalid output and provider errors trigger a labeled rule-based review.
3. The server checks up to 50 open reports in the same category at the same case-insensitive location. It flags descriptions with a word-set Jaccard similarity of at least 0.65. This heuristic can miss differently written addresses or paraphrases.
4. The citizen can edit the draft or confirm the review. The API binds the result to that user and text for 30 minutes, rechecks duplicates on save, and records the report in MySQL. Editing a pending report runs a new review.
5. Admins can correct the category and priority, then move the report from Pending to In Progress or Resolved. The citizen view refreshes on navigation, window focus or manual refresh.

## Run locally

Use Node.js 24 and npm. Install both sets of dependencies from the repository root.

```sh
npm ci --prefix server
npm ci --prefix client
npm run dev:local --prefix client
```

Open the URL printed by Vite. This one-command development mode runs Express with local SQLite storage at `server/local.sqlite`. No hosted credentials are required. Local accounts persist across restarts. Sessions expire on restart unless you set a persistent JWT secret. Use the demo for admin access or run `CIVIC_LOCAL=1 node generateAdmin.js` from `server/` in a private terminal to create a local admin. Use test data only.

## Connect MySQL and Groq

MySQL Workbench is a desktop client. The API needs a running MySQL server and network access to it, even when Workbench is closed.

1. Copy [server/.env.example](server/.env.example) to `server/.env`. Set a random `JWT_SECRET` and either `DATABASE_URL` or the five `DB_*` fields. Keep secrets in the server environment. Set `GROQ_API_KEY` to enable model-backed analysis. The optional `GROQ_MODEL` defaults to `llama-3.1-8b-instant`.
2. For a **new database**, select the empty schema in Workbench and run [schema.sql](server/config/schema.sql). For an **existing database**, start with `npm run db:check --prefix server`. This read-only check verifies required tables and columns. Compare existing types and constraints with the schema before making changes. The script does not migrate existing tables.
3. In `server/`, run `node generateAdmin.js` only if you need to create or update a staff account. Run `npm start` for the API.
4. In `client/`, run `npm run dev`. The normal development server proxies requests to port 5000. Leave `CIVIC_LOCAL` unset for MySQL. Use [client/.env.example](client/.env.example) when the API runs on another origin.

## Verify and deploy

```sh
npm test --prefix server
npm run lint --prefix client
npm run build --prefix client
```

The Node tests use an in-memory database, synthetic accounts and simulated model responses. They cover review validation, uploads, ownership, deduplication, editing and admin resolution. For MySQL integration tests on Unix, use a disposable, socket-only instance with the schema loaded in `civic_test`. Set `CIVIC_TEST_SOCKET` to its socket path for the test command. This mode assumes local root access with an empty password and writes test records. Never point it at a shared database.

- **Render** — Set the root to `server`, install with `npm ci`, start with `npm start` and configure the server variables. Set `NODE_ENV=production`. Attach a persistent disk and set `UPLOAD_DIR` to its mount path. Without persistent storage, photos can disappear on redeploy. Migrate existing uploads if changing paths.
- **Health check** — Use `GET /api/health` for database readiness. A 200 response means the schema check passed. A 503 indicates a connection or schema problem. The root URL only verifies that Express is running.
- **Vercel** — Set the root to `client`, build with `npm run build` and serve `dist`. Set `VITE_API_URL` to the deployed API origin without `/api`. The legacy variable `VITE_API_BASE_URL` is also accepted.
- **Release** — Deploy the API and client together. Existing admins must log in again to obtain an admin-scoped session. Check registration, report review, photo loading and admin updates on staging before moving the production domain.

## Implementation

React 19, Vite, React Router, Leaflet, Lucide, Express 5, MySQL 8, JWT, bcrypt, Multer and the Groq SDK. The interface uses locally hosted DM Sans and Manrope fonts, OpenStreetMap tiles and an original AI-generated Pune illustration.
