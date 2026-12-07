import { Features } from '@/components/sections/features';
import { Hero } from '@/components/sections/hero';
import { HowItWorks } from '@/components/sections/how-it-works';
import { PopularRoutes } from '@/components/sections/popular-routes';

/** Landing page: banner + three static sections (routes, how it works, features). */
export default function HomePage() {
  return (
    <>
      <Hero />
      <PopularRoutes />
      <HowItWorks />
      <Features />
    </>
  );
}
