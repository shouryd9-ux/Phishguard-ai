import { AlertOctagon, RotateCw } from 'lucide-react';

interface Props {
  message?: string;
  onRetry?: () => void;
}

export default function ErrorState({ message = 'Something went wrong while loading this data.', onRetry }: Props) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 border border-[#E2453B]/25 rounded-lg bg-[#E2453B]/5" role="alert">
      <AlertOctagon size={22} className="text-[#E2453B] mb-3" />
      <p className="font-ui text-sm text-ink">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-line bg-surface text-sm font-ui text-ink hover:border-accent/40 hover:text-accent-bright transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        >
          <RotateCw size={13} /> Retry
        </button>
      )}
    </div>
  );
}
