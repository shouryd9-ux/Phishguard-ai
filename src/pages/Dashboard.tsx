import { useEffect, useState, useCallback } from 'react';
import { Globe2, AlertOctagon, FileSearch2, BellRing, ShieldCheck } from 'lucide-react';
import type { DashboardStats } from '../types';
import StatCard from '../components/ui/StatCard';
import LoadingState from '../components/ui/LoadingState';
import ErrorState from '../components/ui/ErrorState';
import SeverityChart from '../components/ui/SeverityChart';
import ThreatTable from '../components/ui/ThreatTable';
import AlertCard from '../components/ui/AlertCard';
import EmptyState from '../components/ui/EmptyState';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/stats');
      if (!res.ok) throw new Error('failed');
      const data = await res.json();
      setStats(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  async function updateAlert(id: number, status: string) {
    await fetch('/api/alerts', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) });
    fetchStats();
  }

  if (loading) return <LoadingState label="Loading security overview…" />;
  if (error || !stats) return <ErrorState onRetry={fetchStats} />;

  return (
    <div className="space-y-6">
      <div>
        <p className="font-accent uppercase tracking-[0.18em] text-accent-bright text-[11px] font-semibold mb-1">Live Threat Posture</p>
        <h2 className="font-ui text-xl md:text-2xl font-semibold text-ink">Security Operations Overview</h2>
        <p className="font-body text-sm text-muted mt-1">Real-time visibility into monitored domains, active investigations, and outstanding alerts.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Threats Monitored" value={stats.total_threats} icon={Globe2} />
        <StatCard label="Critical Threats" value={stats.critical_threats} icon={AlertOctagon} tone="critical" />
        <StatCard label="Active Investigations" value={stats.active_investigations} icon={FileSearch2} tone="accent" />
        <StatCard label="Alerts Today" value={stats.alerts_today} icon={BellRing} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-surface border border-line rounded-lg p-4 md:p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-ui text-sm font-semibold text-ink">Risk Severity Breakdown</h3>
              <span className="flex items-center gap-1.5 font-mono text-xs text-muted"><ShieldCheck size={12} /> {stats.mitigated_count} mitigated</span>
            </div>
            <SeverityChart breakdown={stats.severity_breakdown} />
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-ui text-sm font-semibold text-ink">Recent Threats</h3>
              <button onClick={() => navigate('/threats')} className="font-ui text-xs text-accent-bright hover:underline">View all</button>
            </div>
            {stats.recent_threats.length === 0 ? (
              <EmptyState title="No threats detected yet" description="Newly discovered domains will appear here as PhishGuard AI ingests telemetry." />
            ) : (
              <ThreatTable threats={stats.recent_threats} compact />
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-ui text-sm font-semibold text-ink">Recent Alerts</h3>
            <button onClick={() => navigate('/alerts')} className="font-ui text-xs text-accent-bright hover:underline">View all</button>
          </div>
          {stats.recent_alerts.length === 0 ? (
            <EmptyState title="No alerts" description="You're all caught up. New alerts will surface here." icon={BellRing} />
          ) : (
            <div className="space-y-3">
              {stats.recent_alerts.map((a) => (
                <AlertCard key={a.id} alert={a} onUpdateStatus={updateAlert} compact />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
