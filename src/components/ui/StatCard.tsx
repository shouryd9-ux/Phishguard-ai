import type { LucideIcon } from 'lucide-react';

interface Props {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: 'default' | 'critical' | 'accent';
  hint?: string;
}

export default function StatCard({ label, value, icon: Icon, tone = 'default', hint }: Props) {
  const toneClasses = {
    default: 'text-ink',
    critical: 'text-[#E2453B]',
    accent: 'text-accent-bright',
  }[tone];

  return (
    <div className="bg-surface border border-line rounded-lg p-4 md:p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-ui text-xs uppercase tracking-wide text-muted">{label}</span>
        <span className="flex items-center justify-center w-8 h-8 rounded-md bg-[#161c14] border border-line">
          <Icon size={15} className={toneClasses} strokeWidth={2} />
        </span>
      </div>
      <div className={`font-display font-bold text-[clamp(1.75rem,3vw,2.25rem)] leading-none ${toneClasses}`}>
        {value}
      </div>
      {hint && <span className="font-body text-xs text-muted">{hint}</span>}
    </div>
  );
}
