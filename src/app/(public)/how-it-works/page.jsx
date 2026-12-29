import Link from "next/link";
import { Search, CalendarCheck, CreditCard, FileText, ArrowRight } from "lucide-react";

export const metadata = { title: "How It Works" };

const STEPS = [
  {
    num: "01",
    icon: Search,
    title: "Search Verified Specialists",
    desc: "Filter doctors by medical department, consultation fee, location, experience, and verified patient ratings.",
  },
  {
    num: "02",
    icon: CalendarCheck,
    title: "Select an Available Slot",
    desc: "Pick your preferred date, time, and consultation mode (Online or In-Person). Atomic locks prevent double-booking.",
  },
  {
    num: "03",
    icon: CreditCard,
    title: "Complete Verified Payment",
    desc: "Fees are calculated exclusively by the backend and verified through SSLCommerz Sandbox before confirmation.",
  },
  {
    num: "04",
    icon: FileText,
    title: "Consult & Download Records",
    desc: "Meet your specialist, track status live in your dashboard, and download digital prescriptions and payment receipts.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="inline-flex px-3.5 py-1 rounded-full bg-cs-mint-tint text-cs-primary text-xs font-bold">
          Simple & Transparent
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-cs-heading">
          How CareSync Works
        </h1>
        <p className="text-sm sm:text-base text-cs-body">
          From finding the right specialist to receiving your digital prescription in four effortless steps.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {STEPS.map((s) => (
          <div key={s.num} className="cs-card-elevated p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="w-12 h-12 rounded-2xl bg-cs-mint-tint text-cs-primary flex items-center justify-center">
                <s.icon className="w-6 h-6" />
              </span>
              <span className="text-2xl font-extrabold text-cs-amber">{s.num}</span>
            </div>
            <h2 className="text-lg font-bold text-cs-heading">{s.title}</h2>
            <p className="text-sm leading-relaxed text-cs-body">{s.desc}</p>
          </div>
        ))}
      </div>

      <div className="text-center">
        <Link href="/doctors" className="cs-btn-primary px-8 py-3.5 text-sm">
          Find a Doctor Now <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
