import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { DevicePulse } from '@/widgets/app-shell/DevicePulse';
import { ScenarioControl } from '@/widgets/app-shell/ScenarioControl';
import { Sidebar } from '@/widgets/app-shell/Sidebar';
import { Topbar } from '@/widgets/app-shell/Topbar';

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="app-shell">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="app-frame">
        <Topbar onMenu={() => setMenuOpen(true)} />
        <DevicePulse />
        <main className="page-content">
          <Outlet />
        </main>
        <ScenarioControl />
      </div>
    </div>
  );
}
