import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen cs-hero-wave flex items-center justify-center px-6">
      <div className="w-full max-w-md cs-card-elevated p-8 text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-cs-danger-soft text-cs-danger flex items-center justify-center">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-bold text-cs-danger">403 Forbidden</p>
          <h1 className="text-2xl font-extrabold text-cs-heading">
            Access Denied
          </h1>
          <p className="text-sm text-cs-body">
            You do not have the required role permission to view this page.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <Link href="/" className="cs-btn-primary px-6 py-2.5 text-sm">
            <ArrowLeft className="w-4 h-4" />
            Go Home
          </Link>
        </div>
      </div>
    </main>
  );
}
