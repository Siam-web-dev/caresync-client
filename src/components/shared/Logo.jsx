"use client";

import Link from "next/link";
import { HeartPulse } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ variant = "dark", className = "" }) {
  const isLight = variant === "light";

  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2.5 shrink-0", className)}
    >
      <span
        className={cn(
          "w-9 h-9 rounded-xl flex items-center justify-center shadow-sm",
          isLight
            ? "bg-white text-[#0b4f4a]"
            : "bg-[#0b4f4a] text-white"
        )}
      >
        <HeartPulse className="w-5 h-5 stroke-[2.4]" />
      </span>
      <span
        className={cn(
          "text-xl font-extrabold tracking-tight",
          isLight ? "text-white" : "text-cs-heading"
        )}
      >
        CareSync
      </span>
    </Link>
  );
}
