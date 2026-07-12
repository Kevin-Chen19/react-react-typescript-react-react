import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { can, type Permission } from '@/entities/auth/model/auth';
import { useSessionStore } from '@/features/auth/model/session-store';

export function ProtectedRoute({
  children,
  permission,
}: {
  children: ReactNode;
  permission?: Permission;
}) {
  const session = useSessionStore((state) => state.session);
  const location = useLocation();
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (permission && !can(session.user.role, permission))
    return <Navigate to="/forbidden" replace />;
  return children;
}
