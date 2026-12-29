"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { PublicShell } from "@/components/shared/PublicShell";
import { apiClient } from "@/lib/api-client";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tran_id") || "";
  const appointmentId = searchParams.get("appointment_id") || "";
  const [released, setReleased] = useState(false);

  useEffect(() => {
    if (!tranId && !appointmentId) return;
    apiClient
      .post(
        "/payments/cancel-reservation",
        { transactionId: tranId || undefined, appointmentId: appointmentId || undefined },
        { auth: true }
      )
      .then(() => setReleased(true))
      .catch(() => {});
  }, [tranId, appointmentId]);

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <div className="cs-card-elevated p-8 text-center space-y-5">
        <AlertCircle className="w-14 h-14 text-cs-warning mx-auto" />
        <h1 className="text-2xl font-extrabold text-cs-heading">Payment Cancelled</h1>
        <p className="text-sm text-cs-body">
          You cancelled Stripe Checkout.{" "}
          {released
            ? "Your reserved slot has been released so others or you can rebook anytime."
            : "Any unpaid reservation expires automatically after 15 minutes."}
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/doctors" className="cs-btn-primary px-6 py-2.5 text-sm">
            <ArrowLeft className="w-4 h-4" /> Browse Doctors
          </Link>
          <Link href="/dashboard/patient" className="cs-btn-outline px-6 py-2.5 text-sm">
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="p-16 text-center text-sm text-cs-muted">Loading...</div>}>
        <PaymentCancelContent />
      </Suspense>
    </PublicShell>
  );
}
