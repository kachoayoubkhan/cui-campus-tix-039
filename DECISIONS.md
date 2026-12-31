# Rendering decisions

CampusTix uses the Next.js App Router. Pages and the shared layout are Server Components. The navigation reads the session on the client so the public homepage can remain static.

| Page | Strategy | Reason |
| --- | --- | --- |
| `/` | Static site generation (SSG) | The introduction and three featured events come from the term schedule at build time. They contain no private data or live availability. |
| `/resources` | Dynamic SSR, `force-dynamic` and `cache: 'no-store'` | The API responds to each search and page number with current seat counts. Links preserve the search term. |
| `/resources/[id]` | Incremental static regeneration (ISR), `revalidate = 60` seconds | An empty `generateStaticParams` list generates details on the first visit without requiring a running API at build time. Event descriptions rarely change. A successful booking or status change invalidates the affected path. The API always rechecks capacity on write. |
| `/dashboard` | Dynamic server page with a Client Component | The server verifies a student session. TanStack Query in `Reservations` fetches personal bookings, displays loading and error states, then updates the list optimistically. A failed request restores the previous list and shows the API message beside the form. |
| `/staff` | Dynamic SSR with client mutations | The server checks the role again before rendering. The session-backed route and the API each enforce the staff role before reading all reservations or changing a status. |
| `/login` | Dynamic SSR with a client credentials form | A signed-in visitor is redirected to the appropriate role page. The form uses NextAuth and preserves the selected event for students. |
| Unknown event or URL | Custom 404 | Missing resources call `notFound()`. The shared layout keeps navigation and the student footer visible. |

## Reservation rules

Variant 1 maps catalogue resources to events and bookings to one-seat reservations. Pending, confirmed and completed reservations count toward capacity. Staff may confirm a pending reservation, complete a confirmed one, or cancel a pending or confirmed reservation. Cancellation releases the seat. Completed and cancelled reservations are final.

The midterm used separate event and reservation routes with Auth0. This project keeps the original event identifiers and implements the final paper’s versioned API and credentials contract in the same Next.js deployment. A student ID always comes from the verified token. Private responses use `no-store`. The API token remains in NextAuth's encrypted cookie and is omitted from the session JSON.

The public lab uses synthetic accounts and data. The repository includes the two specified demo credentials. Local development uses a single Next.js process with a file under `.data/`. Production stores reservations in a private Vercel Blob. Each change reads the latest version and conditionally writes its ETag. A conflicting write retries the capacity or transition check.
