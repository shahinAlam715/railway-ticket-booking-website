/**
 * @railway/contracts — single source of truth for the API surface.
 *
 * Rules (see docs/08-project-structure.md):
 *  - apps/api validates requests against these Zod schemas
 *  - apps/web infers request/response types from these schemas
 *  - neither app defines its own copy of shared types
 *
 * Domain schemas are added incrementally per roadmap phase; Phase 0 ships
 * constants, error codes, and core enums only.
 */
export * from './common';
export * from './errors';
export * from './enums';
export * from './train';
export * from './booking';
