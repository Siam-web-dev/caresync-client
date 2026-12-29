import Link from "next/link";
import { CheckCircle2, Users, Stethoscope, Star, ArrowRight } from "lucide-react";

export const metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="inline-flex px-3.5 py-1 rounded-full bg-cs-mint-tint text-cs-primary text-xs font-bold">
            About CareSync
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-cs-heading leading-tight">
            Our Mission. Your Health.
          </h1>
          <p className="text-sm sm:text-base text-cs-body leading-relaxed">
            CareSync is a modern healthcare platform dedicated to making quality
            specialist care accessible, transparent, and convenient for everyone.
            We combine admin-verified medical credentials, atomic appointment
            scheduling, secure payment verification, and responsible AI triage
            guidance in one seamless platform.
          </p>
          <ul className="space-y-2.5 text-sm font-semibold text-cs-heading">
            {[
              "Trusted & Secure Healthcare Platform",
              "Admin-Verified Expert Doctors & Clinics",
              "Patient-Centric Digital Prescriptions & History",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-cs-primary shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <Link href="/doctors" className="cs-btn-primary px-6 py-3 text-sm">
            Find a Specialist <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="lg:col-span-6">
          <img
            src="/images/about-doctor.jpg"
            alt="Doctor consulting on digital tablet at CareSync"
            className="w-full h-[380px] object-cover rounded-[2rem] border border-cs-border shadow-lg"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {[
          { icon: Users, value: "10K+", label: "Patients Goal (Platform Metric)" },
          { icon: Stethoscope, value: "500+", label: "Specialist Capacity" },
          { icon: Star, value: "4.8", label: "Target Patient Satisfaction" },
        ].map((m) => (
          <div key={m.label} className="cs-card p-6 flex items-center gap-4">
            <span className="w-12 h-12 rounded-2xl bg-cs-mint-tint text-cs-primary flex items-center justify-center shrink-0">
              <m.icon className="w-6 h-6" />
            </span>
            <div>
              <p className="text-2xl font-extrabold text-cs-heading">{m.value}</p>
              <p className="text-xs text-cs-muted">{m.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
