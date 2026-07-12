import { useQueries } from '@tanstack/react-query';
import { Check, Clock3, ShieldCheck } from 'lucide-react';
import { roleLabels, type Role } from '@/entities/auth/model/auth';
import { getAuditLogs, getUsers } from '@/entities/user/api/user-api';
import { formatDateTime } from '@/shared/lib/format';
import { Badge } from '@/shared/ui/Badge';
import { ErrorState, PageLoader } from '@/shared/ui/Feedback';

const roleAccess: Record<Role, string[]> = {
  admin: ['全部模块', '用户管理', '角色权限'],
  operations: ['运营总览', '设备管理', '商品库存', '补货任务'],
  finance: ['运营总览', '销售交易', '报表导出'],
  maintenance: ['运营总览', '设备操作', '维修任务'],
};
export default function AccessPage() {
  const [users, logs] = useQueries({
    queries: [
      { queryKey: ['users'], queryFn: getUsers },
      { queryKey: ['audit-logs'], queryFn: getAuditLogs },
    ],
  });
  if (users.isPending || logs.isPending) return <PageLoader />;
  if (users.isError || logs.isError)
    return (
      <ErrorState
        onRetry={() => {
          void users.refetch();
          void logs.refetch();
        }}
      />
    );
  return (
    <div className="page-stack">
      <section className="security-banner">
        <ShieldCheck />
        <div>
          <span className="section-kicker">RBAC 教学模型</span>
          <h2>权限同时作用于路由、操作与模拟 API</h2>
          <p>界面隐藏仅改善体验；MSW handler 仍会独立返回 403，模拟真实服务端鉴权。</p>
        </div>
      </section>
      <section className="access-grid">
        <article className="panel">
          <header className="panel__header">
            <div>
              <span className="section-kicker">组织成员</span>
              <h3>用户与角色</h3>
            </div>
            <Badge tone="info">{users.data.items.length} 人</Badge>
          </header>
          <div className="user-list">
            {users.data.items.map((user) => (
              <div key={user.id}>
                <span className="avatar">{user.name.slice(0, 1)}</span>
                <div>
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                </div>
                <Badge tone={user.status === 'active' ? 'success' : 'neutral'}>
                  {user.status === 'active' ? '正常' : '已停用'}
                </Badge>
                <span>{roleLabels[user.role]}</span>
              </div>
            ))}
          </div>
        </article>
        <article className="panel">
          <header className="panel__header">
            <div>
              <span className="section-kicker">角色范围</span>
              <h3>权限摘要</h3>
            </div>
          </header>
          <div className="role-matrix">
            {Object.entries(roleAccess).map(([role, access]) => (
              <div key={role}>
                <strong>{roleLabels[role as Role]}</strong>
                <ul>
                  {access.map((item) => (
                    <li key={item}>
                      <Check size={13} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </article>
      </section>
      <section className="panel">
        <header className="panel__header">
          <div>
            <span className="section-kicker">不可抵赖性</span>
            <h3>最近审计事件</h3>
          </div>
        </header>
        <div className="audit-list">
          {logs.data.items.map((log) => (
            <article key={log.id}>
              <Clock3 />
              <div>
                <strong>{log.action}</strong>
                <small>
                  {log.operator} · {log.resource}
                </small>
              </div>
              <time>{formatDateTime(log.createdAt)}</time>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
