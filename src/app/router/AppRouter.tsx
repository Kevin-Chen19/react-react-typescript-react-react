import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/app/router/ProtectedRoute';
import { AppShell } from '@/widgets/app-shell/AppShell';
import { PageLoader } from '@/shared/ui/Feedback';

const LoginPage = lazy(() => import('@/pages/LoginPage'));
const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const SalesPage = lazy(() => import('@/pages/SalesPage'));
const DevicesPage = lazy(() => import('@/pages/DevicesPage'));
const ProductsPage = lazy(() => import('@/pages/ProductsPage'));
const LogisticsPage = lazy(() => import('@/pages/LogisticsPage'));
const AccessPage = lazy(() => import('@/pages/AccessPage'));
const ForbiddenPage = lazy(() => import('@/pages/ForbiddenPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

const guarded = (
  permission: Parameters<typeof ProtectedRoute>[0]['permission'],
  node: React.ReactNode,
) => <ProtectedRoute permission={permission}>{node}</ProtectedRoute>;
export function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/forbidden"
          element={
            <ProtectedRoute>
              <ForbiddenPage />
            </ProtectedRoute>
          }
        />
        <Route
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={guarded('dashboard:view', <DashboardPage />)} />
          <Route path="sales" element={guarded('sales:view', <SalesPage />)} />
          <Route path="devices" element={guarded('devices:view', <DevicesPage />)} />
          <Route path="products" element={guarded('products:view', <ProductsPage />)} />
          <Route path="logistics" element={guarded('logistics:view', <LogisticsPage />)} />
          <Route path="access" element={guarded('access:view', <AccessPage />)} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
