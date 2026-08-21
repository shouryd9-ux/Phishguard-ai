import type { Severity } from '../../types';
import { severityConfig } from '../../lib/severity';

interface Props {
  score: number;
  severity: Severity;
  explanation?: string;
  size?: 'lg' | 'md';
}

export default function RiskScore({ score, severity, explanation, size = 'lg' }: Props) {
  const cfg = severityConfig[severity];
  return (
    <div>
      <div className="flex items-baseline gap-2">
        <span
          className={`font-display font-black tracking-tight text-ink ${size === 'lg' ? 'text-[clamp(2.75rem,6vw,4.5rem)]' : 'text-[clamp(1.75rem,3vw,2.5rem)]'}`}
        >
          {score}
        </span>
        <span className="font-ui text-muted text-lg">/ 100</span>
        <span className={`font-ui font-semibold uppercase tracking-wide ${cfg.text} ${size === 'lg' ? 'text-lg' : 'text-sm'}`}>
          {cfg.label}
        </span>
      </div>
      {explanation && (
        <p className="font-body text-sm text-muted mt-2 max-w-xl leading-relaxed">{explanation}</p>
      )}
    </div>
  );
}
