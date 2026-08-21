import { Search } from 'lucide-react';

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({ value, onChange, placeholder = 'Search…' }: Props) {
  return (
    <div className="relative w-full sm:w-72">
      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full bg-surface border border-line rounded-md pl-8 pr-3 py-2 text-sm font-mono text-ink placeholder:text-muted placeholder:font-ui focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/40"
      />
    </div>
  );
}
