import { BadgeCheck, Bell, CalendarClock, RefreshCw, ShieldCheck, Wallet } from 'lucide-react';
import { SectionHeading } from './section-heading';

interface Feature {
  icon: typeof ShieldCheck;
  title: string;
  description: string;
}

/** Static feature grid — mirrors guarantees the API actually implements. */
const features: Feature[] = [
  {
    icon: ShieldCheck,
    title: 'Webhook-verified payments',
    description:
      'Stripe signs every event; the API rejects anything it cannot verify before a seat is confirmed.',
  },
  {
    icon: CalendarClock,
    title: 'Atomic seat allocation',
    description:
      'Seat selection runs inside a Mongo transaction — two travellers can never hold the same seat.',
  },
  {
    icon: BadgeCheck,
    title: 'Role-aware from day one',
    description:
      'Passenger, operator and admin dashboards gate on server-side roles, not hidden UI buttons.',
  },
  {
    icon: Wallet,
    title: 'Transparent fares',
    description:
      'Fares are computed server-side and frozen into the booking — what you saw is what you pay.',
  },
  {
    icon: RefreshCw,
    title: 'Clear refund tiers',
    description:
      'Time-based refund rules apply automatically, with status visible in your booking history.',
  },
  {
    icon: Bell,
    title: 'Status you can trust',
    description:
      'Every booking moves through explicit states, so a ticket is only ever “issued” when it is.',
  },
];

/** Landing section: feature cards explaining what makes the booking safe. */
export function Features() {
  return (
    <section id="features" className="scroll-mt-20 bg-background py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4">
        <SectionHeading
          eyebrow="Why RailWay"
          title="Built for the parts that usually go wrong"
          description="Double bookings, surprise fares, tickets that never arrive — these are the guarantees underneath the UI."
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group rounded-xl border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/10 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4 motion-safe:duration-500 dark:hover:border-indigo-800"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-950 dark:text-indigo-300">
                <feature.icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-base font-semibold">{feature.title}</h3>
              <p className="mt-1.5 text-sm text-balance text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
