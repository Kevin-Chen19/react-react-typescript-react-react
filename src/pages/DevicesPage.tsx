import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MapPin, Plus, RotateCw, Search } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import {
  createDevice,
  deviceKeys,
  getDevices,
  rebootDevice,
} from '@/entities/device/api/device-api';
import {
  createDeviceSchema,
  type CreateDeviceInput,
  type Device,
} from '@/entities/device/model/device';
import { PermissionGuard } from '@/features/auth/ui/PermissionGuard';
import { formatDateTime } from '@/shared/lib/format';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { ErrorState, PageLoader } from '@/shared/ui/Feedback';
import { Modal } from '@/shared/ui/Modal';
import { Pagination } from '@/shared/ui/Pagination';
import { useToast } from '@/shared/ui/toast-store';

const statusMeta = {
  online: ['在线', 'success'],
  offline: ['离线', 'danger'],
  maintenance: ['维护中', 'warning'],
} as const;
function DeviceRow({
  device,
  onReboot,
  rebooting,
}: {
  device: Device;
  onReboot: (id: string) => void;
  rebooting: boolean;
}) {
  const [label, tone] = statusMeta[device.status];
  return (
    <article className="entity-row">
      <div className="entity-main">
        <span className={`status-orb status-orb--${device.status}`} />
        <div>
          <strong>{device.name}</strong>
          <small className="mono">{device.id}</small>
        </div>
      </div>
      <div className="entity-location">
        <MapPin size={15} />
        <span>
          {device.location}
          <small>{device.region}</small>
        </span>
      </div>
      <div className="stock-gauge">
        <span>
          <i style={{ width: `${device.stockLevel}%` }} />
        </span>
        <small>{device.stockLevel}%</small>
      </div>
      <Badge tone={tone}>{label}</Badge>
      <time>{formatDateTime(device.lastHeartbeat)}</time>
      <PermissionGuard permission="devices:operate">
        <Button size="sm" variant="ghost" loading={rebooting} onClick={() => onReboot(device.id)}>
          <RotateCw size={15} />
          重启
        </Button>
      </PermissionGuard>
    </article>
  );
}

export default function DevicesPage() {
  const [params, setParams] = useSearchParams();
  const [modalOpen, setModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const show = useToast((s) => s.show);
  const q = params.get('q') ?? '';
  const status = params.get('status') ?? 'all';
  const page = Number(params.get('page') ?? 1);
  const query = useQuery({
    queryKey: deviceKeys.list(q, status, page),
    queryFn: () => getDevices(q, status, page),
  });
  const createMutation = useMutation({
    mutationFn: createDevice,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: deviceKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.summary });
      setModalOpen(false);
      show({ tone: 'success', title: '设备已接入', message: '新设备已加入实时监控网络。' });
    },
  });
  const rebootMutation = useMutation({
    mutationFn: rebootDevice,
    onSuccess: (device) => {
      void queryClient.invalidateQueries({ queryKey: deviceKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.summary });
      show({ tone: 'success', title: '重启指令已完成', message: `${device.id} 已恢复在线。` });
    },
    onError: (error: Error) =>
      show({ tone: 'error', title: '设备重启失败', message: error.message }),
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateDeviceInput>({
    resolver: zodResolver(createDeviceSchema),
    defaultValues: { name: '', location: '', region: '华东' },
  });
  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setParams(next);
  };
  return (
    <div className="page-stack">
      <section className="toolbar">
        <div className="filter-search">
          <Search size={17} />
          <input
            value={q}
            onChange={(e) => updateParam('q', e.target.value)}
            placeholder="搜索设备编号、名称或位置"
          />
        </div>
        <select value={status} onChange={(e) => updateParam('status', e.target.value)}>
          <option value="all">全部状态</option>
          <option value="online">在线</option>
          <option value="offline">离线</option>
          <option value="maintenance">维护中</option>
        </select>
        <PermissionGuard permission="devices:manage">
          <Button
            onClick={() => {
              reset();
              setModalOpen(true);
            }}
          >
            <Plus size={17} />
            接入设备
          </Button>
        </PermissionGuard>
      </section>
      <section className="panel list-panel">
        <header className="list-header">
          <span>设备与节点</span>
          <span>位置</span>
          <span>库存</span>
          <span>状态</span>
          <span>最后心跳</span>
          <span>操作</span>
        </header>
        {query.isPending ? (
          <PageLoader />
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : query.data.items.length === 0 ? (
          <EmptyState title="没有匹配的设备" description="调整搜索词或状态筛选后再试。" />
        ) : (
          <>
            {query.data.items.map((device) => (
              <DeviceRow
                key={device.id}
                device={device}
                onReboot={(id) => rebootMutation.mutate(id)}
                rebooting={rebootMutation.isPending && rebootMutation.variables === device.id}
              />
            ))}
            <Pagination
              pagination={query.data.pagination}
              onPageChange={(value) => updateParam('page', String(value))}
            />
          </>
        )}
      </section>
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="接入新设备"
        description="保存后设备会立即加入模拟监控网络。"
      >
        <form className="modal-form" onSubmit={handleSubmit((data) => createMutation.mutate(data))}>
          <label>
            设备名称
            <input {...register('name')} placeholder="例如：陆家嘴中心 · A1" />
            {errors.name ? <small>{errors.name.message}</small> : null}
          </label>
          <label>
            安装位置
            <input {...register('location')} placeholder="填写可供运维定位的详细地址" />
            {errors.location ? <small>{errors.location.message}</small> : null}
          </label>
          <label>
            运营区域
            <select {...register('region')}>
              <option>华东</option>
              <option>华北</option>
              <option>华南</option>
              <option>华中</option>
              <option>西南</option>
            </select>
          </label>
          <div className="modal-actions">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              取消
            </Button>
            <Button type="submit" loading={createMutation.isPending}>
              保存设备
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

import { dashboardKeys } from '@/widgets/dashboard/api/dashboard-api';
import { EmptyState } from '@/shared/ui/Feedback';
