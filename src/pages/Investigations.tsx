import { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileSearch2, ChevronRight } from 'lucide-react';
import type { Investigation } from '../types';
import LoadingState from '../components/ui/LoadingState';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import RiskBadge from '../components/ui/RiskBadge';
import FilterBar from '../components/ui/FilterBar';
import DomainInput from '../components/ui/DomainInput';
import { formatDateTime } from '../lib/format';

export default function Investigations() {
  const [items, setItems] = useState<Investigation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [status, setStatus] = useState('all');
  const navigate = useNavigate();

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/investigations');
      if (!res.ok) throw new Error('failed');
      setItems(await res.json());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  async function openNewInvestigation(domain: string) {
    const res = await fetch('/api/investigations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain }),
    });
    if (res.ok) {
      const inv = await res.json();
      navigate(`/investigations/${inv.id}`);
    }
  }

  const filtered = useMemo(
    () => items.filter((i) => status === 'all' || i.status === status),
    [items, status]
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="font-accent uppercase tracking-[0.18em] text-accent-bright text-[11px] font-semibold mb-1">Threat Intelligence Console</p>
        <h2 className="font-ui text-xl md:text-2xl font-semibold text-ink">Investigations</h2>
        <p className="font-body text-sm text-muted mt-1 max-w-2xl">Deep-dive analysis for suspicious domains: DNS, WHOIS, SSL, ML scoring, and evidentiary review.</p>
      </div>

      <div className="bg-surface border border-line rounded-lg p-4 md:p-5">
        <label className="font-ui text-xs uppercase tracking-wide text-muted mb-2 block">Open a new investigation</label>
        <DomainInput onSubmit={openNewInvestigation} buttonLabel="Open Investigation" />
      </div>

      <FilterBar filters={[
        { key: 'status', label: 'Status', value: status, onChange: setStatus, options: [
          { value: 'all', label: 'All statuses' }, { value: 'open', label: 'Open' }, { value: 'in_progress', label: 'In progress' }, { value: 'closed', label: 'Closed' },
        ]},
      ]} />

      {loading ? (
        <LoadingState label="Loading investigations…" />
      ) : error ? (
        <ErrorState onRetry={fetchItems} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={FileSearch2} title="No investigations yet" description="Open an investigation from Threat Discovery, or start one directly above." />
      ) : (
        <div className="border border-line rounded-lg bg-surface divide-y divide-[#28301A]">
          {filtered.map((inv) => (
            <button
              key={inv.id}
              onClick={() => navigate(`/investigations/${inv.id}`)}
              className="w-full flex items-center gap-3 p-4 text-left hover:bg-[#161c14]/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-sm text-ink">{inv.domain}</span>
                  <RiskBadge severity={inv.severity} size="sm" />
                  <span className={`font-ui text-[11px] uppercase tracking-wide px-1.5 py-0.5 rounded border ${
                    inv.status === 'open' ? 'text-accent-bright bg-accent/10 border-accent/30' :
                    inv.status === 'in_progress' ? 'text-[#E2B93B] bg-[#E2B93B]/10 border-[#E2B93B]/25' :
                    'text-muted bg-[#161c14] border-line'
                  }`}>{inv.status.replace('_', ' ')}</span>
                </div>
                <p className="font-body text-xs text-muted mt-1">Assigned to {inv.assigned_to} · Opened {formatDateTime(inv.created_at)}</p>
              </div>
              <ChevronRight size={16} className="text-muted shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
