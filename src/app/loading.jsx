export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cs-bg px-6">
      <div className="flex flex-col items-center gap-4">
        <div className="w-11 h-11 rounded-full border-4 border-cs-mint-tint border-t-cs-primary animate-spin" />
        <p className="text-sm font-medium text-cs-muted">Loading CareSync...</p>
      </div>
    </div>
  );
}
