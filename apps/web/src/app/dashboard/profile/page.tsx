'use client';

import { CalendarDays, Lock, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { PageHeader } from '@/components/dashboard/page-header';
import { CurrentUser } from '@/components/dashboard/current-user';
import { useSession } from '@/features/auth/use-session';
import { normalizeRole, roleChipClass, roleLabels } from '@/lib/dashboard-nav';

function formatDate(value: string | Date | undefined): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/** Passenger profile: live session facts + design-only preference sections. */
export default function PassengerProfilePage() {
  const { user } = useSession();
  const role = normalizeRole(user?.role);
  const name = user?.name ?? '—';
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Your personal details, account security and travel preferences."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Identity card */}
        <Card className="lg:col-span-1">
          <CardHeader className="items-center text-center">
            <Avatar className="size-16">
              <AvatarFallback className="bg-indigo-600 text-lg font-semibold text-white">
                {initials || '—'}
              </AvatarFallback>
            </Avatar>
            <CardTitle className="text-base">
              <CurrentUser fallback={name} />
            </CardTitle>
            <CardDescription className="flex flex-col items-center gap-1.5">
              <span>{user?.email ?? '—'}</span>
              <Badge variant="outline" className={`border-transparent ${roleChipClass[role]}`}>
                {roleLabels[role]}
              </Badge>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center gap-2.5">
              <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
              <span className="text-muted-foreground">Member since</span>
              <span className="ml-auto font-medium">{formatDate(user?.createdAt)}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="size-4 text-muted-foreground" aria-hidden />
              <span className="text-muted-foreground">Email status</span>
              <span className="ml-auto font-medium">
                {user?.emailVerified ? 'Verified' : 'Unverified'}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="size-4 text-muted-foreground" aria-hidden />
              <span className="text-muted-foreground">Account</span>
              <span className="ml-auto font-medium">{user?.banned ? 'Banned' : 'Active'}</span>
            </div>
          </CardContent>
        </Card>

        {/* Details + security */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <UserRound className="size-4 text-muted-foreground" aria-hidden />
                  Personal details
                </CardTitle>
                <CardDescription>Shown on tickets and booking records</CardDescription>
              </div>
              <Button variant="outline" size="sm" disabled>
                Edit details
              </Button>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Full name</p>
                <p className="mt-0.5 text-sm font-medium">{name}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Email address</p>
                <p className="mt-0.5 text-sm font-medium">{user?.email ?? '—'}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="mt-0.5 text-sm font-medium text-muted-foreground">Not added yet</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">NID / Passport</p>
                <p className="mt-0.5 text-sm font-medium text-muted-foreground">Not added yet</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Lock className="size-4 text-muted-foreground" aria-hidden />
                  Security
                </CardTitle>
                <CardDescription>Password and sign-in protection</CardDescription>
              </div>
              <Button variant="outline" size="sm" disabled>
                Change password
              </Button>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span>Password</span>
                <span className="text-muted-foreground">••••••••••</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span>Two-factor authentication</span>
                <Badge
                  variant="outline"
                  className="border-transparent bg-muted text-muted-foreground"
                >
                  Coming soon
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
