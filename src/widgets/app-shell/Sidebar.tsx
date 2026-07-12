import {
  BarChart3,
  Boxes,
  ClipboardList,
  Gauge,
  LogOut,
  PackageSearch,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { can, type Permission } from '@/entities/auth/model/auth';
import { useSessionStore } from '@/features/auth/model/session-store';
import { cn } from '@/shared/lib/cn';

const navigation: Array<{ to: string; label: string; icon: typeof Gauge; permission: Permission }> =
  [
    { to: '/dashboard', label: '运营总览', icon: Gauge, permission: 'dashboard:view' },
    { to: '/sales', label: '销售交易', icon: BarChart3, permission: 'sales:view' },
    { to: '/devices', label: '设备网络', icon: Boxes, permission: 'devices:view' },
    { to: '/products', label: '商品库存', icon: PackageSearch, permission: 'products:view' },
    { to: '/logistics', label: '补货任务', icon: ClipboardList, permission: 'logistics:view' },
    { to: '/access', label: '访问控制', icon: ShieldCheck, permission: 'access:view' },
  ];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const session = useSessionStore((state) => state.session);
  const signOut = useSessionStore((state) => state.signOut);
  return (
    <>
      <div
        className={cn('sidebar-scrim', open && 'is-open')}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={cn('sidebar', open && 'is-open')}>
        <div className="brand">
          <span className="brand__mark">
            <Zap size={18} fill="currentColor" />
          </span>
          <span>
            <strong>脉动零售</strong>
            <small>SMART OPS</small>
          </span>
          <button className="sidebar__close" onClick={onClose} aria-label="关闭导航">
            <X />
          </button>
        </div>
        <nav aria-label="主要导航">
          {navigation
            .filter((item) => can(session?.user.role, item.permission))
            .map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) => cn('nav-item', isActive && 'is-active')}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            ))}
        </nav>
        <div className="sidebar__footer">
          <div className="workspace">
            <span>华东运营中心</span>
            <strong>Production CN-01</strong>
          </div>
          <button className="nav-item" onClick={signOut}>
            <LogOut size={18} />
            <span>退出登录</span>
          </button>
        </div>
      </aside>
    </>
  );
}
