import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Radar, FileSearch2, Building2, BellRing,
  FileBarChart2, Settings2, ShieldHalf, X,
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
  open: boolean;
  onClose: () => void;
}

export default function MobileSidebar({ open, onClose }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute left-0 top-0 h-full w-[248px] bg-surface border-r border-line flex flex-col"
          >
            <div className="flex items-center justify-between gap-2 h-16 px-4 border-b border-line">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center w-8 h-8 rounded-md bg-accent/15 border border-accent/30">
                  <ShieldHalf size={18} className="text-accent-bright" strokeWidth={2.25} />
                </div>
                <span className="font-ui font-semibold text-ink text-[15px] tracking-tight">
                  PhishGuard<span className="text-accent-bright"> AI</span>
                </span>
              </div>
              <button onClick={onClose} aria-label="Close navigation" className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-[#161c14]">
                <X size={18} />
              </button>
            </div>
            <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-md px-2.5 py-2.5 text-sm font-ui transition-colors ${
                      isActive ? 'bg-accent/12 text-accent-bright border border-accent/25' : 'text-muted border border-transparent hover:bg-[#161c14] hover:text-ink'
                    }`
                  }
                >
                  <Icon size={18} strokeWidth={2} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
