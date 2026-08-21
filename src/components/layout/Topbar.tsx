import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, Bell, User, ChevronDown } from 'lucide-react';
import type { Alert } from '../../types';
import { severityConfig } from '../../lib/severity';
import { timeAgo } from '../../lib/format';

interface Props {
  onMenuClick: () => void;
  pageTitle: string;
  alerts: Alert[];
}

export default function Topbar({ onMenuClick, pageTitle, alerts }: Props) {
  const [query, setQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const unread = alerts.filter((a) => a.status === 'new');

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) navigate(`/threats?search=${encodeURIComponent(query.trim())}`);
  }

  return (
    <header className="flex items-center gap-3 h-16 px-4 md:px-6 border-b border-line bg-background shrink-0">
      <button
        onClick={onMenuClick}
        className="md:hidden p-2 -ml-2 rounded-md text-muted hover:text-ink hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        aria-label="Open navigation"
      >
        <Menu size={20} />
      </button>

      <h1 className="font-ui font-semibold text-ink text-base md:text-lg tracking-tight hidden sm:block whitespace-nowrap">
        {pageTitle}
      </h1>

      <form onSubmit={submitSearch} className="flex-1 max-w-md ml-2 md:ml-6" role="search">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search domains, brands, alerts…"
            aria-label="Search"
            className="w-full bg-surface border border-line rounded-md pl-8 pr-3 py-1.5 text-sm font-ui text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/40 font-mono"
          />
        </div>
      </form>

      <div className="flex items-center gap-1.5 ml-auto">
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen((v) => !v)}
            className="relative p-2 rounded-md text-muted hover:text-ink hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            aria-label={`Notifications, ${unread.length} unread`}
          >
            <Bell size={18} />
            {unread.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-accent-bright" aria-hidden="true" />
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-surface border border-line rounded-lg shadow-xl overflow-hidden z-40">
              <div className="px-3.5 py-2.5 border-b border-line flex items-center justify-between">
                <span className="font-ui text-sm font-semibold text-ink">Notifications</span>
                <span className="font-mono text-xs text-muted">{unread.length} new</span>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {alerts.length === 0 && (
                  <p className="px-3.5 py-4 text-sm font-body text-muted">No alerts yet.</p>
                )}
                {alerts.slice(0, 6).map((a) => {
                  const cfg = severityConfig[a.severity];
                  const Icon = cfg.icon;
                  return (
                    <div key={a.id} className="px-3.5 py-2.5 border-b border-line last:border-0 flex gap-2.5">
                      <Icon size={15} className={`${cfg.text} mt-0.5 shrink-0`} />
                      <div className="min-w-0">
                        <p className="font-ui text-sm text-ink leading-snug truncate">{a.title}</p>
                        <p className="font-body text-xs text-muted mt-0.5">{timeAgo(a.created_at)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <button
                onClick={() => { setNotifOpen(false); navigate('/alerts'); }}
                className="w-full text-center py-2.5 text-xs font-ui text-accent-bright hover:bg-[#161c14] border-t border-line"
              >
                View all alerts
              </button>
            </div>
          )}
        </div>

        <div className="relative" ref={userRef}>
          <button
            onClick={() => setUserOpen((v) => !v)}
            className="flex items-center gap-2 pl-1.5 pr-2 py-1.5 rounded-md hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            aria-label="User menu"
          >
            <span className="w-7 h-7 rounded-full bg-accent-dark/40 border border-accent/30 flex items-center justify-center">
              <User size={14} className="text-accent-bright" />
            </span>
            <span className="hidden sm:block font-ui text-sm text-ink">A. Marín</span>
            <ChevronDown size={14} className="hidden sm:block text-muted" />
          </button>
          {userOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-surface border border-line rounded-lg shadow-xl overflow-hidden z-40">
              <div className="px-3.5 py-3 border-b border-line">
                <p className="font-ui text-sm text-ink">A. Marín</p>
                <p className="font-body text-xs text-muted">Senior Threat Analyst</p>
              </div>
              <button
                onClick={() => { setUserOpen(false); navigate('/settings'); }}
                className="w-full text-left px-3.5 py-2.5 text-sm font-ui text-muted hover:text-ink hover:bg-[#161c14]"
              >
                Account settings
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
