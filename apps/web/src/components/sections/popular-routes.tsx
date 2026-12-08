import Link from 'next/link';
import { ArrowRight, Clock, MapPin, TrainFront } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SectionHeading } from './section-heading';

interface RouteCard {
  from: string;
  to: string;
  duration: string;
  trains: number;
  fareFrom: string;
  tag?: string;
}

/**
 * Showcase of busy corridors — clicking a card prefills the live search
 * above (`?from=&to=#search`), so the numbers here match the seed timetable.
 */
const routes: RouteCard[] = [
  {
    from: 'Dhaka',
    to: 'Chattogram',
    duration: '5h 45m',
    trains: 3,
    fareFrom: '৳700',
    tag: 'Most popular',
  },
  {
    from: 'Dhaka',
    to: 'Sylhet',
    duration: '6h 30m',
    trains: 3,
    fareFrom: '৳650',
  },
  {
    from: 'Dhaka',
    to: 'Rajshahi',
    duration: '6h 30m',
    trains: 3,
    fareFrom: '৳650',
  },
  {
    from: 'Dhaka',
    to: 'Khulna',
    duration: '6h 45m',
    trains: 2,
    fareFrom: '৳700',
    tag: 'Frequent',
  },
  {
    from: 'Dhaka',
    to: 'Rangpur',
    duration: '11h 30m',
    trains: 1,
    fareFrom: '৳850',
  },
  {
    from: 'Dhaka',
    to: 'Panchagarh',
    duration: '9h 30m',
    trains: 2,
    fareFrom: '৳900',
    tag: 'Long haul',
  },
];

/** Landing section: grid of popular routes that hand off to the search. */
export function PopularRoutes() {
  return (
    <section id="routes" className="scroll-mt-20 bg-background py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4">
        <SectionHeading
          eyebrow="Popular routes"
          title="Jump straight to a busy corridor"
          description="Every route below opens the live search with your stations already filled in — real seat counts and fares, no hidden charges at checkout."
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {routes.map((route, index) => (
            <Link
              key={`${route.from}-${route.to}`}
              href={{ pathname: '/', query: { from: route.from, to: route.to }, hash: 'search' }}
              className="group block rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <Card
                className="relative h-full gap-4 pt-4 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-indigo-500/10 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4 motion-safe:duration-500"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <CardHeader className="gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={route.tag ? 'default' : 'secondary'}>
                      {route.tag ?? 'Intercity'}
                    </Badge>
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <TrainFront className="size-3.5" />
                      {route.trains} train{route.trains === 1 ? '' : 's'}/day
                    </span>
                  </div>
                  <CardTitle className="flex items-center gap-2 text-base font-semibold">
                    <span>{route.from}</span>
                    <ArrowRight className="size-4 text-indigo-600 transition-transform group-hover:translate-x-1" />
                    <span>{route.to}</span>
                  </CardTitle>
                  <CardDescription className="text-sm">
                    Direct intercity services · search to compare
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
            </Link>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Button asChild variant="outline" className="h-11 px-6">
            <a href="#search">
              Search all routes
              <ArrowRight className="ml-1 size-4" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
