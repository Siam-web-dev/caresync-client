import Link from "next/link";
import { XCircle, ArrowLeft } from "lucide-react";
import { PublicShell } from "@/components/shared/PublicShell";

export default function PaymentFailPage() {
  return (
    <PublicShell>
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="cs-card-elevated p-8 text-center space-y-5">
          <XCircle className="w-14 h-14 text-cs-danger mx-auto" />
          <h1 className="text-2xl font-extrabold text-cs-heading">Payment Failed</h1>
          <p className="text-sm text-cs-body">
            Your payment could not be verified or completed. No appointment was confirmed, and any reserved slot has been released.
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
    </PublicShell>
  );
}
