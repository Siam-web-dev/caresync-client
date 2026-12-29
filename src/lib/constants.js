export const APP_NAME = "CareSync";
export const APP_TAGLINE = "Smart Healthcare. Happier You.";

function normalizeApiBaseUrl(rawUrl) {
  const cleaned = String(rawUrl || "http://localhost:8000/api/v1")
    .trim()
    .replace(/\/+$/, "");
  if (cleaned.endsWith("/api/v1")) return cleaned;
  if (cleaned.endsWith("/api")) return `${cleaned}/v1`;
  return `${cleaned}/api/v1`;
}

export const API_BASE_URL = normalizeApiBaseUrl(process.env.NEXT_PUBLIC_API_URL);

function parseUrlList(raw) {
  return String(raw || "")
    .split(",")
    .map((u) => u.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

const APP_URLS = parseUrlList(process.env.NEXT_PUBLIC_APP_URL);
export const APP_URL = APP_URLS[0] || "http://localhost:3000";
export const TRUSTED_APP_URLS = APP_URLS.length ? APP_URLS : [APP_URL];

export const STRIPE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";

export const USER_ROLES = Object.freeze({
  ADMIN: "admin",
  OPERATOR: "operator",
  USER: "user",
});

export const APPOINTMENT_STATUSES = Object.freeze([
  "Pending",
  "Confirmed",
  "In-Progress",
  "Completed",
  "Cancelled",
]);

export const PAYMENT_STATUSES = Object.freeze([
  "pending",
  "paid",
  "failed",
  "cancelled",
  "refunded",
]);

export const CONSULTATION_MODES = Object.freeze(["Online", "In-Person"]);

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Find Specialists", href: "/doctors" },
  { label: "Departments", href: "/departments" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "AI Assistant", href: "/ai-assistant" },
];

export const CORE_DEPARTMENTS = [
  { name: "Cardiology", slug: "cardiology", subtitle: "Heart Care" },
  { name: "Neurology", slug: "neurology", subtitle: "Brain & Nerves" },
  { name: "Pediatrics", slug: "pediatrics", subtitle: "Child Care" },
  { name: "Dermatology", slug: "dermatology", subtitle: "Skin Care" },
  { name: "Orthopedics", slug: "orthopedics", subtitle: "Bone & Joint" },
  { name: "General Medicine", slug: "general-medicine", subtitle: "Primary Care" },
];

export const ROLE_DASHBOARD_MAP = Object.freeze({
  admin: "/dashboard/admin",
  operator: "/dashboard/operator",
  user: "/dashboard/patient",
});
