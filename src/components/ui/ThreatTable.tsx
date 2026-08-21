import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpDown, FileSearch2, ShieldOff, ExternalLink } from 'lucide-react';
import type { Threat } from '../../types';
import RiskBadge from './RiskBadge';
import { formatDate, registrationAge } from '../../lib/format';

type SortKey = 'domain' | 'risk_score' | 'first_seen' | 'registration_date';

interface Props {
  threats: Threat[];
  onInvestigate?: (threat: Threat) => void;
  onMarkStatus?: (id: number, status: string) => void;
  compact?: boolean;
}

export default function ThreatTable({ threats, onInvestigate, onMarkStatus, compact }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('risk_score');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const navigate = useNavigate();

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
  }

  const sorted = [...threats].sort((a, b) => {
    let av: string | number = a[sortKey] ?? '';
    let bv: string | number = b[sortKey] ?? '';
    if (sortKey === 'first_seen' || sortKey === 'registration_date') {
      av = new Date(av || 0).getTime();
      bv = new Date(bv || 0).getTime();
    }
    if (typeof av === 'string') av = av.toLowerCase();
    if (typeof bv === 'string') bv = bv.toLowerCase();
    if (av < bv) return sortDir === 'asc' ? -1 : 1;
    if (av > bv) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const Header = ({ label, sortField }: { label: string; sortField?: SortKey }) => (
    <th className="text-left font-ui text-xs uppercase tracking-wide text-muted font-medium px-3 py-2.5 whitespace-nowrap">
      {sortField ? (
        <button onClick={() => toggleSort(sortField)} className="inline-flex items-center gap-1 hover:text-ink transition-colors">
          {label} <ArrowUpDown size={11} className={sortKey === sortField ? 'text-accent-bright' : 'text-muted'} />
        </button>
      ) : label}
    </th>
  );

  return (
    <div className="overflow-x-auto border border-line rounded-lg bg-surface">
      <table className="w-full min-w-[860px] border-collapse">
        <thead className="border-b border-line">
          <tr>
            <Header label="Domain" sortField="domain" />
            <Header label="Risk" sortField="risk_score" />
            <Header label="Target Brand" />
            <Header label="First Seen" sortField="first_seen" />
            <Header label="Reg. Age" sortField="registration_date" />
            <Header label="Status" />
            <Header label="Actions" />
          </tr>
        </thead>
        <tbody>
          {sorted.map((t, idx) => (
            <tr key={t.id} className={`border-b border-line last:border-0 hover:bg-[#161c14]/60 transition-colors ${idx % 2 === 1 ? 'bg-[#0d120d]' : ''}`}>
              <td className="px-3 py-2.5">
                <span className="font-mono text-sm text-ink">{t.domain}</span>
              </td>
              <td className="px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-muted">{t.risk_score}</span>
                  <RiskBadge severity={t.severity} size="sm" />
                </div>
              </td>
              <td className="px-3 py-2.5">
                <span className="font-ui text-sm text-ink">{t.target_brand || '—'}</span>
              </td>
              <td className="px-3 py-2.5">
                <span className="font-body text-sm text-muted">{formatDate(t.first_seen)}</span>
              </td>
              <td className="px-3 py-2.5">
                <span className="font-mono text-xs text-muted">{registrationAge(t.registration_date)}</span>
              </td>
              <td className="px-3 py-2.5">
                <span className={`font-ui text-xs capitalize px-1.5 py-0.5 rounded border ${
                  t.status === 'active' ? 'text-[#E2453B] bg-[#E2453B]/10 border-[#E2453B]/25' :
                  t.status === 'monitoring' ? 'text-[#E2B93B] bg-[#E2B93B]/10 border-[#E2B93B]/25' :
                  t.status === 'mitigated' || t.status === 'resolved' ? 'text-accent-bright bg-accent/10 border-accent/25' :
                  'text-muted bg-[#161c14] border-line'
                }`}>
                  {t.status.replace('_', ' ')}
                </span>
              </td>
              <td className="px-3 py-2.5">
                <div className="flex items-center gap-1.5">
                  {onInvestigate && (
                    <button
                      onClick={() => onInvestigate(t)}
                      title="Investigate"
                      className="p-1.5 rounded-md border border-line text-muted hover:text-accent-bright hover:border-accent/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                    >
                      <FileSearch2 size={14} />
                    </button>
                  )}
                  {onMarkStatus && t.status !== 'mitigated' && (
                    <button
                      onClick={() => onMarkStatus(t.id, 'mitigated')}
                      title="Mark mitigated"
                      className="p-1.5 rounded-md border border-line text-muted hover:text-ink hover:border-accent/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                    >
                      <ShieldOff size={14} />
                    </button>
                  )}
                  {!compact && (
                    <button
                      onClick={() => navigate(`/threats?search=${encodeURIComponent(t.domain)}`)}
                      title="Open in Threat Discovery"
                      className="p-1.5 rounded-md border border-line text-muted hover:text-ink hover:border-accent/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                    >
                      <ExternalLink size={14} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
