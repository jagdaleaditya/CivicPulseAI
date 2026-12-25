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

1. The React client sends a signed-in citizen’s draft to Express. A small multinomial Naive Bayes model trained on synthetic English examples classifies the title and description on the server. This requires no external API. It can miss unfamiliar wording or languages.
2. For weak matches, keyword rules suggest a category. Safety keywords determine priority, the first 20 words provide a summary, and a fixed category table selects the department. The review displays the source. The optional Groq integration is disabled by default.
3. The server checks up to 50 open reports in the same category at the same case-insensitive location. It flags descriptions with a word-set Jaccard similarity of at least 0.65. This heuristic can miss differently written addresses or paraphrases.
4. The citizen can edit the draft or confirm the review. The API binds the result to that user and text for 30 minutes, rechecks duplicates on save, and records the report in Supabase PostgreSQL. Editing a pending report runs a new review.
5. Admins can correct the category and priority, then move the report from Pending to In Progress or Resolved. The citizen view refreshes on navigation, window focus or manual refresh.

## Run locally

Use Node.js 24 and npm. Install both sets of dependencies from the repository root.

```sh
npm ci --prefix server
npm ci --prefix client
npm run dev:local --prefix client
```

Open the URL printed by Vite. This one-command development mode runs Express with local SQLite storage at `server/local.sqlite`. No hosted credentials are required. Local accounts persist across restarts. Sessions expire on restart unless you set a persistent JWT secret. Use the demo for admin access or run `CIVIC_LOCAL=1 node generateAdmin.js` from `server/` in a private terminal to create a local admin. Use test data only.

## Connect Supabase

Follow the [Supabase setup and data transfer guide](docs/supabase.md). The API uses a PostgreSQL session pool with a private `civicpulse` schema. The existing citizen and admin sign-in flows use bcrypt and JWTs. Keep all database credentials on the server. The demo works even if the hosted database is paused.

## Verify and deploy

```sh
npm test --prefix server
npm run lint --prefix client
npm run build --prefix client
```

The Node tests use an in-memory database, synthetic accounts and simulated model responses. They cover review validation, uploads, ownership, deduplication, editing and admin resolution. To run the same tests on PostgreSQL, create a disposable local database named `civic_test`. In the server directory, set `DATABASE_URL` to that local database, run `npm run db:setup`, then run `CIVIC_TEST_DATABASE_URL="$DATABASE_URL" npm test`. The integration tests write synthetic data and accept only a loopback connection to that test database.

- **Render** — Set the root to `server`, install with `npm ci`, start with `npm start` and configure the server variables. Set `NODE_ENV=production`. New photos are compressed to WebP and stored privately with the report. No persistent disk is required.
- **Health check** — Use `GET /api/health` for database readiness. A 200 response means the schema check passed. A 503 indicates a connection or schema problem. The root URL only verifies that Express is running.
- **Vercel** — Set the root to `client`, build with `npm run build` and serve `dist`. Set `VITE_API_URL` to the deployed API origin without `/api`. The legacy variable `VITE_API_BASE_URL` is also accepted.
- **Release** — Deploy the API and client together. Existing admins must log in again to obtain an admin-scoped session. Check registration, report review, photo loading and admin updates on staging before moving the production domain.

## Implementation

React 19, Vite, React Router, Leaflet, Lucide, Express 5, Supabase PostgreSQL, JWT, bcrypt, Multer, Sharp and an optional Groq SDK. The interface uses locally hosted DM Sans and Manrope fonts, OpenStreetMap tiles and an original AI-generated Pune illustration.
