# CampusTix

CSC337 Advanced Web Technologies, Lab Final Term. Kacho Ayoub Khan, **FA23-BCS-039**. The last digit gives `9 % 4 = 1`, the event and reservation variant.

[Live site](https://cui-campus-tix-039.vercel.app) · [Health check](https://cui-campus-tix-039.vercel.app/api/health) · [GitHub](https://github.com/kachoayoubkhan/cui-campus-tix-039) · [Rendering decisions](DECISIONS.md)

![CampusTix homepage](evidence/live-home.png)

## Try the lab

| Account | Password | Actions |
| --- | --- | --- |
| `student1` | `pass1234` | Browse events, reserve one seat and view personal reservations. |
| `staff1` | `pass1234` | Review reservations, confirm, complete or cancel them. |

These are shared public demo accounts. Use only the synthetic data. All event times are in Pakistan Standard Time.

1. Open **Events**, search by event or venue, and select a result. Choose **Reserve a seat**, sign in as the student and select **Reserve seat**. Reload to check persistence.
2. To reproduce a conflict on fresh data, select **Research Poster Showcase** from the dashboard form and submit. Its only seat is taken. The API returns HTTP 409, and the form shows its message while the optimistic row disappears.
3. Sign out, then sign in as staff. Confirm or cancel a pending reservation. The API rejects backward status changes.

## Run locally

Use Node.js 22.12 or newer and npm. Development was tested with Node.js 24.15. From the repository root, run

```powershell
npm ci
npm run setup
npm run dev
```

Open [localhost on port 3000](http://localhost:3000). Setup writes the server URLs and a random secret to an ignored `.env.local` only when that file is absent. No separate midterm server is required.

## Tests and evidence

Stop the development server before running the following commands because Next.js uses the same build folder. The browser tests launch a fresh local server on port 3219 and use an isolated set of reservations. Windows installations with Google Chrome use that browser. Otherwise install Chromium with `npx playwright install chromium`.

```powershell
npm test 2>&1 | Tee-Object -FilePath test-run.log
node scripts/test-screenshot.mjs
npm run typecheck
npm run build
node scripts/verify-health.mjs
```

The screenshot script displays the captured test output in a browser and saves it as PNG. The health script starts two local production servers in sequence on ports 3221 and 3222. It calls curl with the registration-specific correlation ID, verifies the response header and Pino entries, then tests an unreachable dependency.

| Check | Evidence |
| --- | --- |
| Jest, React Testing Library and Playwright | [Screenshot](evidence/tests.png) and [captured output](evidence/tests.txt) |
| Public pages | [Mobile](evidence/mobile.png), [catalogue](evidence/catalogue.png), [detail](evidence/event.png), [custom 404](evidence/not-found.png) |
| Student workflow | [Sign-in](evidence/login.png), [dashboard](evidence/dashboard.png), [409 rollback](evidence/conflict.png), [mobile dashboard](evidence/mobile-dashboard.png) |
| Live deployment | [Student booking](evidence/live-reservation.png), [staff cancellation](evidence/live-staff.png), [saved history](evidence/live-dashboard.png), [health response](evidence/live-health.json) |
| Monitoring | [Correlated logs](evidence/logs.txt) and [healthy and unavailable responses](evidence/health.json) |

## Deployment and API

The production project uses Next.js on Vercel. Set `NEXTAUTH_URL` to the public origin, `NEXTAUTH_SECRET` to a random secret and `API_BASE_URL` to the API origin plus `/api/v1` in Vercel project settings. Connect a private Blob store in production. The integration supplies `BLOB_READ_WRITE_TOKEN`. Keep these values out of source control.

The API exposes the following routes relative to `/api/v1`. Protected endpoints require the bearer token returned by login. The browser uses a session-authenticated proxy at `/api/reservations`.

| Method | Path | Contract |
| --- | --- | --- |
| POST | `/auth/login` | Send `username` and `password`. Returns `accessToken` and `user` with role. |
| GET | `/resources?page=1&limit=6&q=` | Returns event data and pagination metadata. |
| GET | `/resources/:id` | Returns one event or HTTP 404. |
| POST | `/bookings` | Student sends `resourceId`. Returns 201, 409 for a conflict or 422 for invalid input. |
| GET | `/bookings/mine` | Returns the student's own reservations. |
| GET | `/bookings` | Returns all reservations to staff. |
| PATCH | `/bookings/:id/status` | Staff sends the next `status`. |

The separate `GET /api/health` route returns 200 when it can fetch the catalogue and 503 when the API fails. Middleware forwards or creates an `x-correlation-id` header. Pino records the same ID at the start and end of each instrumented request.
