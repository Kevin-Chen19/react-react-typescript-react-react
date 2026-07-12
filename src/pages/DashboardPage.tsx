import { useQueries } from '@tanstack/react-query';
import {
  ArrowRight,
  Banknote,
  Boxes,
  ClipboardCheck,
  PackageX,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { deviceKeys, getDevices } from '@/entities/device/api/device-api';
import { getTasks, taskKeys } from '@/entities/logistics/api/task-api';
import { Badge } from '@/shared/ui/Badge';
import { ErrorState, PageLoader } from '@/shared/ui/Feedback';
import { formatCurrency, formatNumber } from '@/shared/lib/format';
import { dashboardKeys, getDashboardSummary } from '@/widgets/dashboard/api/dashboard-api';

export default function DashboardPage() {
  const [summary, deviceList, taskList] = useQueries({
    queries: [
      { queryKey: dashboardKeys.summary, queryFn: getDashboardSummary },
      { queryKey: deviceKeys.list('', 'all', 1), queryFn: () => getDevices('', 'all', 1) },
      { queryKey: taskKeys.all, queryFn: getTasks },
    ],
  });
  if (summary.isPending || deviceList.isPending || taskList.isPending) return <PageLoader />;
  if (summary.isError || deviceList.isError || taskList.isError)
    return (
      <ErrorState
        onRetry={() => {
          void summary.refetch();
          void deviceList.refetch();
          void taskList.refetch();
        }}
      />
    );
  const data = summary.data;
  const maxTrend = Math.max(...data.salesTrend);
  const alerts = deviceList.data.items.filter(
    (device) => device.status !== 'online' || device.stockLevel < 30,
  );
  const tasks = taskList.data.items.filter((task) => task.status !== 'completed').slice(0, 3);
  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <span className="section-kicker">2026 年 7 月 12 日 · 华东运营中心</span>
          <h2>
            现在，网络中有 <em>{data.offlineDevices + data.maintenanceDevices} 台设备</em>需要处理。
          </h2>
          <p>经营数据、设备心跳和现场任务已经汇聚到同一条处置链路。</p>
        </div>
        <Link className="text-link" to="/devices">
          查看设备网络 <ArrowRight size={16} />
        </Link>
      </section>
      <section className="metric-grid">
        <article className="metric metric--hero">
          <span>
            <Banknote />
            今日销售额
          </span>
          <strong>{formatCurrency(data.salesToday)}</strong>
          <small>
            <TrendingUp size={14} />
            较昨日同期增长 8.4%
          </small>
        </article>
        <article className="metric">
          <span>
            <ShoppingBag />
            成功订单
          </span>
          <strong>{formatNumber(data.orderCount)}</strong>
          <small>支付成功率 98.7%</small>
        </article>
        <article className="metric">
          <span>
            <Boxes />
            在线设备
          </span>
          <strong>
            {data.onlineDevices}
            <i>/ {data.totalDevices}</i>
          </strong>
          <small>{Math.round((data.onlineDevices / data.totalDevices) * 100)}% 网络可用率</small>
        </article>
        <article className="metric">
          <span>
            <PackageX />
            低库存商品
          </span>
          <strong>{data.lowStockProducts}</strong>
          <small>建议今日完成补货</small>
        </article>
      </section>
      <section className="dashboard-grid">
        <article className="panel trend-panel">
          <header className="panel__header">
            <div>
              <span className="section-kicker">销售节奏</span>
              <h3>近 7 个时段成交趋势</h3>
            </div>
            <Badge tone="success">实时聚合</Badge>
          </header>
          <div className="trend-chart" aria-label="销售趋势柱状图">
            {data.salesTrend.map((value, index) => (
              <div key={index}>
                <span style={{ height: `${(value / maxTrend) * 100}%` }}>
                  <i>{value}k</i>
                </span>
                <small>{8 + index * 2}:00</small>
              </div>
            ))}
          </div>
        </article>
        <article className="panel alert-panel">
          <header className="panel__header">
            <div>
              <span className="section-kicker">异常队列</span>
              <h3>优先处理</h3>
            </div>
            <Badge tone={alerts.length ? 'warning' : 'success'}>{alerts.length} 项</Badge>
          </header>
          <div className="alert-list">
            {alerts.map((device) => (
              <Link to="/devices" key={device.id}>
                <span className={`status-dot status-dot--${device.status}`} />
                <div>
                  <strong>{device.name}</strong>
                  <small>
                    {device.status === 'offline'
                      ? '心跳中断'
                      : device.status === 'maintenance'
                        ? '维护锁定'
                        : `库存仅 ${device.stockLevel}%`}
                  </small>
                </div>
                <ArrowRight size={16} />
              </Link>
            ))}
          </div>
        </article>
      </section>
      <section className="panel">
        <header className="panel__header">
          <div>
            <span className="section-kicker">现场履约</span>
            <h3>待处理任务</h3>
          </div>
          <Link className="text-link" to="/logistics">
            全部任务 <ArrowRight size={15} />
          </Link>
        </header>
        <div className="task-strip">
          {tasks.map((task) => (
            <article key={task.id}>
              <ClipboardCheck />
              <div>
                <small>
                  {task.id} · {task.deviceName}
                </small>
                <strong>{task.detail}</strong>
              </div>
              <Badge
                tone={
                  task.urgency === 'emergency'
                    ? 'danger'
                    : task.urgency === 'maintenance'
                      ? 'warning'
                      : 'info'
                }
              >
                {task.urgency === 'emergency'
                  ? '紧急'
                  : task.urgency === 'maintenance'
                    ? '维修'
                    : '常规'}
              </Badge>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
