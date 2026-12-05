# RailWay — Planning Documentation Index

Production-minded Railway Ticket Booking System.

**Status:** Architecture approved · **Phase 0–1 implemented** (monorepo scaffold + API skeleton,
verified — see the root [README.md](../README.md) for setup and the verification log).
Next: Phase 2 (Authentication & RBAC).

## Documents

| # | Document | Purpose |
|---|----------|---------|
| 01 | [Requirements Analysis](./01-requirements-analysis.md) | Functional analysis, missing requirements, assumptions, decisions needed |
| 02 | [System Architecture](./02-system-architecture.md) | High-level architecture, tech choices, request flows, deployment topology |
| 03 | [Database Design](./03-database-design.md) | MongoDB collections, relationships, indexes, transaction strategy |
| 04 | [API Specification](./04-api-specification.md) | REST endpoints, contracts, status codes, error envelope |
| 05 | [Booking & Payment Workflow](./05-booking-payment-workflow.md) | End-to-end state machines and sequences: hold → pay → confirm → cancel/refund |
| 06 | [Security & Concurrency](./06-security-and-concurrency.md) | Threat model, risks, race conditions, mitigations |
| 07 | [Development Roadmap](./07-development-roadmap.md) | Phased plan with milestones and acceptance criteria |
| 08 | [Project Structure](./08-project-structure.md) | Monorepo folder layout for frontend, backend, shared contracts |

## Reading order for review

1. `01` → confirm requirements and challenge assumptions.
2. `02` + `03` → approve architecture and data model (most important).
3. `04` + `05` → approve API surface and booking/payment correctness.
4. `06` → review security posture.
5. `07` + `08` → approve delivery plan and structure.

## Key design pillars

1. **Server is the source of truth** — prices, availability, and status are computed/validated on the backend only.
2. **Atomicity over hope** — MongoDB transactions + unique indexes make duplicate/overbooking structurally impossible, not just unlikely.
3. **Payments verified by Stripe webhooks** — the client's "payment succeeded" signal is never trusted.
4. **Explicit state machines** — bookings, payments, seats, and tickets transition through defined states with guarded updates.
5. **Type-safe contracts** — one Zod schema package shared by Express (validation) and Next.js (client types).
