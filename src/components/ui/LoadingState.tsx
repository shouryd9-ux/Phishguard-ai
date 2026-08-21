export default function LoadingState({ label = 'Loading data…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3" role="status" aria-live="polite">
      <div className="w-6 h-6 rounded-full border-2 border-line border-t-accent-bright animate-spin" />
      <span className="font-body text-sm text-muted">{label}</span>
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="h-10 rounded-md bg-[#161c14] animate-pulse" />
  );
}
