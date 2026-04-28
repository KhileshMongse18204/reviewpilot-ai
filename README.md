# ReviewPilot AI

AI-powered GitHub pull request review assistant.

This project follows the planned flow structure:

- React + Vite frontend in `src/`
- Express backend in `reviewpilot-backend/`
- Backend split into routes, controllers, middleware, services, and utils
- GitHub OAuth login
- HttpOnly JWT cookie session
- GitHub repository and pull request fetching
- MVP AI review route
- GitHub webhook receiver route

## Frontend Setup

```bash
npm install
npm run dev
```

Frontend URL:

```txt
http://localhost:5173
```

## Backend Setup

```bash
cd reviewpilot-backend
npm install
cp .env.example .env
npm run dev
```

Backend URL:

```txt
http://localhost:5000
```

## GitHub OAuth App Settings

```txt
Homepage URL:
http://localhost:5173

Authorization callback URL:
http://localhost:5000/api/auth/github/callback
```

Add your OAuth values in `reviewpilot-backend/.env`.

## Backend Routes

```txt
GET  /api/auth/github
GET  /api/auth/github/callback
GET  /api/auth/me
POST /api/auth/logout

GET  /api/pr/repos
GET  /api/pr?owner=<owner>&repo=<repo>
GET  /api/pr/files?owner=<owner>&repo=<repo>&pullNumber=<number>
POST /api/pr/review

POST /api/webhook/github
```

## Current MVP Flow

1. User clicks Sign in with GitHub.
2. Backend redirects user to GitHub OAuth.
3. GitHub redirects to backend callback.
4. Backend exchanges code for access token.
5. Backend stores user session in HttpOnly JWT cookie.
6. Frontend checks `/api/auth/me`.
7. Dashboard loads repositories from `/api/pr/repos`.
8. Dashboard loads open PRs for selected repo.
9. User clicks Review to generate and optionally post an MVP review comment.

## Important Security Note

For learning/MVP, the GitHub access token is stored inside an HttpOnly JWT cookie. For production, store tokens server-side in a database or encrypted token vault.
