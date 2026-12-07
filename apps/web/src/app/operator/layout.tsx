import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { RoleGuard } from '@/components/layout/role-guard';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { Role } from '@railway/contracts';

export const metadata: Metadata = { title: 'Operator console' };

/** Operator console: own trains, schedules, trips, reports (docs/06 ownership rules). */
export default function OperatorLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard allow={[Role.OPERATOR, Role.ADMIN]}>
      <DashboardShell role={Role.OPERATOR}>{children}</DashboardShell>
    </RoleGuard>
  );
}
