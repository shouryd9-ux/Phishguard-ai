import type { Severity } from '../../types';
import { severityConfig } from '../../lib/severity';

interface Props {
  severity: Severity;
  size?: 'sm' | 'md';
}

export default function RiskBadge({ severity, size = 'md' }: Props) {
  const cfg = severityConfig[severity];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-ui font-medium ${cfg.text} ${cfg.bg} ${cfg.border} ${
        size === 'sm' ? 'px-1.5 py-0.5 text-[11px]' : 'px-2 py-1 text-xs'
      }`}
    >
      <Icon size={size === 'sm' ? 11 : 13} strokeWidth={2.25} />
      {cfg.label}
    </span>
  );
}
