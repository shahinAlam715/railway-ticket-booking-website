import { Role } from '@railway/contracts';
import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  CalendarClock,
  FileText,
  LayoutDashboard,
  MapPin,
  QrCode,
  Route,
  Settings,
  Ticket,
  TrainFront,
  UserRound,
  Users,
} from 'lucide-react';

/** Role-aware console navigation (docs/08: admin/, operator/, passenger areas). */

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

/** Narrow better-auth's `role: string` to the contracts Role union. */
export function normalizeRole(value: string | undefined | null): Role {
  return Object.values(Role).includes(value as Role) ? (value as Role) : Role.PASSENGER;
}

/** Where each role lands after sign-in (and where guards send "wrong console" visits). */
export function dashboardHomeFor(role: Role): string {
  switch (role) {
    case Role.ADMIN:
      return '/admin/dashboard';
    case Role.OPERATOR:
      return '/operator/dashboard';
    default:
      return '/dashboard';
  }
}

/** True for any console route — marketing header/footer hide there. */
export function isDashboardPath(pathname: string): boolean {
  return ['/dashboard', '/operator', '/admin'].some(
    (base) => pathname === base || pathname.startsWith(`${base}/`),
  );
}

export const roleLabels: Record<Role, string> = {
  passenger: 'Passenger',
  operator: 'Operator',
  admin: 'Admin',
};

/** Color chip per role (sky = passenger, amber = operator, violet = admin). */
export const roleChipClass: Record<Role, string> = {
  passenger: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
  operator: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  admin: 'bg-violet-500/15 text-violet-600 dark:text-violet-400',
};

export const navByRole: Record<Role, NavGroup[]> = {
  [Role.PASSENGER]: [
    {
      items: [
        { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
        { label: 'My bookings', href: '/dashboard/bookings', icon: Ticket },
        { label: 'My tickets', href: '/dashboard/tickets', icon: QrCode },
      ],
    },
    {
      label: 'Account',
      items: [{ label: 'Profile', href: '/dashboard/profile', icon: UserRound }],
    },
  ],
  [Role.OPERATOR]: [
    {
      items: [
        { label: 'Dashboard', href: '/operator/dashboard', icon: LayoutDashboard },
        { label: 'Trains', href: '/operator/trains', icon: TrainFront },
        { label: 'Schedules', href: '/operator/schedules', icon: CalendarClock },
        { label: 'Trips', href: '/operator/trips', icon: Route },
      ],
    },
    {
      label: 'Insights',
      items: [{ label: 'Reports', href: '/operator/reports', icon: BarChart3 }],
    },
  ],
  [Role.ADMIN]: [
    {
      items: [{ label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard }],
    },
    {
      label: 'Master data',
      items: [
        { label: 'Stations', href: '/admin/stations', icon: MapPin },
        { label: 'Routes', href: '/admin/routes', icon: Route },
        { label: 'Trains', href: '/admin/trains', icon: TrainFront },
        { label: 'Schedules', href: '/admin/schedules', icon: CalendarClock },
      ],
    },
    {
      label: 'Operations',
      items: [
        { label: 'Users', href: '/admin/users', icon: Users },
        { label: 'Bookings', href: '/admin/bookings', icon: Ticket },
      ],
    },
    {
      label: 'System',
      items: [
        { label: 'Settings', href: '/admin/settings', icon: Settings },
        { label: 'Audit log', href: '/admin/audit', icon: FileText },
      ],
    },
  ],
};
