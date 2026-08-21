import type { Severity } from '../../types';
import { severityConfig, SEVERITY_ORDER } from '../../lib/severity';

interface Props {
  breakdown: Record<Severity, number>;
}

export default function SeverityChart({ breakdown }: Props) {
  const total = SEVERITY_ORDER.reduce((sum, s) => sum + (breakdown[s] || 0), 0);
  const max = Math.max(1, ...SEVERITY_ORDER.map((s) => breakdown[s] || 0));

  return (
    <div className="space-y-3">
      {SEVERITY_ORDER.slice().reverse().map((s) => {
        const cfg = severityConfig[s];
        const count = breakdown[s] || 0;
        const pct = total ? Math.round((count / total) * 100) : 0;
        const widthPct = Math.max(2, (count / max) * 100);
        return (
          <div key={s} className="flex items-center gap-3">
            <span className={`w-20 shrink-0 font-ui text-xs font-medium ${cfg.text}`}>{cfg.label}</span>
            <div className="flex-1 h-2.5 rounded-full bg-[#161c14] overflow-hidden border border-line">
              <div
                className={`h-full rounded-full ${cfg.text.replace('text-', 'bg-')}`}
                style={{ width: `${widthPct}%` }}
              />
            </div>
            <span className="w-16 shrink-0 text-right font-mono text-xs text-muted">{count} ({pct}%)</span>
          </div>
        );
      })}
    </div>
  );
}
