import { Filter } from 'lucide-react';

interface FilterOption { value: string; label: string; }

interface Props {
  filters: {
    key: string;
    label: string;
    value: string;
    options: FilterOption[];
    onChange: (value: string) => void;
  }[];
}

export default function FilterBar({ filters }: Props) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="flex items-center gap-1.5 font-ui text-xs text-muted uppercase tracking-wide">
        <Filter size={13} /> Filters
      </span>
      {filters.map((f) => (
        <select
          key={f.key}
          value={f.value}
          onChange={(e) => f.onChange(e.target.value)}
          aria-label={f.label}
          className="bg-surface border border-line rounded-md px-2.5 py-1.5 text-sm font-ui text-ink focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/40"
        >
          {f.options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      ))}
    </div>
  );
}
