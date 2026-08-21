import type { Alert } from '../../types';
import { severityConfig } from '../../lib/severity';
import { timeAgo } from '../../lib/format';
import { Check, X, Archive } from 'lucide-react';

interface Props {
  alert: Alert;
  onUpdateStatus?: (id: number, status: string) => void;
  compact?: boolean;
}

export default function AlertCard({ alert, onUpdateStatus, compact }: Props) {
  const cfg = severityConfig[alert.severity];
  const Icon = cfg.icon;

  return (
    <div className={`flex gap-3 border border-line rounded-lg bg-surface ${compact ? 'p-3' : 'p-4'}`}>
      <span className={`shrink-0 w-9 h-9 rounded-md flex items-center justify-center border ${cfg.bg} ${cfg.border}`}>
        <Icon size={16} className={cfg.text} />
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="font-ui text-sm font-medium text-ink leading-snug">{alert.title}</p>
          <span className="shrink-0 font-mono text-[11px] text-muted">{timeAgo(alert.created_at)}</span>
        </div>
        {!compact && alert.description && (
          <p className="font-body text-sm text-muted mt-1 leading-relaxed">{alert.description}</p>
        )}
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          {alert.domain && (
            <span className="font-mono text-[11px] text-muted bg-[#161c14] border border-line rounded px-1.5 py-0.5">{alert.domain}</span>
          )}
          <span className={`font-ui text-[11px] uppercase tracking-wide px-1.5 py-0.5 rounded border ${
            alert.status === 'new' ? 'text-accent-bright bg-accent/10 border-accent/30' : 'text-muted bg-[#161c14] border-line'
          }`}>
            {alert.status}
          </span>
        </div>
        {onUpdateStatus && alert.status !== 'resolved' && alert.status !== 'dismissed' && (
          <div className="flex items-center gap-2 mt-3">
            {alert.status === 'new' && (
              <button
                onClick={() => onUpdateStatus(alert.id, 'acknowledged')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-line text-xs font-ui text-ink hover:border-accent/40 hover:text-accent-bright transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              >
                <Check size={12} /> Acknowledge
              </button>
            )}
            <button
              onClick={() => onUpdateStatus(alert.id, 'resolved')}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-accent/30 bg-accent/10 text-xs font-ui text-accent-bright hover:bg-accent/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            >
              <Archive size={12} /> Resolve
            </button>
            <button
              onClick={() => onUpdateStatus(alert.id, 'dismissed')}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-line text-xs font-ui text-muted hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            >
              <X size={12} /> Dismiss
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
