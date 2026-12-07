'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LayoutDashboard, Menu, TrainFront, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSession } from '@/features/auth/use-session';
import { dashboardHomeFor, normalizeRole } from '@/lib/dashboard-nav';
import { cn } from '@/lib/utils';

const navLinks = [
  { label: 'Routes', href: '/#routes' },
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Why RailWay', href: '/#features' },
];

/**
 * Application navbar — sticky, session-aware, with a mobile menu.
 * Anchor links scroll to landing-page sections; signed-in users get a
 * role-aware link to their own console.
 */
export function SiteHeader() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, signOut } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleSignOut() {
    setMenuOpen(false);
    await signOut();
    router.replace('/');
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-sky-500">
            <TrainFront className="size-4 text-white" aria-hidden />
          </span>
          RailWay
        </Link>

        {/* Desktop nav */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-6 text-sm text-muted-foreground md:flex"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isLoading ? null : isAuthenticated ? (
            <>
              <span className="text-sm">
                Hi, <span className="font-medium text-foreground">{user?.name}</span>
              </span>
              <Button asChild variant="outline" size="sm">
                <Link href={dashboardHomeFor(normalizeRole(user?.role))}>
                  <LayoutDashboard className="size-4" aria-hidden />
                  Dashboard
                </Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={() => void handleSignOut()}>
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Sign in
              </Link>
              <Button asChild size="sm">
                <Link href="/sign-up">Sign up</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="flex size-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <X className="size-5" aria-hidden />
          ) : (
            <Menu className="size-5" aria-hidden />
          )}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={cn(
          'overflow-hidden border-t bg-background transition-[max-height] duration-200 ease-out md:hidden',
          menuOpen ? 'max-h-80' : 'max-h-0 border-t-0',
        )}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-1 px-4 py-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-2 flex flex-col gap-2 border-t pt-3">
            {isLoading ? null : isAuthenticated ? (
              <>
                <span className="px-2 text-sm text-muted-foreground">
                  Hi, <span className="font-medium text-foreground">{user?.name}</span>
                </span>
                <Button asChild variant="outline" size="sm">
                  <Link
                    href={dashboardHomeFor(normalizeRole(user?.role))}
                    onClick={() => setMenuOpen(false)}
                  >
                    <LayoutDashboard className="size-4" aria-hidden />
                    Dashboard
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" onClick={() => void handleSignOut()}>
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="outline" size="sm">
                  <Link href="/sign-in" onClick={() => setMenuOpen(false)}>
                    Sign in
                  </Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/sign-up" onClick={() => setMenuOpen(false)}>
                    Sign up
                  </Link>
                </Button>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
