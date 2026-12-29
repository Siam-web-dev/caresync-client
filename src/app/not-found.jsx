import Link from "next/link";
import { Stethoscope, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-cs-bg px-6">
      <div className="w-full max-w-md cs-card-elevated p-8 text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-cs-mint-tint text-cs-primary flex items-center justify-center">
          <Stethoscope className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-bold text-cs-primary">404 Error</p>
          <h1 className="text-2xl font-bold text-cs-heading">Page not found</h1>
          <p className="text-sm text-cs-body">
            The page you are looking for does not exist or has been moved.
          </p>
        </div>
        <Link href="/" className="cs-btn-primary px-6 py-2.5 text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </main>
  );
}
