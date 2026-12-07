import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { RoleGuard } from '@/components/layout/role-guard';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { Role } from '@railway/contracts';

export const metadata: Metadata = { title: 'Admin console' };

/** Admin console: master data, users, bookings, settings, audit (docs/06 §4). */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard allow={[Role.ADMIN]}>
      <DashboardShell role={Role.ADMIN}>{children}</DashboardShell>
    </RoleGuard>
  );
}
