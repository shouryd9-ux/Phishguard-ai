import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import MobileSidebar from './MobileSidebar';
import Topbar from './Topbar';
import type { Alert } from '../../types';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Security Operations Dashboard',
  '/threats': 'Threat Discovery',
  '/investigations': 'Investigations',
  '/brands': 'Brand Monitoring',
  '/alerts': 'Alerts',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

function resolveTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname.startsWith('/investigations/')) return 'Investigation Console';
  return 'PhishGuard AI';
}

export default function ApplicationShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const location = useLocation();

  useEffect(() => {
    let active = true;
    fetch('/api/alerts')
      .then((r) => r.json())
      .then((d) => { if (active && Array.isArray(d)) setAlerts(d); })
      .catch(() => {});
    const interval = setInterval(() => {
      fetch('/api/alerts').then((r) => r.json()).then((d) => { if (active && Array.isArray(d)) setAlerts(d); }).catch(() => {});
    }, 30000);
    return () => { active = false; clearInterval(interval); };
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  return (
    <div className="flex h-screen w-full bg-background text-ink overflow-hidden">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onMenuClick={() => setMobileOpen(true)} pageTitle={resolveTitle(location.pathname)} alerts={alerts} />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-[1400px] mx-auto p-4 md:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
