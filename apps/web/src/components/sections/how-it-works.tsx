import { Armchair, CreditCard, QrCode, Search } from 'lucide-react';
import { SectionHeading } from './section-heading';

interface Step {
  icon: typeof Search;
  title: string;
  description: string;
}

/** Static 4-step journey: search → seat → pay → ticket. */
const steps: Step[] = [
  {
    icon: Search,
    title: 'Search your trip',
    description:
      'Enter stations and date — results stream in with class-wise fares computed server-side.',
  },
  {
    icon: Armchair,
    title: 'Pick your exact seat',
    description: 'A live seat map shows what is free right now, so 12A stays 12A through checkout.',
  },
  {
    icon: CreditCard,
    title: 'Pay securely',
    description:
      'Stripe checkout with webhook verification — no seat is held on an unconfirmed payment.',
  },
  {
    icon: QrCode,
    title: 'Board with your e-ticket',
    description: 'Your ticket lands in your bookings instantly, QR ready for the platform gate.',
  },
];

/** Landing section: how RailWay works, as a responsive stepped timeline. */
export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-muted/40 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4">
        <SectionHeading
          eyebrow="How it works"
          title="Four steps from search to platform"
          description="The same flow the booking engine enforces end to end — seat holds, payment confirmation, and ticket issue."
        />

        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="relative motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4 motion-safe:duration-500"
              style={{ animationDelay: `${index * 90}ms` }}
            >
              {/* Connector line between steps (desktop only). */}
              {index < steps.length - 1 ? (
                <span
                  aria-hidden
                  className="absolute top-6 left-[calc(50%+2rem)] hidden h-px w-[calc(100%-4rem)] bg-gradient-to-r from-indigo-300 to-indigo-200 lg:block dark:from-indigo-800 dark:to-indigo-900"
                />
              ) : null}

              <div className="relative flex flex-col items-center gap-4 text-center">
                <div className="relative">
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-lg shadow-indigo-500/25">
                    <step.icon className="size-6" aria-hidden />
                  </span>
                  <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border-2 border-background bg-foreground text-[11px] font-bold text-background">
                    {index + 1}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold">{step.title}</h3>
                  <p className="text-sm text-balance text-muted-foreground">{step.description}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
