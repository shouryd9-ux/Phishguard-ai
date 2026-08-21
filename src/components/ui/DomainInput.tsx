import { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';

interface Props {
  onSubmit: (domain: string) => Promise<void> | void;
  placeholder?: string;
  buttonLabel?: string;
}

const DOMAIN_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;

export default function DomainInput({ onSubmit, placeholder = 'e.g. secure-login-verify.com', buttonLabel = 'Verify Domain' }: Props) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const domain = value.trim().toLowerCase();
    if (!domain) { setError('Enter a domain to analyze.'); return; }
    if (!DOMAIN_RE.test(domain)) { setError('Enter a valid domain, e.g. example.com'); return; }
    setError(null);
    setLoading(true);
    try {
      await onSubmit(domain);
      setValue('');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 w-full">
      <div className="relative flex-1">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          type="text"
          value={value}
          onChange={(e) => { setValue(e.target.value); if (error) setError(null); }}
          placeholder={placeholder}
          aria-label="Domain to analyze"
          aria-invalid={!!error}
          className={`w-full bg-[#0d120d] border rounded-md pl-8 pr-3 py-2.5 text-sm font-mono text-ink placeholder:text-muted placeholder:font-ui focus:outline-none focus:ring-2 focus:ring-accent/50 ${
            error ? 'border-[#E2453B]/50' : 'border-line focus:border-accent/40'
          }`}
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-accent text-[#080B08] font-ui font-semibold text-sm hover:bg-accent-bright transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright"
      >
        {loading ? <Loader2 size={14} className="animate-spin" /> : null}
        {buttonLabel}
      </button>
      {error && <p className="font-body text-xs text-[#E2453B] sm:absolute sm:-bottom-5" role="alert">{error}</p>}
    </form>
  );
}
