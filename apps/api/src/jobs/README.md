# Background jobs

Lease-guarded background workers (see docs/02-system-architecture.md §5).
Each job acquires a `job_leases` document so only one API replica runs it at a time.

| File | Phase | Purpose |
|------|-------|---------|
| `trip-generator.ts` | 4 | Materialize trips from schedules for the booking window |
| `booking-expiry.ts` | 5 | Release seats of expired PENDING bookings (transactional) |
| `reconciler.ts` | 6 | Repair trip counters; detect stuck payments; retry failed refunds |
| `scheduler.ts` | 4 | Job registry, interval loop, lease acquisition |

No job code exists yet — this directory is structure for the roadmap.
