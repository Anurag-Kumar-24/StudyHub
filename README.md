# STUDYHUB

STUDYHUB is a student workspace for organizing study tasks and tracking academic and personal routines. The owner reports that the deployment is working. The public URL is not recorded in this repository.

## Features

- **Overview and analytics:** a dashboard with summaries of your workspace activity.
- **Study planner:** organize subjects, study tasks, schedules, priorities, and completion.
- **AI Study Coach:** ask Gemini for study guidance based on your subjects, unfinished tasks, and exam dates from your workspace.
- **Exam preparation:** track exams, chapters, revision dates, and notes.
- **Attendance tracker:** record classes and attendance, and set a target threshold.
- **Meals and water:** log meals, estimated calories, and water intake against personal goals.
- **Coding practice:** work through the included question bank, run test cases, and save submissions or bookmarks.
- **Profiles and settings:** choose an avatar and theme, manage goals, and use a guest session or registered account.

## Deployment status

**Status: deployed and reported working.** The repository contains a production build and an Express server that serves the built app and its API. The deployment URL and hosting provider are not recorded here. The Gemini Study Coach additionally requires `GEMINI_API_KEY` to be configured as a server-side environment variable in the deployment.

The server currently listens on port `3000`. A deployment host must support a persistent Node.js server and provide durable storage for the SQLite database, or configure Supabase for hosted persistence. If the host uses temporary local storage, account and workspace data can be lost when the instance is replaced.

## Run locally

### Requirements

- Node.js with support for the built-in `node:sqlite` module (Node.js 22.5 or newer), or a compatible current Bun runtime.
- npm or Bun.

### Start the development server

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The development server uses Vite middleware through the Express server.

### Build and run in production mode

```bash
npm install
npm run build
```

Then start the server with `NODE_ENV=production` and `npm start`. The production server serves files from `dist/` and uses the same API server. Set deployment secrets in the host's environment configuration; do not commit secret values.

## Data and account modes

- **Guest mode** keeps its demo workspace in the current browser's local storage. It is isolated from registered accounts and is not synced between browsers or devices. Clearing browser storage can remove guest data.
- **Local account mode** stores registered accounts and workspaces in `data/studyhub.db` using SQLite. Keep this file on durable storage and back it up if the data matters.
- **Supabase mode** is optional. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` and configure the project using [`supabase/schema.sql`](supabase/schema.sql). These `VITE_` values are included in the browser build, so use only the Supabase anon/public key and enable the provided Row Level Security policies. Never put a service-role key in a `VITE_` variable.

The local account API uses `SESSION_SECRET` to sign session cookies. Set a long, stable secret in deployment. If it is omitted, the server creates a temporary secret at startup, so existing sessions become invalid after a restart.

### AI Study Coach

The coach sends the student's question plus up to 12 subjects, open tasks, and exams to the Gemini API from the server. It leaves profile details, attendance, meals, and credentials out of the request. The API key stays on the server. Add `GEMINI_API_KEY` to the deployment environment and redeploy to enable the feature; without it, the rest of STUDYHUB remains available.

## Testing

Run `npm test` for unit tests covering attendance threshold calculations and AI coach input limits and prompt construction. Run `npm run lint` for TypeScript checking and `npm run build` to verify the production frontend build.

## Configuration

See [`.env.example`](.env.example) for the available variables:

| Variable | Purpose |
| --- | --- |
| `SESSION_SECRET` | Stable secret for signing local account sessions. Set this in deployed environments. |
| `VITE_SUPABASE_URL` | Optional Supabase project URL, available to the client build. |
| `VITE_SUPABASE_ANON_KEY` | Optional Supabase public anon key, available to the client build. |
| `CODE_SANDBOX_API_URL` | Optional HTTPS endpoint for an external code execution service. |
| `CODE_SANDBOX_API_KEY` | Optional credential for that external service. Keep server-side only. |
| `APP_URL` | Optional hosting URL for the app. |
| `GEMINI_API_KEY` | Optional server-side key for the Gemini-powered AI Study Coach. Never expose it through a `VITE_` variable. |

## Current limitations

- The live deployment was reported working, but this repository does not record its URL or hosting provider.
- AI Study Coach answers require a valid Gemini API key and network access from the server. Requests are limited to five per minute per client IP; generated study advice can be inaccurate and should be checked against real deadlines.
- Without Supabase, SQLite is local to the server. It is suitable for local use and a single persistent server, but shared or scaled deployments need a managed database or a carefully configured durable volume and backup plan.
- Guest data is browser-local and can be lost if browser storage is cleared. It does not sync across devices.
- The coding workspace's Python, C, C++, and Java support uses in-app source translation to JavaScript; it is not a full native compiler/runtime. Language features outside the supported subset may not work as expected. Browser execution also depends on browser Worker support.
- External code execution is optional and is not available unless a compatible HTTPS sandbox endpoint is configured. The app's coding results are for practice and should not be treated as a secure production judge.
- Meal calories and wellness goals are user-entered tracking values, not measured or personalized health advice.
- Analytics reflect the records entered in the app; the app does not import data from school systems, calendars, or nutrition services.
- Notifications and reminders depend on the current browser/app environment and are not a guaranteed delivery service.
- The repository does not include a public production URL, automated deployment workflow, or operational backup/monitoring instructions.

## Project scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Express server with Vite development middleware. |
| `npm run build` | Create the production frontend in `dist/`. |
| `npm test` | Run unit tests for attendance calculations and AI coach request handling. |
| `npm start` | Start the Express server; use `NODE_ENV=production` to serve the production build. |
| `npm run preview` | Start Vite's static preview server for the built frontend. |
| `npm run lint` | Run TypeScript checking with `tsc --noEmit`. |
