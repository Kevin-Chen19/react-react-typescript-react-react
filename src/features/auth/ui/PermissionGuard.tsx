import type { ReactNode } from 'react';
import { can, type Permission } from '@/entities/auth/model/auth';
import { useSessionStore } from '@/features/auth/model/session-store';

export function PermissionGuard({
  permission,
  children,
  fallback = null,
}: {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const role = useSessionStore((state) => state.session?.user.role);
  return can(role, permission) ? children : fallback;
}
