import Link from 'next/link';
import { ArrowRight, Clock, MapPin, TrainFront } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SectionHeading } from './section-heading';

interface RouteCard {
  code: string;
  from: { station: string; name: string };
  to: { station: string; name: string };
  duration: string;
  trains: number;
  fareFrom: string;
  tag?: string;
}

/** Static showcase of well-known corridors (illustrative — live search is Phase 4). */
const routes: RouteCard[] = [
  {
    code: 'R-NDLS-BCT',
    from: { station: 'NDLS', name: 'New Delhi' },
    to: { station: 'BCT', name: 'Mumbai Central' },
    duration: '16h 10m',
    trains: 14,
    fareFrom: '$45.00',
    tag: 'Most popular',
  },
  {
    code: 'R-NDLS-HWH',
    from: { station: 'NDLS', name: 'New Delhi' },
    to: { station: 'HWH', name: 'Howrah Jn' },
    duration: '17h 35m',
    trains: 11,
    fareFrom: '$42.50',
  },
  {
    code: 'R-NDLS-MAS',
    from: { station: 'NDLS', name: 'New Delhi' },
    to: { station: 'MAS', name: 'Chennai Central' },
    duration: '22h 45m',
    trains: 8,
    fareFrom: '$56.00',
  },
  {
    code: 'R-BCT-PUNE',
    from: { station: 'BCT', name: 'Mumbai Central' },
    to: { station: 'PUNE', name: 'Pune Jn' },
    duration: '3h 25m',
    trains: 19,
    fareFrom: '$12.75',
    tag: 'Frequent',
  },
  {
    code: 'R-HWH-BBS',
    from: { station: 'HWH', name: 'Howrah Jn' },
    to: { station: 'BBS', name: 'Bhubaneswar' },
    duration: '7h 20m',
    trains: 9,
    fareFrom: '$21.00',
  },
  {
    code: 'R-MAS-SBC',
    from: { station: 'MAS', name: 'Chennai Central' },
    to: { station: 'SBC', name: 'KSR Bengaluru' },
    duration: '5h 05m',
    trains: 12,
    fareFrom: '$18.50',
    tag: 'Weekend pick',
  },
];

/** Landing section: grid of popular routes with fare/duration previews. */
export function PopularRoutes() {
  return (
    <section id="routes" className="scroll-mt-20 bg-background py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4">
        <SectionHeading
          eyebrow="Popular routes"
          title="Jump straight to a busy corridor"
          description="Every route below shows live class-wise fares and seat counts the moment you search — no hidden charges at checkout."
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {routes.map((route, index) => (
            <Card
              key={route.code}
              className="group relative gap-4 pt-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4 motion-safe:duration-500"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <CardHeader className="gap-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={route.tag ? 'default' : 'secondary'}>
                    {route.tag ?? route.code}
                  </Badge>
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <TrainFront className="size-3.5" />
                    {route.trains} trains/day
                  </span>
                </div>
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <span className="font-mono">{route.from.station}</span>
                  <ArrowRight className="size-4 text-indigo-600 transition-transform group-hover:translate-x-1" />
                  <span className="font-mono">{route.to.station}</span>
                </CardTitle>
                <CardDescription className="text-sm">
                  {route.from.name} → {route.to.name}
                </CardDescription>
              </CardHeader>

              <CardContent className="mt-auto flex items-end justify-between border-t border-dashed pt-4">
                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="size-3.5" />
                    {route.duration}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="size-3.5" />
                    Seat-exact booking
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-muted-foreground">From</p>
                  <p className="text-lg font-bold tracking-tight">{route.fareFrom}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Button
            asChild
            variant="outline"
            className="h-11 border-indigo-200 px-6 text-indigo-700 hover:bg-indigo-50 hover:text-indigo-800 dark:border-indigo-900 dark:text-indigo-300 dark:hover:bg-indigo-950"
          >
            <Link href="/sign-up">
              Search all routes
              <ArrowRight className="ml-1 size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
