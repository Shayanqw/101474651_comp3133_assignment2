# Deployment guide (rubric Part I)

## Backend (GraphQL)

1. Create a **MongoDB** database (MongoDB Atlas free tier, or Render/Railway Mongo add-on).
2. Deploy the `backend` folder to **Render**, **Railway**, or **Fly.io** as a Node web service.
   - **Render:** connect GitHub, use [`render.yaml`](render.yaml) or create a Web Service with **Root Directory** = `backend`, build `npm install`, start `npm start`.
3. Set environment variables on the host:

| Variable | Example |
|----------|---------|
| `MONGO_URI` | `mongodb+srv://...` or `mongodb://host:27017/dbname` |
| `JWT_SECRET` | Long random string |
| `PORT` | Often set automatically (e.g. `4000` or host default) |
| `CORS_ORIGIN` | Your live frontend URL(s), comma-separated: `https://your-site.netlify.app` |
| `CORS_ALLOW_LOCALHOST_PORTS` | Omit or set to `0` in **production**. Only use `1` for local Docker / `ng serve` when the dev server might use a non-4200 port. |

4. Confirm `GET https://your-api.onrender.com/health` returns `{"ok":true}`.
5. **Seed instructor test user** (same DB as production), from your machine with Atlas connection string or one-off job:

   ```powershell
   cd backend
   $env:MONGO_URI="your-atlas-or-prod-uri"
   npm run seed:test-user
   ```

6. Copy the deployed GraphQL URL (e.g. `https://your-api.onrender.com/graphql`) into Angular [`environment.prod.ts`](101474651_comp3133_assignment2/src/environments/environment.prod.ts) as `graphqlUri` and set `apiBaseUrl` to the same origin without `/graphql`.

## Frontend (Angular static)

1. Update `graphqlUri` and `apiBaseUrl` in `environment.prod.ts`, then:

   ```powershell
   cd 101474651_comp3133_assignment2
   npm ci
   npx ng build --configuration production
   ```

2. Deploy **`dist/101474651_comp3133_assignment2/browser`** to **Netlify** or **Vercel** (drag-and-drop or Git integration).
3. If using Netlify with the provided [`netlify.toml`](101474651_comp3133_assignment2/netlify.toml), set the site **base directory** to `101474651_comp3133_assignment2` in the Netlify UI, or move `netlify.toml` to repo root and adjust `publish` path.

4. Revisit backend `CORS_ORIGIN` to include the exact deployed frontend URL (no trailing slash mismatch).

## Smoke test before submission

- Incognito: login with seeded credentials, CRUD employees, search, logout.
- Postman against production `/graphql` with Bearer token for protected operations.
