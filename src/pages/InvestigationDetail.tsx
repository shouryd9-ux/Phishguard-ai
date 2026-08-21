import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Globe, Server, Lock, BrainCircuit, ListChecks, Clock,
  FileWarning, Fingerprint, CheckCircle2, Loader2, ShieldCheck,
} from 'lucide-react';
import type { Investigation } from '../types';
import LoadingState from '../components/ui/LoadingState';
import ErrorState from '../components/ui/ErrorState';
import RiskScore from '../components/ui/RiskScore';
import RiskBadge from '../components/ui/RiskBadge';
import { formatDate, formatDateTime } from '../lib/format';

function Section({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  return (
    <section className="bg-surface border border-line rounded-lg p-4 md:p-5">
      <div className="flex items-center gap-2 mb-4">
        <Icon size={15} className="text-accent-bright" />
        <h3 className="font-ui text-sm font-semibold text-ink">{title}</h3>
      </div>
      {children}
    </section>
  );
}

function KV({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 border-b border-line last:border-0">
      <span className="font-ui text-xs text-muted shrink-0">{label}</span>
      <span className="font-mono text-xs text-ink text-right break-all">{value}</span>
    </div>
  );
}

export default function InvestigationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [inv, setInv] = useState<Investigation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [updating, setUpdating] = useState(false);

  const fetchInv = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/investigations?id=${id}`);
      if (!res.ok) throw new Error('failed');
      const data = await res.json();
      if (!data) throw new Error('not found');
      setInv(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchInv(); }, [fetchInv]);

  async function updateStatus(status: string) {
    if (!inv) return;
    setUpdating(true);
    try {
      await fetch('/api/investigations', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: inv.id, status }),
      });
      await fetchInv();
    } finally {
      setUpdating(false);
    }
  }

  async function assignToMe() {
    if (!inv) return;
    setUpdating(true);
    try {
      await fetch('/api/investigations', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: inv.id, assigned_to: 'A. Marín', status: inv.status === 'open' ? 'in_progress' : inv.status }),
      });
      await fetchInv();
    } finally {
      setUpdating(false);
    }
  }

  if (loading) return <LoadingState label="Compiling investigation dossier…" />;
  if (error || !inv) return <ErrorState message="Investigation not found or failed to load." onRetry={fetchInv} />;

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/investigations')} className="inline-flex items-center gap-1.5 font-ui text-sm text-muted hover:text-ink transition-colors">
        <ArrowLeft size={14} /> Back to investigations
      </button>

      <div className="bg-surface border border-line rounded-lg p-5 md:p-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <p className="font-accent uppercase tracking-[0.18em] text-accent-bright text-[11px] font-semibold mb-2">Investigation #{inv.id}</p>
            <h2 className="font-mono text-lg md:text-xl text-ink break-all">{inv.domain}</h2>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className={`font-ui text-xs capitalize px-2 py-0.5 rounded border ${
                inv.status === 'open' ? 'text-accent-bright bg-accent/10 border-accent/30' :
                inv.status === 'in_progress' ? 'text-[#E2B93B] bg-[#E2B93B]/10 border-[#E2B93B]/25' :
                'text-muted bg-[#161c14] border-line'
              }`}>{inv.status.replace('_', ' ')}</span>
              <span className="font-body text-xs text-muted">Assigned to {inv.assigned_to}</span>
              <span className="font-body text-xs text-muted">· Opened {formatDateTime(inv.created_at)}</span>
            </div>
          </div>
          <div className="mt-2">
            <RiskScore score={inv.risk_score} severity={inv.severity} size="md" />
          </div>
        </div>

        <div className="flex items-center gap-2 mt-5 flex-wrap">
          {inv.assigned_to === 'Unassigned' && (
            <button disabled={updating} onClick={assignToMe} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-accent/30 bg-accent/10 text-xs font-ui text-accent-bright hover:bg-accent/20 transition-colors disabled:opacity-60">
              {updating ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />} Assign to me
            </button>
          )}
          {inv.status !== 'in_progress' && inv.status !== 'closed' && (
            <button disabled={updating} onClick={() => updateStatus('in_progress')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-line text-xs font-ui text-ink hover:border-accent/40 transition-colors disabled:opacity-60">
              Mark in progress
            </button>
          )}
          {inv.status !== 'closed' && (
            <button disabled={updating} onClick={() => updateStatus('closed')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-line text-xs font-ui text-muted hover:text-ink transition-colors disabled:opacity-60">
              <ShieldCheck size={12} /> Close investigation
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section icon={Globe} title="Domain Intelligence & WHOIS">
          <KV label="Registrar" value={inv.whois_data.registrar} />
          <KV label="Registrant Org" value={inv.whois_data.registrant_org} />
          <KV label="Registrant Country" value={inv.whois_data.registrant_country} />
          <KV label="Created" value={formatDate(inv.whois_data.created_date)} />
          <KV label="Updated" value={formatDate(inv.whois_data.updated_date)} />
          <KV label="Expires" value={formatDate(inv.whois_data.expiry_date)} />
          <KV label="Name Servers" value={inv.whois_data.name_servers} />
          <KV label="DNSSEC" value={inv.whois_data.dnssec} />
        </Section>

        <Section icon={Server} title="DNS Records">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left font-ui text-muted uppercase tracking-wide">
                  <th className="py-1.5 pr-3">Type</th>
                  <th className="py-1.5 pr-3">Value</th>
                  <th className="py-1.5">TTL</th>
                </tr>
              </thead>
              <tbody>
                {inv.dns_records.map((r, i) => (
                  <tr key={i} className="border-t border-line">
                    <td className="py-1.5 pr-3 font-mono text-accent-bright">{r.type}</td>
                    <td className="py-1.5 pr-3 font-mono text-ink break-all">{r.value}</td>
                    <td className="py-1.5 font-mono text-muted">{r.ttl}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section icon={Lock} title="SSL / TLS Certificate">
          <KV label="Valid" value={inv.ssl_data.valid ? 'Yes' : 'No'} />
          <KV label="Issuer" value={String(inv.ssl_data.issuer)} />
          <KV label="Subject" value={String(inv.ssl_data.subject)} />
          <KV label="Protocol" value={String(inv.ssl_data.protocol)} />
          <KV label="Key Algorithm" value={String(inv.ssl_data.key_algorithm)} />
          <KV label="Valid From" value={formatDate(String(inv.ssl_data.valid_from))} />
          <KV label="Valid To" value={formatDate(String(inv.ssl_data.valid_to))} />
        </Section>

        <Section icon={BrainCircuit} title="ML Risk Analysis">
          <p className="font-ui text-sm text-ink mb-1">{inv.ml_analysis.verdict}</p>
          <p className="font-body text-xs text-muted mb-4">Model {inv.ml_analysis.model_version} · {inv.ml_analysis.confidence}% confidence</p>
          <div className="space-y-2.5">
            {inv.ml_analysis.features.map((f, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-ui text-xs text-ink">{f.name}</span>
                  <span className="font-mono text-xs text-muted">{Math.round(f.weight * 100)}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#161c14] border border-line overflow-hidden">
                  <div className="h-full rounded-full bg-accent-bright" style={{ width: `${Math.round(f.weight * 100)}%` }} />
                </div>
                <p className="font-body text-xs text-muted mt-1">{f.description}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section icon={ListChecks} title="Risk Factors">
          <div className="space-y-3">
            {inv.risk_factors.map((rf, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="font-mono text-xs text-accent-bright w-9 shrink-0 pt-0.5">{rf.weight}</span>
                <div>
                  <p className="font-ui text-xs font-medium text-ink">{rf.factor}</p>
                  <p className="font-body text-xs text-muted mt-0.5">{rf.description}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section icon={FileWarning} title="Evidence">
          <div className="space-y-3">
            {inv.evidence.map((e, i) => (
              <div key={i} className="border border-line rounded-md p-3 bg-[#0d120d]">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-ui text-xs font-medium text-accent-bright">{e.type}</span>
                  <span className="font-mono text-[11px] text-muted">{formatDate(e.captured_at)}</span>
                </div>
                <p className="font-body text-xs text-muted">{e.description}</p>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <Section icon={Clock} title="Investigation Timeline">
        <ol className="relative border-l border-line ml-2 space-y-5">
          {inv.timeline.map((t, i) => (
            <li key={i} className="ml-4">
              <span className="absolute -left-[5px] mt-1.5 w-2.5 h-2.5 rounded-full bg-accent-bright border-2 border-surface" />
              <p className="font-ui text-sm text-ink">{t.event}</p>
              <p className="font-body text-xs text-muted mt-0.5">{t.actor} · {formatDateTime(t.timestamp)}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section icon={Fingerprint} title="Technical Details">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
          <KV label="Investigation ID" value={`INV-${String(inv.id).padStart(5, '0')}`} />
          <KV label="Linked Threat ID" value={inv.threat_id ? `THR-${String(inv.threat_id).padStart(5, '0')}` : '—'} />
          <KV label="Domain" value={inv.domain} />
          <KV label="Risk Score" value={`${inv.risk_score} / 100`} />
        </div>
      </Section>

      <p className="font-body text-xs text-muted text-center pt-2">
        Need to reference this domain elsewhere? <Link to={`/threats?search=${encodeURIComponent(inv.domain)}`} className="text-accent-bright hover:underline">Open in Threat Discovery</Link>
      </p>
    </div>
  );
}
