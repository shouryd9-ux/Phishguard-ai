import { useEffect, useState, useCallback } from 'react';
import { FileBarChart2, Plus, X, ChevronDown } from 'lucide-react';
import type { Report } from '../types';
import LoadingState from '../components/ui/LoadingState';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import { formatDate, formatDateTime } from '../lib/format';

const TYPES = [
  { value: 'weekly', label: 'Weekly Summary' },
  { value: 'monthly', label: 'Monthly Summary' },
  { value: 'incident', label: 'Incident Report' },
  { value: 'custom', label: 'Custom Report' },
];

export default function Reports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState('weekly');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/reports');
      if (!res.ok) throw new Error('failed');
      setReports(await res.json());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setFormError('Give your report a title.'); return; }
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), type }),
      });
      if (res.ok) {
        setTitle('');
        setShowForm(false);
        fetchReports();
      } else {
        setFormError('Failed to generate report.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <p className="font-accent uppercase tracking-[0.18em] text-accent-bright text-[11px] font-semibold mb-1">Executive Summaries</p>
          <h2 className="font-ui text-xl md:text-2xl font-semibold text-ink">Reports</h2>
          <p className="font-body text-sm text-muted mt-1 max-w-2xl">Generate point-in-time summaries of threat activity for stakeholders and compliance.</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-accent text-[#080B08] font-ui font-semibold text-sm hover:bg-accent-bright transition-colors shrink-0">
          {showForm ? <X size={14} /> : <Plus size={14} />} {showForm ? 'Cancel' : 'Generate Report'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={generate} className="bg-surface border border-line rounded-lg p-4 md:p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div className="sm:col-span-2">
            <label className="font-ui text-xs text-muted block mb-1">Report title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Q3 Threat Landscape Summary" className="w-full bg-[#0d120d] border border-line rounded-md px-3 py-2 text-sm font-ui text-ink focus:outline-none focus:ring-2 focus:ring-accent/50" />
          </div>
          <div>
            <label className="font-ui text-xs text-muted block mb-1">Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className="w-full bg-[#0d120d] border border-line rounded-md px-3 py-2 text-sm font-ui text-ink focus:outline-none focus:ring-2 focus:ring-accent/50">
              {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          {formError && <p className="sm:col-span-3 font-body text-xs text-[#E2453B]" role="alert">{formError}</p>}
          <div className="sm:col-span-3">
            <button disabled={submitting} type="submit" className="px-4 py-2 rounded-md bg-accent text-[#080B08] font-ui font-semibold text-sm hover:bg-accent-bright disabled:opacity-60 transition-colors">
              {submitting ? 'Generating…' : 'Generate'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingState label="Loading reports…" />
      ) : error ? (
        <ErrorState onRetry={fetchReports} />
      ) : reports.length === 0 ? (
        <EmptyState icon={FileBarChart2} title="No reports generated yet" description="Generate your first report above to summarize recent threat activity." />
      ) : (
        <div className="border border-line rounded-lg bg-surface divide-y divide-[#28301A]">
          {reports.map((r) => (
            <div key={r.id}>
              <button onClick={() => setExpanded(expanded === r.id ? null : r.id)} className="w-full flex items-center gap-3 p-4 text-left hover:bg-[#161c14]/60 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-ui text-sm font-medium text-ink">{r.title}</span>
                    <span className="font-ui text-[11px] uppercase tracking-wide px-1.5 py-0.5 rounded border border-line text-muted bg-[#161c14] capitalize">{r.type}</span>
                  </div>
                  <p className="font-body text-xs text-muted mt-1">{formatDate(r.period_start)} – {formatDate(r.period_end)} · {r.total_threats} threats · {r.critical_count} critical</p>
                </div>
                <ChevronDown size={16} className={`text-muted shrink-0 transition-transform ${expanded === r.id ? 'rotate-180' : ''}`} />
              </button>
              {expanded === r.id && (
                <div className="px-4 pb-4 -mt-1">
                  <p className="font-body text-sm text-muted leading-relaxed border-t border-line pt-3">{r.summary}</p>
                  <p className="font-mono text-[11px] text-muted mt-2">Generated {formatDateTime(r.created_at)}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
