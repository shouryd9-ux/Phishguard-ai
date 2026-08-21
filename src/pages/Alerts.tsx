import { useEffect, useState, useCallback, useMemo } from 'react';
import { BellRing } from 'lucide-react';
import type { Alert } from '../types';
import LoadingState from '../components/ui/LoadingState';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import FilterBar from '../components/ui/FilterBar';
import AlertCard from '../components/ui/AlertCard';

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [severity, setSeverity] = useState('all');
  const [status, setStatus] = useState('all');

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/alerts');
      if (!res.ok) throw new Error('failed');
      setAlerts(await res.json());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAlerts(); }, [fetchAlerts]);

  async function updateStatus(id: number, newStatus: string) {
    await fetch('/api/alerts', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status: newStatus }) });
    fetchAlerts();
  }

  const filtered = useMemo(() => alerts.filter((a) => {
    if (severity !== 'all' && a.severity !== severity) return false;
    if (status !== 'all' && a.status !== status) return false;
    return true;
  }), [alerts, severity, status]);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-accent uppercase tracking-[0.18em] text-accent-bright text-[11px] font-semibold mb-1">Notification Center</p>
        <h2 className="font-ui text-xl md:text-2xl font-semibold text-ink">Alerts</h2>
        <p className="font-body text-sm text-muted mt-1 max-w-2xl">Actionable notifications generated from newly detected high-risk domains and system events.</p>
      </div>

      <FilterBar filters={[
        { key: 'severity', label: 'Severity', value: severity, onChange: setSeverity, options: [
          { value: 'all', label: 'All severities' }, { value: 'CRITICAL', label: 'Critical' }, { value: 'HIGH', label: 'High' }, { value: 'MEDIUM', label: 'Medium' }, { value: 'LOW', label: 'Low' }, { value: 'SAFE', label: 'Safe' },
        ]},
        { key: 'status', label: 'Status', value: status, onChange: setStatus, options: [
          { value: 'all', label: 'All statuses' }, { value: 'new', label: 'New' }, { value: 'acknowledged', label: 'Acknowledged' }, { value: 'resolved', label: 'Resolved' }, { value: 'dismissed', label: 'Dismissed' },
        ]},
      ]} />

      {loading ? (
        <LoadingState label="Loading alerts…" />
      ) : error ? (
        <ErrorState onRetry={fetchAlerts} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={BellRing} title="No alerts match your filters" description="New alerts will appear automatically as high-risk domains are detected." />
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => (
            <AlertCard key={a.id} alert={a} onUpdateStatus={updateStatus} />
          ))}
        </div>
      )}
    </div>
  );
}
