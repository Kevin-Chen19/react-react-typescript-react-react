import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Plus, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { deviceKeys, getDevices } from '@/entities/device/api/device-api';
import { createTask, getTasks, taskKeys, updateTask } from '@/entities/logistics/api/task-api';
import { createTaskSchema, type CreateTaskInput } from '@/entities/logistics/model/task';
import { PermissionGuard } from '@/features/auth/ui/PermissionGuard';
import { formatDateTime } from '@/shared/lib/format';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { EmptyState, ErrorState, PageLoader } from '@/shared/ui/Feedback';
import { Modal } from '@/shared/ui/Modal';
import { useToast } from '@/shared/ui/toast-store';
import { dashboardKeys } from '@/widgets/dashboard/api/dashboard-api';

const urgencyMeta = {
  emergency: ['紧急补货', 'danger'],
  maintenance: ['设备维修', 'warning'],
  normal: ['常规任务', 'info'],
} as const;
const statusLabels = { pending: '待分派', assigned: '执行中', completed: '已完成' };
export default function LogisticsPage() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const show = useToast((s) => s.show);
  const tasks = useQuery({ queryKey: taskKeys.all, queryFn: getTasks });
  const devices = useQuery({
    queryKey: deviceKeys.list('', 'all', 1),
    queryFn: () => getDevices('', 'all', 1),
  });
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: taskKeys.all });
    void queryClient.invalidateQueries({ queryKey: dashboardKeys.summary });
    void queryClient.invalidateQueries({ queryKey: deviceKeys.all });
  };
  const createMutation = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      invalidate();
      setOpen(false);
      show({ tone: 'success', title: '任务已创建', message: '任务已进入待分派队列。' });
    },
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'assigned' | 'completed' }) =>
      updateTask(id, status, status === 'assigned' ? '当前用户' : undefined),
    onSuccess: (_, variables) => {
      invalidate();
      show({
        tone: 'success',
        title: variables.status === 'completed' ? '任务已完成' : '任务已接收',
        message:
          variables.status === 'completed'
            ? '关联设备库存已同步恢复。'
            : '任务状态已变更为执行中。',
      });
    },
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTaskInput>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: { deviceId: '', detail: '', urgency: 'normal' },
  });
  if (tasks.isPending || devices.isPending) return <PageLoader />;
  if (tasks.isError || devices.isError)
    return (
      <ErrorState
        onRetry={() => {
          void tasks.refetch();
          void devices.refetch();
        }}
      />
    );
  return (
    <div className="page-stack">
      <section className="page-intro compact">
        <div>
          <span className="section-kicker">任务流</span>
          <h2>
            {tasks.data.items.filter((task) => task.status !== 'completed').length}{' '}
            项现场任务正在等待履约
          </h2>
          <p>完成补货任务后，模拟 API 会同步更新关联设备库存。</p>
        </div>
        <PermissionGuard permission="logistics:manage">
          <Button
            onClick={() => {
              reset();
              setOpen(true);
            }}
          >
            <Plus size={17} />
            创建任务
          </Button>
        </PermissionGuard>
      </section>
      <section className="kanban">
        {(['pending', 'assigned', 'completed'] as const).map((status) => (
          <div className="kanban-column" key={status}>
            <header>
              <span>{statusLabels[status]}</span>
              <Badge>{tasks.data.items.filter((task) => task.status === status).length}</Badge>
            </header>
            <div>
              {tasks.data.items
                .filter((task) => task.status === status)
                .map((task) => {
                  const [label, tone] = urgencyMeta[task.urgency];
                  return (
                    <article className="task-card" key={task.id}>
                      <div>
                        <Badge tone={tone}>{label}</Badge>
                        <small className="mono">{task.id}</small>
                      </div>
                      <h3>{task.deviceName}</h3>
                      <p>{task.detail}</p>
                      <footer>
                        <time>{formatDateTime(task.createdAt)}</time>
                        <PermissionGuard permission="logistics:manage">
                          {status === 'pending' ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                updateMutation.mutate({ id: task.id, status: 'assigned' })
                              }
                            >
                              <UserCheck size={15} />
                              接收
                            </Button>
                          ) : status === 'assigned' ? (
                            <Button
                              size="sm"
                              onClick={() =>
                                updateMutation.mutate({ id: task.id, status: 'completed' })
                              }
                            >
                              <CheckCircle2 size={15} />
                              完成
                            </Button>
                          ) : null}
                        </PermissionGuard>
                      </footer>
                    </article>
                  );
                })}
              {tasks.data.items.every((task) => task.status !== status) ? (
                <EmptyState title="暂无任务" description="此阶段当前没有任务。" />
              ) : null}
            </div>
          </div>
        ))}
      </section>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="创建现场任务"
        description="任务创建后会立即进入待分派队列。"
      >
        <form className="modal-form" onSubmit={handleSubmit((data) => createMutation.mutate(data))}>
          <label>
            关联设备
            <select {...register('deviceId')}>
              <option value="">请选择设备</option>
              {devices.data.items.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.name}
                </option>
              ))}
            </select>
            {errors.deviceId ? <small>{errors.deviceId.message}</small> : null}
          </label>
          <label>
            任务类型
            <select {...register('urgency')}>
              <option value="normal">常规任务</option>
              <option value="emergency">紧急补货</option>
              <option value="maintenance">设备维修</option>
            </select>
          </label>
          <label>
            任务内容
            <textarea
              rows={4}
              {...register('detail')}
              placeholder="说明需要处理的商品、数量或故障"
            />
            {errors.detail ? <small>{errors.detail.message}</small> : null}
          </label>
          <div className="modal-actions">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button type="submit" loading={createMutation.isPending}>
              创建任务
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
