import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SkipLink } from '@/components/a11y/skip-link';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { Providers } from './providers';
import './globals.css';
import { Geist } from 'next/font/google';
import { cn } from '@/lib/utils';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: {
    default: 'RailWay — Railway Ticket Booking',
    template: '%s · RailWay',
  },
  description:
    'RailWay: search train schedules, reserve seats, pay securely, and carry an e-ticket.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={cn('font-sans', geist.variable)}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <Providers>
          <SkipLink />
          <SiteHeader />
          {/* Full-width: landing sections bleed edge-to-edge. Inner pages own
              their own `mx-auto max-w-* px-4 py-8` container. */}
          <main id="main">{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
