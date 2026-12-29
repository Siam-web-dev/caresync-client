"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/shared/Logo";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen cs-hero-wave flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md cs-card-elevated p-8 md:p-10 space-y-6 text-center">
        <div className="flex justify-center">
          <Logo />
        </div>

        {submitted ? (
          <div className="space-y-4">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-cs-success-soft text-cs-success flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-extrabold text-cs-heading">
              Reset Request Noted
            </h1>
            <p className="text-sm text-cs-body">
              If an account exists for <strong className="text-cs-heading">{email}</strong>,
              please contact CareSync support or configure an SMTP provider on Better Auth to send automated reset links.
            </p>
            <Link href="/login" className="cs-btn-primary px-6 py-2.5 text-sm">
              <ArrowLeft className="w-4 h-4" />
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div className="text-center">
              <h1 className="text-2xl font-extrabold text-cs-heading">
                Reset Password
              </h1>
              <p className="text-sm text-cs-muted mt-1">
                Enter your registered email address to request account recovery.
              </p>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-cs-heading">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-cs-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-cs-border bg-cs-surface pl-10 pr-3 py-2.5 text-sm text-cs-heading placeholder:text-cs-muted focus:outline-none focus:ring-2 focus:ring-cs-accent/40 focus:border-cs-primary"
                />
              </div>
            </div>
            <button type="submit" className="cs-btn-primary w-full py-3 text-sm">
              Request Recovery
            </button>
            <p className="text-center text-xs text-cs-muted">
              <Link href="/login" className="font-semibold text-cs-primary hover:underline">
                ← Return to Login
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
