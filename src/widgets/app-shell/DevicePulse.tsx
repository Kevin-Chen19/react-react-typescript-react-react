import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CircleDot, Wrench } from 'lucide-react';
import { dashboardKeys, getDashboardSummary } from '@/widgets/dashboard/api/dashboard-api';

export function DevicePulse() {
  const { data } = useQuery({ queryKey: dashboardKeys.summary, queryFn: getDashboardSummary });
  return (
    <div className="device-pulse" aria-label="设备实时状态">
      <span className="device-pulse__label">
        <i />
        LIVE NETWORK
      </span>
      <div>
        <span>
          <CircleDot size={14} />
          在线 <strong>{data?.onlineDevices ?? '—'}</strong>
        </span>
        <span className="pulse-offline">
          <AlertTriangle size={14} />
          离线 <strong>{data?.offlineDevices ?? '—'}</strong>
        </span>
        <span className="pulse-maintenance">
          <Wrench size={14} />
          维护 <strong>{data?.maintenanceDevices ?? '—'}</strong>
        </span>
        <span className="pulse-stock">
          低库存 <strong>{data?.lowStockProducts ?? '—'}</strong>
        </span>
      </div>
      <time>数据刷新 · 30 秒</time>
    </div>
  );
}
