# CampusTix

CampusTix helps students find campus events and reserve a seat. Staff use a shared dashboard to review requests, confirm attendance and release seats when plans change.

[Explore the live demo](https://cui-campus-tix-039.vercel.app) · [Browse events](https://cui-campus-tix-039.vercel.app/resources) · [Check service health](https://cui-campus-tix-039.vercel.app/api/health)

![CampusTix homepage with upcoming talks, workshops and exhibitions](docs/homepage.png)

## Try CampusTix

Anyone can search by event or venue, check availability and open event details. Times are shown in Pakistan Standard Time (UTC+5).

| Role | Demo username | Password | What to try |
| --- | --- | --- | --- |
| Student | `student1` | `pass1234` | Select an event, reserve a seat and check **My reservations**. |
| Staff | `staff1` | `pass1234` | Open **Staff desk** to confirm, complete or cancel a reservation. |

The demo uses shared accounts and sample data. Changes are visible to other visitors.

### How reservations work

A pending request holds one seat. Staff can confirm it and later mark it complete. Cancelling a pending or confirmed reservation releases the seat. Completed and cancelled reservations are final.

The student dashboard shows a new request immediately. The server checks capacity again before saving it. If another student took the last seat, the dashboard removes the temporary entry and displays the server’s message. Existing reservations stay in place.

## Run locally

Install Node.js 22.12 or newer and npm. From the repository root, run

```sh
npm ci
npm run setup
npm run dev
```

Open [localhost:3000](http://localhost:3000). Setup creates `.env.local` with local URLs and a generated session secret. It preserves an existing file. The app includes its API and stores local reservations in `.data/local/`.

## Project structure

| Path | Responsibility |
| --- | --- |
| [app/](app/) | Next.js App Router pages, shared layout and Tailwind CSS styles |
| [components/](components/) | Event cards, sign-in, reservation forms and TanStack Query updates |
| [app/api/](app/api/) | NextAuth, event and reservation endpoints, session checks and health reporting |
| [lib/catalogue.ts](lib/catalogue.ts) | Event schedule, capacity and permitted status changes |
| [lib/store.ts](lib/store.ts) | Local file storage and private Vercel Blob storage |
| [middleware.ts](middleware.ts) | Protected page redirects and request correlation IDs |

## Tests and builds

Stop the local development server before running the browser tests. Playwright starts a separate server on port 3219 with isolated reservation data. It uses Google Chrome on Windows when available. Otherwise, install Chromium with `npx playwright install chromium`.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Jest and React Testing Library component tests, then the Playwright browser tests. |
| `npm run typecheck` | Check TypeScript across the project. |
| `npm run build` | Create a production build. |
| `npm start` | Serve the production build locally. |

## Deploy on Vercel

Connect a private Vercel Blob store and configure the following environment variables in the production project settings.

| Variable | Value |
| --- | --- |
| `NEXTAUTH_URL` | Public site origin |
| `NEXTAUTH_SECRET` | A randomly generated secret for the deployment |
| `API_BASE_URL` | Public site origin followed by `/api/v1` for the bundled API |
| `BLOB_READ_WRITE_TOKEN` | Read-write token supplied by the private Blob integration |

After deployment, open `/api/health`. It returns HTTP 200 when the event catalogue is reachable and HTTP 503 when the dependency is unavailable. Use the response’s `x-correlation-id` to find the corresponding Pino log entries.

For a real campus rollout, replace the shared demo accounts with individual identities before collecting personal data.
