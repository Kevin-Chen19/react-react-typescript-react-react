import { Bell, Menu, Search } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { roleLabels } from '@/entities/auth/model/auth';
import { useSessionStore } from '@/features/auth/model/session-store';

const titles: Record<string, { title: string; eyebrow: string }> = {
  '/dashboard': { title: '运营总览', eyebrow: '实时态势' },
  '/sales': { title: '销售交易', eyebrow: '营收分析' },
  '/devices': { title: '设备网络', eyebrow: '终端管理' },
  '/products': { title: '商品库存', eyebrow: '货道供给' },
  '/logistics': { title: '补货任务', eyebrow: '现场履约' },
  '/access': { title: '访问控制', eyebrow: '组织安全' },
};

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { pathname } = useLocation();
  const meta = titles[pathname] ?? { title: '脉动零售', eyebrow: '运营平台' };
  const user = useSessionStore((state) => state.session?.user);
  return (
    <header className="topbar">
      <button className="menu-button" onClick={onMenu} aria-label="打开导航">
        <Menu />
      </button>
      <div className="page-heading">
        <span>{meta.eyebrow}</span>
        <h1>{meta.title}</h1>
      </div>
      <div className="topbar__actions">
        <button className="global-search" aria-label="全局搜索">
          <Search size={17} />
          <span>搜索设备、商品或订单</span>
          <kbd>⌘ K</kbd>
        </button>
        <button className="icon-button" aria-label="通知">
          <Bell size={18} />
          <i />
        </button>
        <div className="profile">
          <span>{user?.name.slice(0, 1)}</span>
          <div>
            <strong>{user?.name}</strong>
            <small>{user ? roleLabels[user.role] : ''}</small>
          </div>
        </div>
      </div>
    </header>
  );
}
