import { useEffect, useState, useCallback, useMemo } from 'react';
import { Building2, Plus, ChevronDown, X } from 'lucide-react';
import type { Brand } from '../types';
import LoadingState from '../components/ui/LoadingState';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import SearchBar from '../components/ui/SearchBar';
import RiskBadge from '../components/ui/RiskBadge';
import { levenshtein } from '../lib/format';
import { formatDate } from '../lib/format';

export default function BrandMonitoring() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', domain: '', industry: '' });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchBrands = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/brands');
      if (!res.ok) throw new Error('failed');
      setBrands(await res.json());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBrands(); }, [fetchBrands]);

  async function submitBrand(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.domain.trim()) {
      setFormError('Brand name and official domain are required.');
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/brands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setForm({ name: '', domain: '', industry: '' });
        setShowForm(false);
        fetchBrands();
      } else {
        setFormError('Failed to add brand. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const filtered = useMemo(
    () => brands.filter((b) => b.name.toLowerCase().includes(search.toLowerCase()) || b.domain.toLowerCase().includes(search.toLowerCase())),
    [brands, search]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <p className="font-accent uppercase tracking-[0.18em] text-accent-bright text-[11px] font-semibold mb-1">Impersonation Defense</p>
          <h2 className="font-ui text-xl md:text-2xl font-semibold text-ink">Brand Monitoring</h2>
          <p className="font-body text-sm text-muted mt-1 max-w-2xl">Track brands for typosquatting and impersonation across the domains PhishGuard AI has observed.</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-accent text-[#080B08] font-ui font-semibold text-sm hover:bg-accent-bright transition-colors shrink-0"
        >
          {showForm ? <X size={14} /> : <Plus size={14} />} {showForm ? 'Cancel' : 'Add Brand'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={submitBrand} className="bg-surface border border-line rounded-lg p-4 md:p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="font-ui text-xs text-muted block mb-1">Brand name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full bg-[#0d120d] border border-line rounded-md px-3 py-2 text-sm font-ui text-ink focus:outline-none focus:ring-2 focus:ring-accent/50" placeholder="Acme Bank" />
          </div>
          <div>
            <label className="font-ui text-xs text-muted block mb-1">Official domain</label>
            <input value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} className="w-full bg-[#0d120d] border border-line rounded-md px-3 py-2 text-sm font-mono text-ink focus:outline-none focus:ring-2 focus:ring-accent/50" placeholder="acmebank.com" />
          </div>
          <div>
            <label className="font-ui text-xs text-muted block mb-1">Industry</label>
            <input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className="w-full bg-[#0d120d] border border-line rounded-md px-3 py-2 text-sm font-ui text-ink focus:outline-none focus:ring-2 focus:ring-accent/50" placeholder="Financial Services" />
          </div>
          {formError && <p className="sm:col-span-3 font-body text-xs text-[#E2453B]" role="alert">{formError}</p>}
          <div className="sm:col-span-3">
            <button disabled={submitting} type="submit" className="px-4 py-2 rounded-md bg-accent text-[#080B08] font-ui font-semibold text-sm hover:bg-accent-bright disabled:opacity-60 transition-colors">
              {submitting ? 'Adding…' : 'Start Monitoring'}
            </button>
          </div>
        </form>
      )}

      <SearchBar value={search} onChange={setSearch} placeholder="Search brands…" />

      {loading ? (
        <LoadingState label="Loading protected brands…" />
      ) : error ? (
        <ErrorState onRetry={fetchBrands} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Building2} title="No brands monitored yet" description="Add a brand above to start tracking impersonation attempts against it." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((b) => (
            <div key={b.id} className="bg-surface border border-line rounded-lg p-4 md:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-ui text-base font-semibold text-ink">{b.name}</h3>
                  <p className="font-mono text-xs text-muted mt-0.5">{b.domain}</p>
                  <p className="font-body text-xs text-muted mt-1">{b.industry} · monitored since {formatDate(b.created_at)}</p>
                </div>
                <span className={`font-ui text-[11px] uppercase tracking-wide px-2 py-1 rounded border shrink-0 ${
                  b.status === 'active' ? 'text-accent-bright bg-accent/10 border-accent/30' : 'text-muted bg-[#161c14] border-line'
                }`}>{b.status}</span>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <span className={`font-display font-bold text-2xl ${b.suspicious_count ? 'text-[#E2453B]' : 'text-accent-bright'}`}>{b.suspicious_count ?? 0}</span>
                <span className="font-ui text-xs text-muted">suspicious domain{(b.suspicious_count ?? 0) === 1 ? '' : 's'} detected</span>
              </div>

              {(b.matched_threats?.length || 0) > 0 && (
                <button
                  onClick={() => setExpanded(expanded === b.id ? null : b.id)}
                  className="flex items-center gap-1 mt-3 font-ui text-xs text-accent-bright hover:underline"
                >
                  {expanded === b.id ? 'Hide matches' : 'View matches'} <ChevronDown size={12} className={expanded === b.id ? 'rotate-180 transition-transform' : 'transition-transform'} />
                </button>
              )}

              {expanded === b.id && (
                <div className="mt-3 space-y-2">
                  {b.matched_threats?.map((t) => (
                    <div key={t.id} className="flex items-center justify-between gap-2 border border-line rounded-md px-3 py-2 bg-[#0d120d]">
                      <span className="font-mono text-xs text-ink truncate">{t.domain}</span>
                      <RiskBadge severity={t.severity} size="sm" />
                    </div>
                  ))}
                </div>
              )}

              <InlineSimilarityCheck domain={b.domain} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function InlineSimilarityCheck({ domain }: { domain: string }) {
  const [value, setValue] = useState('');
  const [result, setResult] = useState<{ score: number; verdict: string } | null>(null);

  function check(e: React.FormEvent) {
    e.preventDefault();
    const candidate = value.trim().toLowerCase();
    if (!candidate) return;
    const dist = levenshtein(candidate, domain.toLowerCase());
    const maxLen = Math.max(candidate.length, domain.length);
    const similarity = 1 - dist / maxLen;
    const score = Math.round(similarity * 100);
    const verdict = candidate === domain.toLowerCase()
      ? 'This is the official domain.'
      : score >= 80 ? 'High typosquatting risk — investigate immediately.'
      : score >= 55 ? 'Moderate similarity — review recommended.'
      : 'Low similarity to protected domain.';
    setResult({ score, verdict });
  }

  return (
    <form onSubmit={check} className="mt-4 pt-4 border-t border-line">
      <label className="font-ui text-xs text-muted block mb-1.5">Quick similarity check</label>
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => { setValue(e.target.value); setResult(null); }}
          placeholder="suspicious-domain.com"
          className="flex-1 bg-[#0d120d] border border-line rounded-md px-3 py-1.5 text-xs font-mono text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/50"
        />
        <button type="submit" className="px-3 py-1.5 rounded-md border border-line text-xs font-ui text-ink hover:border-accent/40 hover:text-accent-bright transition-colors">Check</button>
      </div>
      {result && (
        <p className={`font-body text-xs mt-2 ${result.score >= 80 ? 'text-[#E2453B]' : result.score >= 55 ? 'text-[#E2B93B]' : 'text-muted'}`}>
          {result.score}% similar — {result.verdict}
        </p>
      )}
    </form>
  );
}
