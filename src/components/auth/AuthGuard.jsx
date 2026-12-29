"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export function AuthGuard({ allowedRoles, children }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      const nextPath =
        typeof window !== "undefined" ? window.location.pathname : "";
      router.replace(`/login${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ""}`);
      return;
    }
    if (allowedRoles?.length) {
      const role = String(session.user.role || "user").toLowerCase();
      if (!allowedRoles.map((r) => r.toLowerCase()).includes(role)) {
        router.replace("/unauthorized");
      }
    }
  }, [session, isPending, allowedRoles, router]);

  if (isPending) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-cs-mint-tint border-t-cs-primary animate-spin" />
          <p className="text-sm text-cs-muted">Verifying session...</p>
        </div>
      </div>
    );
  }

  if (!session?.user) return null;

  if (allowedRoles?.length) {
    const role = String(session.user.role || "user").toLowerCase();
    if (!allowedRoles.map((r) => r.toLowerCase()).includes(role)) {
      return null;
    }
  }

  return children;
}
