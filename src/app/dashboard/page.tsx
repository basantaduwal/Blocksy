import { Suspense } from 'react';
import { AuthGuard } from '@/src/components/auth/auth-guard';
import { DashboardShell } from '@/src/components/auth/dashboard-shell';

export default function DashboardPage() {
  return (
    <AuthGuard>
      <Suspense>
        <DashboardShell />
      </Suspense>
    </AuthGuard>
  );
}
