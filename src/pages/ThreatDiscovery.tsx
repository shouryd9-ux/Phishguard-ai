import { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Radar } from 'lucide-react';
import type { Threat } from '../types';
import LoadingState from '../components/ui/LoadingState';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import SearchBar from '../components/ui/SearchBar';
import FilterBar from '../components/ui/FilterBar';
import ThreatTable from '../components/ui/ThreatTable';
import DomainInput from '../components/ui/DomainInput';

export default function ThreatDiscovery() {
  const [threats, setThreats] = useState<Threat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [severity, setSeverity] = useState('all');
  const [status, setStatus] = useState('all');
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('search') || '');
  const navigate = useNavigate();

  const fetchThreats = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/threats');
      if (!res.ok) throw new Error('failed');
      setThreats(await res.json());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchThreats(); }, [fetchThreats]);

  useEffect(() => {
    const q = params.get('search');
    if (q !== null) setSearch(q);
  }, [params]);

  async function handleVerifyDomain(domain: string) {
    const res = await fetch('/api/threats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain }),
    });
    if (res.ok) fetchThreats();
  }

  async function createInvestigation(threat: Threat) {
    const res = await fetch('/api/investigations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain: threat.domain, threat_id: threat.id, risk_score: threat.risk_score, target_brand: threat.target_brand }),
    });
    if (res.ok) {
      const inv = await res.json();
      navigate(`/investigations/${inv.id}`);
    }
  }

  async function markStatus(id: number, newStatus: string) {
    await fetch('/api/threats', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status: newStatus }) });
    fetchThreats();
  }

  const filtered = useMemo(() => {
    return threats.filter((t) => {
      if (severity !== 'all' && t.severity !== severity) return false;
      if (status !== 'all' && t.status !== status) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (!t.domain.toLowerCase().includes(q) && !(t.target_brand || '').toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [threats, severity, status, search]);

  function onSearchChange(v: string) {
    setSearch(v);
    setParams(v ? { search: v } : {});
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="font-accent uppercase tracking-[0.18em] text-accent-bright text-[11px] font-semibold mb-1">Domain Intelligence</p>
        <h2 className="font-ui text-xl md:text-2xl font-semibold text-ink">Threat Discovery</h2>
        <p className="font-body text-sm text-muted mt-1 max-w-2xl">Submit a domain for instant ML risk analysis, or browse domains already under active monitoring.</p>
      </div>

      <div className="bg-surface border border-line rounded-lg p-4 md:p-5">
        <label className="font-ui text-xs uppercase tracking-wide text-muted mb-2 block">Verify a domain</label>
        <DomainInput onSubmit={handleVerifyDomain} />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <SearchBar value={search} onChange={onSearchChange} placeholder="Search domain or brand…" />
        <FilterBar
          filters={[
            { key: 'severity', label: 'Severity', value: severity, onChange: setSeverity, options: [
              { value: 'all', label: 'All severities' }, { value: 'CRITICAL', label: 'Critical' }, { value: 'HIGH', label: 'High' }, { value: 'MEDIUM', label: 'Medium' }, { value: 'LOW', label: 'Low' }, { value: 'SAFE', label: 'Safe' },
            ]},
            { key: 'status', label: 'Status', value: status, onChange: setStatus, options: [
              { value: 'all', label: 'All statuses' }, { value: 'active', label: 'Active' }, { value: 'monitoring', label: 'Monitoring' }, { value: 'mitigated', label: 'Mitigated' }, { value: 'resolved', label: 'Resolved' }, { value: 'false_positive', label: 'False positive' },
            ]},
          ]}
        />
      </div>

      {loading ? (
        <LoadingState label="Scanning monitored domains…" />
      ) : error ? (
        <ErrorState onRetry={fetchThreats} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Radar} title="No domains match your filters" description="Try adjusting your search or filter criteria, or verify a new domain above." />
      ) : (
        <>
          <p className="font-mono text-xs text-muted">{filtered.length} domain{filtered.length === 1 ? '' : 's'}</p>
          <ThreatTable threats={filtered} onInvestigate={createInvestigation} onMarkStatus={markStatus} />
        </>
      )}
    </div>
  );
}
