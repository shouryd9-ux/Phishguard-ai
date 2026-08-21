import { useEffect, useState, useCallback } from 'react';
import { Save, Loader2 } from 'lucide-react';
import type { AppSettings } from '../types';
import LoadingState from '../components/ui/LoadingState';
import ErrorState from '../components/ui/ErrorState';

function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-line last:border-0">
      <div>
        <p className="font-ui text-sm text-ink">{label}</p>
        <p className="font-body text-xs text-muted mt-0.5">{description}</p>
      </div>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 w-11 h-6 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 ${
          checked ? 'bg-accent/30 border-accent/50' : 'bg-[#161c14] border-line'
        }`}
      >
        <span className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full transition-transform ${checked ? 'translate-x-5 bg-accent-bright' : 'translate-x-0 bg-muted'}`} style={{ width: '18px', height: '18px' }} />
      </button>
    </div>
  );
}

export default function Settings() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/settings');
      if (!res.ok) throw new Error('failed');
      setSettings(await res.json());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  function update<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    if (!settings) return;
    setSettings({ ...settings, [key]: value });
    setSaved(false);
  }

  async function save() {
    if (!settings) return;
    setSaving(true);
    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email_alerts: settings.email_alerts,
          critical_only: settings.critical_only,
          weekly_report: settings.weekly_report,
          scan_frequency: settings.scan_frequency,
          slack_webhook: settings.slack_webhook,
        }),
      });
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState label="Loading settings…" />;
  if (error || !settings) return <ErrorState onRetry={fetchSettings} />;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="font-accent uppercase tracking-[0.18em] text-accent-bright text-[11px] font-semibold mb-1">Platform Configuration</p>
        <h2 className="font-ui text-xl md:text-2xl font-semibold text-ink">Settings</h2>
        <p className="font-body text-sm text-muted mt-1">Manage notification behavior, scan cadence, and integrations for your organization.</p>
      </div>

      <section className="bg-surface border border-line rounded-lg p-4 md:p-5">
        <h3 className="font-ui text-sm font-semibold text-ink mb-1">Notification Preferences</h3>
        <Toggle checked={settings.email_alerts} onChange={(v) => update('email_alerts', v)} label="Email alerts" description="Send email notifications when new threats are detected." />
        <Toggle checked={settings.critical_only} onChange={(v) => update('critical_only', v)} label="Critical severity only" description="Restrict notifications to CRITICAL classified domains only." />
        <Toggle checked={settings.weekly_report} onChange={(v) => update('weekly_report', v)} label="Weekly digest report" description="Automatically compile a weekly summary report every Monday." />
      </section>

      <section className="bg-surface border border-line rounded-lg p-4 md:p-5">
        <h3 className="font-ui text-sm font-semibold text-ink mb-3">Scan Configuration</h3>
        <label className="font-ui text-xs text-muted block mb-1.5">Scan frequency</label>
        <select
          value={settings.scan_frequency}
          onChange={(e) => update('scan_frequency', e.target.value)}
          className="w-full sm:w-64 bg-[#0d120d] border border-line rounded-md px-3 py-2 text-sm font-ui text-ink focus:outline-none focus:ring-2 focus:ring-accent/50"
        >
          <option value="realtime">Real-time</option>
          <option value="hourly">Hourly</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>
      </section>

      <section className="bg-surface border border-line rounded-lg p-4 md:p-5">
        <h3 className="font-ui text-sm font-semibold text-ink mb-3">Integrations</h3>
        <label className="font-ui text-xs text-muted block mb-1.5">Slack webhook URL</label>
        <input
          value={settings.slack_webhook}
          onChange={(e) => update('slack_webhook', e.target.value)}
          placeholder="https://hooks.slack.com/services/…"
          className="w-full bg-[#0d120d] border border-line rounded-md px-3 py-2 text-sm font-mono text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/50"
        />
        <p className="font-body text-xs text-muted mt-1.5">Critical alerts will be posted to this channel in real time.</p>
      </section>

      <div className="flex items-center gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-accent text-[#080B08] font-ui font-semibold text-sm hover:bg-accent-bright transition-colors disabled:opacity-60"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
        {saved && <span className="font-body text-xs text-accent-bright">Settings saved.</span>}
      </div>
    </div>
  );
}
