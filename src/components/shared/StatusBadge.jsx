import { cn, getStatusBadgeClass } from "@/lib/utils";

export function StatusBadge({ status, className = "" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold capitalize whitespace-nowrap",
        getStatusBadgeClass(status),
        className
      )}
    >
      {status || "Unknown"}
    </span>
  );
}
