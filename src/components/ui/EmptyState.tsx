import type { LucideIcon } from 'lucide-react';
import { Inbox } from 'lucide-react';

interface Props {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export default function EmptyState({ icon: Icon = Inbox, title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 border border-dashed border-line rounded-lg bg-surface/40">
      <div className="w-11 h-11 rounded-full bg-[#161c14] border border-line flex items-center justify-center mb-4">
        <Icon size={19} className="text-muted" />
      </div>
      <h3 className="font-ui text-sm font-semibold text-ink">{title}</h3>
      {description && <p className="font-body text-sm text-muted mt-1.5 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
