import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Radar, FileSearch2, Building2, BellRing,
  FileBarChart2, Settings2, ChevronsLeft, ChevronsRight, ShieldHalf,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/threats', label: 'Threat Discovery', icon: Radar },
  { to: '/investigations', label: 'Investigations', icon: FileSearch2 },
  { to: '/brands', label: 'Brand Monitoring', icon: Building2 },
  { to: '/alerts', label: 'Alerts', icon: BellRing },
  { to: '/reports', label: 'Reports', icon: FileBarChart2 },
  { to: '/settings', label: 'Settings', icon: Settings2 },
];

interface Props {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: Props) {
  return (
    <aside
      className={`hidden md:flex flex-col shrink-0 border-r border-line bg-surface transition-[width] duration-200 ${
        collapsed ? 'w-[68px]' : 'w-[248px]'
      }`}
      aria-label="Primary navigation"
    >
      <div className="flex items-center gap-2.5 h-16 px-4 border-b border-line">
        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-accent/15 border border-accent/30 shrink-0">
          <ShieldHalf size={18} className="text-accent-bright" strokeWidth={2.25} />
        </div>
        {!collapsed && (
          <span className="font-ui font-semibold text-ink text-[15px] tracking-tight leading-none whitespace-nowrap">
            PhishGuard<span className="text-accent-bright"> AI</span>
          </span>
        )}
      </div>

      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-md px-2.5 py-2 text-sm font-ui transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 ${
                isActive
                  ? 'bg-accent/12 text-accent-bright border border-accent/25'
                  : 'text-muted border border-transparent hover:bg-[#161c14] hover:text-ink'
              }`
            }
            title={collapsed ? label : undefined}
          >
            <Icon size={17} strokeWidth={2} className="shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-2 border-t border-line">
        <button
          onClick={onToggle}
          className="flex items-center gap-2 w-full rounded-md px-2.5 py-2 text-xs font-ui text-muted hover:text-ink hover:bg-[#161c14] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
