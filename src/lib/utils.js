import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, isValid, parseISO } from "date-fns";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount, currency = "BDT") {
  const num = Number(amount) || 0;
  if (currency === "BDT") {
    return `৳${num.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDisplayDate(value, pattern = "MMM dd, yyyy") {
  if (!value) return "—";
  const parsed = typeof value === "string" ? parseISO(value) : new Date(value);
  return isValid(parsed) ? format(parsed, pattern) : String(value);
}

export function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "CS";
}

export function getStatusBadgeClass(status = "") {
  switch (status.toLowerCase()) {
    case "confirmed":
    case "completed":
    case "paid":
    case "verified":
    case "approved":
    case "active":
      return "bg-cs-success-soft text-cs-success";
    case "pending":
    case "in-progress":
    case "unpaid":
      return "bg-cs-warning-soft text-cs-warning";
    case "cancelled":
    case "failed":
    case "rejected":
    case "suspended":
      return "bg-cs-danger-soft text-cs-danger";
    default:
      return "bg-cs-mint-tint text-cs-primary";
  }
}
