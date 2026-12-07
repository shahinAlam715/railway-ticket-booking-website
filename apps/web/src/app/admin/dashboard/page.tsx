import Link from 'next/link';
import {
  ArrowRight,
  Activity,
  ShieldCheck,
  Ticket,
  TrainFront,
  UserRound,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PageHeader } from '@/components/dashboard/page-header';
import { StatCard } from '@/components/dashboard/stat-card';
import { StatusBadge } from '@/components/dashboard/status-badge';

/** Mock platform metrics — replaced by admin API aggregates later. */
const recentUsers = [
  {
    name: 'Rakib Hasan',
    email: 'rakib@example.com',
    role: 'passenger',
    joined: '06 Dec 2026',
    status: 'Active',
  },
  {
    name: 'Nusrat Jahan',
    email: 'nusrat@example.com',
    role: 'passenger',
    joined: '05 Dec 2026',
    status: 'Active',
  },
  {
    name: 'Metro Ops Ltd',
    email: 'ops@metroops.com',
    role: 'operator',
    joined: '03 Dec 2026',
    status: 'Active',
  },
  {
    name: 'Tanvir Ahmed',
    email: 'tanvir@example.com',
    role: 'passenger',
    joined: '02 Dec 2026',
    status: 'Banned',
  },
  {
    name: 'RailWay Admin',
    email: 'admin@railway.bd',
    role: 'admin',
    joined: '01 Nov 2026',
    status: 'Active',
  },
];

/** Admin console home — platform-wide KPIs + recent sign-ups (mock data). */
export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin console"
        description="Platform health, user growth and operational overview across the whole network."
        actions={
          <Button asChild variant="outline">
            <Link href="/admin/users">
              Manage users
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
        }
      />

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Users}
          label="Total users"
          value="12,480"
          hint="+324 this week"
          tone="indigo"
          delay={0}
        />
        <StatCard
          icon={Ticket}
          label="Bookings (30d)"
          value="38,214"
          hint="৳2.1 Cr gross fare"
          tone="emerald"
          delay={60}
        />
        <StatCard
          icon={TrainFront}
          label="Active trains"
          value="86"
          hint="Across 12 operators"
          tone="sky"
          delay={120}
        />
        <StatCard
          icon={ShieldCheck}
          label="Admin actions"
          value="47"
          hint="Last 7 days"
          tone="amber"
          delay={180}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent users */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-start justify-between gap-2 space-y-0">
            <div>
              <CardTitle>Recent users</CardTitle>
              <CardDescription>Latest sign-ups and role assignments</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/users">
                All users
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden sm:table-cell">Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="hidden md:table-cell">Joined</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentUsers.map((u) => (
                  <TableRow key={u.email}>
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell className="hidden sm:table-cell">{u.email}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          u.role === 'admin'
                            ? 'border-transparent bg-violet-500/15 text-violet-600 dark:text-violet-400'
                            : u.role === 'operator'
                              ? 'border-transparent bg-amber-500/15 text-amber-600 dark:text-amber-400'
                              : 'border-transparent bg-sky-500/15 text-sky-600 dark:text-sky-400'
                        }
                      >
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{u.joined}</TableCell>
                    <TableCell className="text-right">
                      <StatusBadge status={u.status === 'Active' ? 'PAID' : 'CANCELLED'} />
                      <span className="sr-only">{u.status}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* System health */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="size-4 text-muted-foreground" aria-hidden />
              System health
            </CardTitle>
            <CardDescription>Service status at a glance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {[
              { name: 'API', status: 'Operational', ok: true },
              { name: 'MongoDB Atlas', status: 'Operational', ok: true },
              { name: 'Payment gateway', status: 'Degraded', ok: false },
              { name: 'Email service', status: 'Operational', ok: true },
            ].map((svc) => (
              <div
                key={svc.name}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <span className="font-medium">{svc.name}</span>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span
                    className={
                      svc.ok
                        ? 'size-2 rounded-full bg-emerald-500'
                        : 'size-2 animate-pulse rounded-full bg-amber-500'
                    }
                    aria-hidden
                  />
                  {svc.status}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between rounded-lg border border-dashed p-3">
              <span className="flex items-center gap-2 text-muted-foreground">
                <UserRound className="size-4" aria-hidden />
                Signed in as
              </span>
              <Badge
                variant="outline"
                className="border-transparent bg-violet-500/15 text-violet-600 dark:text-violet-400"
              >
                admin
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
