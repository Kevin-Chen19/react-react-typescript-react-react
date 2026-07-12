import { z } from 'zod';
import { apiRequest } from '@/shared/api/http-client';

export const dashboardSummarySchema = z.object({
  salesToday: z.number(),
  orderCount: z.number(),
  onlineDevices: z.number(),
  offlineDevices: z.number(),
  maintenanceDevices: z.number(),
  totalDevices: z.number(),
  lowStockProducts: z.number(),
  pendingTasks: z.number(),
  salesTrend: z.array(z.number()),
});
export type DashboardSummary = z.infer<typeof dashboardSummarySchema>;
export const dashboardKeys = { summary: ['dashboard', 'summary'] as const };
export const getDashboardSummary = () =>
  apiRequest('/dashboard/summary', { schema: dashboardSummarySchema });
