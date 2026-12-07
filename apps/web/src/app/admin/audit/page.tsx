import { FileText } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/page-header';
import { ModulePlaceholder } from '@/components/dashboard/module-placeholder';

/** Admin audit module (design only). */
export default function AdminAuditPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit log"
        description="Immutable trail of admin actions: who changed what, and when."
      />
      <ModulePlaceholder
        icon={FileText}
        title="Audit trail"
        description="Every role change, ban, refund and settings edit is recorded with actor, target and timestamp — retained for security review (docs/06 §4)."
      />
    </div>
  );
}
