import Link from "next/link";
import { ShieldCheck, Cpu, Sparkles, Phone, Mail, MapPin } from "lucide-react";
import { Logo } from "./Logo";
import { CORE_DEPARTMENTS } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="relative bg-[#0b4f4a] text-white mt-auto overflow-hidden">
      {/* Subtle organic top accent */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#14b8a6] via-[#d99b26] to-[#14b8a6] opacity-70" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        {/* Top brand bar matching reference footer */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-10 border-b border-white/15">
          <div className="flex flex-wrap items-center gap-4">
            <Logo variant="light" />
            <span className="hidden sm:inline text-white/30">|</span>
            <p className="text-sm sm:text-base text-white/85 font-medium">
              Smart Healthcare. Happier You.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm text-white/90">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#5eead4]" />
              Trusted Care
            </span>
            <span className="inline-flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#5eead4]" />
              Modern Technology
            </span>
            <span className="inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#5eead4]" />
              A Healthier Tomorrow
            </span>
          </div>
        </div>

        {/* Links grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-10">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white">About CareSync</h3>
            <p className="text-xs leading-relaxed text-white/75">
              Connecting patients with verified medical specialists, clinics,
              and telehealth consultations across Bangladesh.
            </p>
            <p className="text-[11px] leading-relaxed text-amber-200/90 bg-white/5 rounded-xl p-3 border border-white/10">
              Disclaimer: CareSync AI guidance is informational only and never
              replaces emergency or licensed physician care.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white">Quick Links</h3>
            <ul className="space-y-2 text-xs text-white/80">
              <li><Link href="/doctors" className="hover:text-white">Find Specialists</Link></li>
              <li><Link href="/departments" className="hover:text-white">Departments</Link></li>
              <li><Link href="/clinics" className="hover:text-white">Partner Clinics</Link></li>
              <li><Link href="/how-it-works" className="hover:text-white">How It Works</Link></li>
              <li><Link href="/ai-assistant" className="hover:text-white">AI Health Assistant</Link></li>
              <li><Link href="/about" className="hover:text-white">About Us</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white">Departments</h3>
            <ul className="space-y-2 text-xs text-white/80">
              {CORE_DEPARTMENTS.map((dept) => (
                <li key={dept.slug}>
                  <Link
                    href={`/doctors?department=${dept.slug}`}
                    className="hover:text-white"
                  >
                    {dept.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white">Contact</h3>
            <ul className="space-y-2.5 text-xs text-white/80">
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#5eead4]" />
                +880 1234 567890
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#5eead4]" />
                support@caresync.com
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#5eead4]" />
                Dhaka, Bangladesh
              </li>
            </ul>
            <div className="flex items-center gap-2 pt-2">
              {[
                { label: "X", href: "https://x.com" },
                { label: "in", href: "https://linkedin.com" },
                { label: "f", href: "https://facebook.com" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center justify-center transition"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/65">
          <p>© 2026 CareSync Healthcare Platform. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/contact" className="hover:text-white">Support</Link>
            <Link href="/about" className="hover:text-white">Clinical Standards</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
