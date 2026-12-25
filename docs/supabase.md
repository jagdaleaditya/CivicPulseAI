# CivicPulse on Supabase PostgreSQL

This version uses Supabase for the database. Express still handles user registration, admin sign-in, report ownership, image access and AI requests. The browser only needs the Express API URL. The demo keeps sample data in the browser tab.

[Supabase pricing](https://supabase.com/pricing) lists a pause after one week of inactivity for free projects. Check availability before interviews and keep independent backups. The public demo still works when the database is paused, provided the frontend is online.

## 1. Set up the hosted project

1. In the [Supabase dashboard](https://supabase.com/dashboard), create or select a dedicated project and store its database password in a password manager.
2. Choose **Connect → Session pooler**. Copy the PostgreSQL URI for port 5432. Keep the supplied username (typically `postgres.PROJECT_REF`) and host. Replace the password placeholder with the URL-encoded database password. [Connection options](https://supabase.com/docs/guides/database/connecting-to-postgres) explain the session pooler and IPv4 support.
3. Save the URI privately as `DATABASE_URL` in your backend host's environment. For setup from your machine, copy [server/.env.example](../server/.env.example) to `server/.env` and set the same value. Never put the URI in a Vite variable or commit it. Use a fresh, long random `JWT_SECRET` so old sessions cannot access new records with reused IDs. Keep `ENABLE_GROQ=0` for local classification. Only enabling Groq and providing a key sends the title and description to an external provider. Check billing and update the privacy notice before enabling it.
4. In Supabase SQL Editor, run [schema.sql](../server/config/schema.sql) as the database owner. Alternatively, run the commands below from the repository root. Use owner credentials for setup, import and admin management only. The database tables use row-level security and a private schema, with access mediated by Express. Leave the schema out of the exposed Data API schemas.

```sh
npm ci --prefix server
npm run db:setup --prefix server
npm run db:check --prefix server
```

Setup creates the missing schema, tables and indexes. It preserves existing records. The check reads column metadata without returning user data. If the host needs a custom trust chain, use the Supabase project CA certificate as `PG_CA_CERT`. Keep TLS verification enabled.

After setup, run [api-role.sql](../server/config/api-role.sql) once as owner. Set a strong random password using the private psql command `\password civicpulse_api` as a role administrator. For Render, use the same session pooler host with username `civicpulse_api.PROJECT_REF` and this dedicated password. This role can read accounts, register citizens and manage reports. It cannot create admins. Keep the owner URI off Render.

## 2. Restore old records if available

Skip this section for a fresh start. Import before the first registration or admin setup. A new project starts empty. The original database is never contacted.

Use trusted **JSON arrays** from a local Workbench export in a private folder outside the repository. Required names and columns are below. A SQL dump needs to be restored to an isolated local database and exported in this shape first.

| File | Fields |
| --- | --- |
| `users.json` | id, name, email, password, created_at |
| `admins.json` (optional) | id, name, email, password |
| `complaints.json` | id, user_id, title, description, category, location, image, status, priority, summary, department, created_at |

Passwords must be existing bcrypt hashes. All users in the citizen table receive the citizen role. Import only trusted staff records into admins. Use timestamps with an offset or UTC. Image values are filenames, and the image files must be restored separately to the API's persistent upload directory. Keep the exports private.

From the server directory, validate the import first.

```sh
npm run db:import -- /private/path/to/export
```

The validator inserts the data inside a transaction, checks constraints, prints counts and rolls everything back. Compare the counts to your backup. To save the records, run the following command.

```sh
npm run db:import -- /private/path/to/export --apply
```

The importer refuses nonempty tables and restores the next ID for each table. It runs in one transaction. Retain the original export until you have checked sign-in, report ownership and photo availability.

## 3. Deploy and verify

- In `server/`, run `node generateAdmin.js` in a private terminal if you need an admin. Supplying an existing admin email updates that account.
- Deploy the updated `server/` to Render with `npm ci`, `npm start`, `NODE_ENV=production`, the new `DATABASE_URL`, `JWT_SECRET` and optional Groq settings. Remove old database variables from this service and leave `CIVIC_LOCAL` unset. This build ignores the old DB host settings. New photos are decoded and stored with each report as WebP up to 512 KiB. The API refuses new photos above 350 MiB database usage to reserve space for text. This check is a buffer, not a hard quota. Only imported legacy files require `UPLOAD_DIR`.
- Visit `/api/health` on the API origin. Confirm HTTP 200 and `"database":"ready"`. A 503 indicates a connectivity or schema issue. The root endpoint only checks whether Express is running.
- Deploy the matching `client/` build to Vercel with `VITE_API_URL` set to the API origin, without `/api`. Test a real citizen registration, a report with a photo, an admin update and a citizen refresh. **Try demo** runs independently and cannot confirm database health.
