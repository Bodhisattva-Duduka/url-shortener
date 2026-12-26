# Production deployment

This repository uses two Vercel projects connected to the same GitHub repository. Both projects use `main` as their Production Branch. The Vercel configuration disables automatic Git deployments from every other branch.

## Environment variables

The application requires these variables:

| Project | Variable | Purpose | Vercel scope |
| --- | --- | --- | --- |
| Frontend | `VITE_API_BASE_URL` | Public origin of the backend, used for API requests and shortcode routing | Production; local `.env.local` |
| Backend | `MONGODB_URI` | MongoDB Atlas connection string | Production Secret; local `.env` |
| Backend | `CLIENT_URL` | Public frontend origin used to create and look up shortened URLs | Production; local `.env` |
| Backend | `PORT` | Local server listen port | Local `.env` only; Vercel supplies its own port |

`VITE_API_BASE_URL` is public and is included in the built frontend. It must only contain the backend origin, not credentials or private tokens. `MONGODB_URI` stays exclusively in the backend project. The existing application has no JWT or other secret variable.

For local development, copy `client/.env.example` to `client/.env.local` and `server/.env.example` to `server/.env`, then enter your local backend and Atlas values. Both `.env` files are ignored by Git. Commit only the example files.

## MongoDB Atlas

If Atlas is already set up for local use, keep that database user and cluster if appropriate. For the production connection:

1. In Atlas, open **Database & Network Access → Database Access** and create a database user for the application. Grant it only the permissions it needs on the application database; don’t use an Atlas account or an admin database user as the app credential.
2. Under **Network Access → IP Access List**, allow Vercel’s outbound addresses if your Vercel plan has Static IPs enabled. Vercel’s default function egress addresses are dynamic and aren’t published as a fixed allowlist. Static IPs are available on Pro and Enterprise; Secure Compute is an Enterprise option. [Vercel Static IPs](https://vercel.com/docs/networking/static-ips)
3. In Atlas, open **Database → Connect → Drivers**, select Node.js, and copy the SRV connection string. Put the database name in its path, replace the username/password placeholders, and URL-encode reserved characters in credentials if needed. [Atlas connection strings](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/)
4. Save the finished string as the backend project’s Production `MONGODB_URI` Secret in Vercel. Never put it in the frontend project or GitHub.

Atlas warns that `0.0.0.0/0` allows connections from anywhere. Use Vercel Static IPs when you need an IP-restricted Atlas list. If you choose public access because Static IPs aren’t available on your plan, keep the database user least-privileged and use a strong password. [Atlas IP access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/)

## Frontend Vercel project

1. Import the GitHub repository as a Vercel project.
2. Set **Root Directory** to `client` and **Production Branch** to `main`.
3. Use Vite, build command `npm run build`, and output directory `dist`.
4. After the backend has deployed, add Production variable `VITE_API_BASE_URL` with the backend project’s production origin, without a trailing slash.
5. Assign the public domain to this project and set the backend’s Production `CLIENT_URL` to that exact origin.
6. Redeploy the backend after changing `CLIENT_URL`.

`client/vercel.json` sends root paths matching a valid short code to the backend. The backend responds with the redirect, so the short link uses the public frontend domain in the browser.

## Backend Vercel project

1. Import the same GitHub repository as a second Vercel project.
2. Set **Root Directory** to `server` and **Production Branch** to `main`.
3. Use the Express framework detection. Leave Build Command and Output Directory at their defaults; `src/server.ts` exports the Express app for Vercel. Local commands continue to use `src/local-server.ts`.
4. Add Production `MONGODB_URI` as a Secret. If the public frontend origin is already known, set `CLIENT_URL` now; otherwise set it after the frontend deploys.
5. Deploy `main`, then copy the backend project’s production URL into the frontend’s `VITE_API_BASE_URL`.

The backend reuses its Mongoose connection and connection pool across warm function invocations. CORS allows the configured `CLIENT_URL` and `http://localhost:5173` for local development.

## GitHub automatic deployments

Connect both Vercel projects to the same GitHub repository. Confirm `main` is the Production Branch for both, and keep the committed Vercel Git configuration that allows automatic deployments only from `main`. If available in the project’s monorepo settings, enable skipping deployments when there are no changes in that project’s root directory.

After you commit and push to `main`, Vercel builds and updates the production deployment automatically. No manual deploy command is needed. Vercel environment variable changes take effect on a new deployment, so redeploy after changing one in the dashboard. [Vercel environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables)
