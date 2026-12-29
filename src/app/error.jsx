"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({ error, reset }) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-cs-bg px-6">
      <div className="w-full max-w-md cs-card-elevated p-8 text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-cs-danger-soft text-cs-danger flex items-center justify-center">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-cs-heading">
            Something went wrong
          </h1>
          <p className="text-sm text-cs-body">
            {error?.message || "An unexpected error occurred. Please try again."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => reset()}
          className="cs-btn-primary px-6 py-2.5 text-sm mx-auto"
        >
          <RotateCcw className="w-4 h-4" />
          Try Again
        </button>
      </div>
    </main>
  );
}
