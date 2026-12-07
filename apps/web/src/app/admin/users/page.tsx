import { Plus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/dashboard/page-header';
import { ModulePlaceholder } from '@/components/dashboard/module-placeholder';

/** Admin users module (design only). */
export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Search accounts, assign roles (passenger / operator / admin) and handle bans."
        actions={
          <Button disabled>
            <Plus className="size-4" aria-hidden />
            Create user
          </Button>
        }
      />
      <ModulePlaceholder
        icon={Users}
        title="User administration"
        description="Role changes and bans go through Better Auth's guarded admin endpoints — sign-up can never self-assign a role (docs/06 S6)."
      />
    </div>
  );
}
