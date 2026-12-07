'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { LayoutDashboard, LogOut, Menu, TrainFront, X } from 'lucide-react';
import type { Role } from '@railway/contracts';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSession } from '@/features/auth/use-session';
import {
  dashboardHomeFor,
  isDashboardPath,
  navByRole,
  normalizeRole,
  roleChipClass,
  roleLabels,
} from '@/lib/dashboard-nav';
import { cn } from '@/lib/utils';

interface DashboardShellProps {
  /** Which console's navigation to render. */
  role: Role;
  children: ReactNode;
}

/**
 * Role-based console shell: fixed sidebar (grouped nav per role) + sticky
 * topbar with user menu. Mobile: sidebar becomes a slide-in drawer.
 *
 * This is presentation + navigation only — API-level enforcement is
 * `requireRole(...)` on the server (docs/06); this guard merely keeps users
 * from staring at the wrong console.
 */
export function DashboardShell({ role, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useSession();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const groups = navByRole[role];
  const displayName = user?.name ?? 'User';
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  async function handleSignOut() {
    await signOut();
    router.replace('/');
    router.refresh();
  }

  function goToOwnConsole() {
    router.push(dashboardHomeFor(normalizeRole(user?.role)));
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-white/10 px-4">
        <Link href="/" className="flex items-center gap-2 text-base font-semibold text-white">
          <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-sky-500">
            <TrainFront className="size-4 text-white" aria-hidden />
          </span>
          RailWay
        </Link>
        <Badge
          variant="outline"
          className={cn(
            'ml-auto border-transparent text-[10px] font-semibold',
            roleChipClass[role],
          )}
        >
          {roleLabels[role]}
        </Badge>
      </div>

      {/* Role nav */}
      <nav aria-label={`${roleLabels[role]} console`} className="flex-1 overflow-y-auto px-3 py-4">
        {groups.map((group) => (
          <div key={group.label ?? 'main'} className="mb-5 last:mb-0">
            {group.label ? (
              <p className="mb-1.5 px-3 text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
                {group.label}
              </p>
            ) : null}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== dashboardHomeFor(role) && pathname.startsWith(`${item.href}/`));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        active
                          ? 'bg-white/10 font-medium text-white'
                          : 'text-slate-400 hover:bg-white/5 hover:text-white',
                      )}
                    >
                      <item.icon
                        className={cn(
                          'size-4 shrink-0',
                          active ? 'text-sky-400' : 'text-slate-500',
                        )}
                        aria-hidden
                      />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Sidebar footer: own-console shortcut + sign out */}
      <div className="space-y-1 border-t border-white/10 p-3">
        <button
          type="button"
          onClick={goToOwnConsole}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
        >
          <LayoutDashboard className="size-4 text-slate-500" aria-hidden />
          My console
        </button>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
        >
          <LogOut className="size-4 text-slate-500" aria-hidden />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-slate-950 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setDrawerOpen(false)}
          aria-hidden
        />
      ) : null}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-slate-950 transition-transform duration-200 ease-out lg:hidden',
          drawerOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-hidden={!drawerOpen}
        // Keeps the off-screen drawer's links out of the tab order when closed.
        inert={!drawerOpen}
      >
        <button
          type="button"
          className="absolute top-3.5 right-3 flex size-8 items-center justify-center rounded-md text-slate-400 hover:bg-white/10 hover:text-white"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close menu"
        >
          <X className="size-4" aria-hidden />
        </button>
        {sidebarContent}
      </aside>

      {/* Main column */}
      <div className="lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <button
            type="button"
            className="flex size-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted lg:hidden"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
          >
            <Menu className="size-5" aria-hidden />
          </button>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{roleLabels[role]} console</p>
            <p className="hidden truncate text-xs text-muted-foreground sm:block">
              {groups[0]?.items[0]?.label ?? 'Dashboard'} · {displayName}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <Badge
              variant="outline"
              className={cn('hidden border-transparent sm:inline-flex', roleChipClass[role])}
            >
              {roleLabels[role]}
            </Badge>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  aria-label="Account menu"
                >
                  <Avatar className="size-8">
                    <AvatarFallback className="bg-indigo-600 text-xs font-semibold text-white">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="truncate">
                  <span className="block truncate text-sm font-medium">{displayName}</span>
                  <span className="block truncate text-xs font-normal text-muted-foreground">
                    {user?.email}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={goToOwnConsole}>
                  <LayoutDashboard className="size-4" aria-hidden />
                  My console
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => void handleSignOut()}>
                  <LogOut className="size-4" aria-hidden />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page content */}
        <main
          id="console"
          className={cn(
            'mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8',
            !isDashboardPath(pathname) && 'max-w-none',
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
