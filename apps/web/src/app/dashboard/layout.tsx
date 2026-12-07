import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { RoleGuard } from '@/components/layout/role-guard';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { Role } from '@railway/contracts';

export const metadata: Metadata = { title: 'Dashboard' };

/** Passenger console: personal bookings, tickets, profile. */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard allow={[Role.PASSENGER]}>
      <DashboardShell role={Role.PASSENGER}>{children}</DashboardShell>
    </RoleGuard>
  );
}
