"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, Loader2, ArrowRight, AlertTriangle } from "lucide-react";
import { PublicShell } from "@/components/shared/PublicShell";
import { apiClient } from "@/lib/api-client";
import { formatCurrency } from "@/lib/utils";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const tranId = searchParams.get("tran_id") || "";
  const lookupKey = sessionId || tranId;
  const [state, setState] = useState({ loading: true, payment: null, error: "" });

  useEffect(() => {
    if (!lookupKey) {
      setState({ loading: false, payment: null, error: "Missing Stripe session reference." });
      return;
    }

    // NEVER trust URL success params — always check verified MongoDB payment status
    let active = true;
    apiClient
      .get(`/payments/status/${encodeURIComponent(lookupKey)}`, { auth: true })
      .then((res) => {
        if (!active) return;
        setState({ loading: false, payment: res?.data?.payment || null, error: "" });
      })
      .catch((err) => {
        if (!active) return;
        setState({ loading: false, payment: null, error: err.message || "Could not verify payment status." });
      });

    return () => {
      active = false;
    };
  }, [lookupKey]);

  const status = String(state.payment?.paymentStatus || "").toLowerCase();

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <div className="cs-card-elevated p-8 text-center space-y-5">
        {state.loading ? (
          <>
            <Loader2 className="w-10 h-10 animate-spin text-cs-primary mx-auto" />
            <p className="text-sm text-cs-muted">Checking verified Stripe webhook status...</p>
          </>
        ) : state.error ? (
          <>
            <AlertTriangle className="w-12 h-12 text-cs-warning mx-auto" />
            <h1 className="text-2xl font-extrabold text-cs-heading">Verification Unavailable</h1>
            <p className="text-sm text-cs-body">{state.error}</p>
            <Link href="/dashboard/patient" className="cs-btn-primary px-6 py-2.5 text-sm">
              Check Dashboard
            </Link>
          </>
        ) : status === "paid" ? (
          <>
            <CheckCircle2 className="w-14 h-14 text-cs-success mx-auto" />
            <h1 className="text-2xl font-extrabold text-cs-heading">Payment Confirmed!</h1>
            <p className="text-sm text-cs-body">
              Your consultation with <strong>{state.payment.doctorName}</strong> is confirmed.
            </p>
            <div className="rounded-xl bg-cs-bg border border-cs-border p-4 text-xs space-y-1.5 text-left">
              <div className="flex justify-between">
                <span className="text-cs-muted">Transaction ID</span>
                <span className="font-mono font-bold text-cs-heading">{state.payment.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cs-muted">Amount Paid</span>
                <span className="font-bold text-cs-success">{formatCurrency(state.payment.amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cs-muted">Provider</span>
                <span className="font-bold capitalize text-cs-heading">{state.payment.provider || "Stripe"}</span>
              </div>
            </div>
            <Link href="/dashboard/patient" className="cs-btn-primary px-6 py-3 text-sm">
              Go to My Appointments <ArrowRight className="w-4 h-4" />
            </Link>
          </>
        ) : (
          <>
            <Clock className="w-14 h-14 text-cs-warning mx-auto" />
            <h1 className="text-2xl font-extrabold text-cs-heading">Awaiting Confirmation</h1>
            <p className="text-sm text-cs-body">
              Stripe is finalizing your payment notification. Current status:{" "}
              <strong className="capitalize">{status || "pending"}</strong>. Refresh in a few seconds or check your dashboard.
            </p>
            <Link href="/dashboard/patient" className="cs-btn-primary px-6 py-2.5 text-sm">
              Open Patient Dashboard
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="p-16 text-center text-sm text-cs-muted">Verifying...</div>}>
        <PaymentSuccessContent />
      </Suspense>
    </PublicShell>
  );
}
