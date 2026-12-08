import { Suspense } from 'react';
import { Features } from '@/components/sections/features';
import { Hero } from '@/components/sections/hero';
import { HowItWorks } from '@/components/sections/how-it-works';
import { PopularRoutes } from '@/components/sections/popular-routes';
import { TrainSearch, TrainSearchFallback } from '@/features/search/train-search';

/**
 * Landing page: banner → live train search (reads URL params, so it needs a
 * Suspense boundary) → static sections (routes, how it works, features).
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Suspense fallback={<TrainSearchFallback />}>
        <TrainSearch />
      </Suspense>
      <PopularRoutes />
      <HowItWorks />
      <Features />
    </>
  );
}
