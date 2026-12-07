import Link from 'next/link';

/**
 * In-app index of the planning documents (mirrors docs/README.md).
 * Structural navigation only — no business features.
 */
const documents = [
  {
    href: '/docs/01-requirements-analysis.md',
    title: '01 — Requirements Analysis',
    description: 'Functional analysis, missing requirements, assumptions, NFRs.',
  },
  {
    href: '/docs/02-system-architecture.md',
    title: '02 — System Architecture',
    description: 'Component responsibilities, background jobs, deployment topology.',
  },
  {
    href: '/docs/03-database-design.md',
    title: '03 — Database Design',
    description: 'Collections, indexes, DB-enforced invariants, transaction strategy.',
  },
  {
    href: '/docs/04-api-specification.md',
    title: '04 — API Specification',
    description: 'REST endpoints, error envelope, status codes, rate limits.',
  },
  {
    href: '/docs/05-booking-payment-workflow.md',
    title: '05 — Booking & Payment Workflow',
    description: 'State machines, transactions T1–T4, race-condition defenses.',
  },
  {
    href: '/docs/06-security-and-concurrency.md',
    title: '06 — Security & Concurrency',
    description: 'Threat model, authorization matrix, concurrency enumeration.',
  },
  {
    href: '/docs/07-development-roadmap.md',
    title: '07 — Development Roadmap',
    description: '10 phases with milestones, gates, and testing strategy.',
  },
  {
    href: '/docs/08-project-structure.md',
    title: '08 — Project Structure',
    description: 'Monorepo layout and structural rules enforced in review.',
  },
];

export default function DocsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Architecture documentation</h1>
        <p className="mt-1 text-muted-foreground">
          Source of truth lives in the repository{' '}
          <code className="rounded bg-muted px-1.5 py-0.5">docs/</code> folder — reviewed and
          approved before implementation.
        </p>
      </div>

      <ul className="grid gap-3">
        {documents.map((doc) => (
          <li key={doc.href}>
            <div className="rounded-lg border p-4 transition-colors hover:bg-muted/50">
              <p className="font-medium">{doc.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{doc.description}</p>
            </div>
          </li>
        ))}
      </ul>

      <Link href="/" className="text-sm text-primary hover:underline">
        ← Back to home
      </Link>
    </div>
  );
}
