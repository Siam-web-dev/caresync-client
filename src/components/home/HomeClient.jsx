"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  ArrowRight,
  ShieldCheck,
  CalendarCheck,
  BadgeCheck,
  HeartPulse,
  Brain,
  Baby,
  Sparkles,
  Bone,
  Stethoscope,
  Clock,
  CreditCard,
  Video,
  Star,
  ChevronLeft,
  ChevronRight,
  Headphones,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { DoctorCard } from "@/components/shared/DoctorCard";
import { CORE_DEPARTMENTS } from "@/lib/constants";

const DEPT_ICONS = {
  cardiology: HeartPulse,
  neurology: Brain,
  pediatrics: Baby,
  dermatology: Sparkles,
  orthopedics: Bone,
  "general-medicine": Stethoscope,
};

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Find Doctor",
    desc: "Search verified specialists by department, location, rating, or fee.",
    icon: Search,
  },
  {
    step: "02",
    title: "Pick Slot",
    desc: "Choose a convenient date and time for online or in-person care.",
    icon: CalendarCheck,
  },
  {
    step: "03",
    title: "Instant Payment",
    desc: "Complete secure checkout verified through Stripe webhooks.",
    icon: CreditCard,
  },
  {
    step: "04",
    title: "Get Consultation",
    desc: "Meet your doctor and receive digital prescriptions & receipts.",
    icon: Video,
  },
];

export function HomeClient() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [stats, setStats] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [slide, setSlide] = useState(0);
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const heroSlides = doctors.length > 0
    ? doctors
        .filter((d) => Boolean(d.avatar))
        .map((d) => ({
          id: d._id,
          image: d.avatar,
          name: d.fullName,
          specialization: d.specialization || d.departmentName,
          rating: Number(d.rating || 0).toFixed(1),
          href: `/doctors/${d._id}`,
        }))
    : [];

  const activeHeroSlides = heroSlides.length > 0
    ? heroSlides
    : [
        {
          id: "default-hero",
          image: "/images/hero-doctor.jpg",
          name: "Verified CareSync Specialists",
          specialization: "24/7 Telehealth & Clinic Care",
          rating: null,
          href: "/doctors",
        },
      ];

  const currentHero = activeHeroSlides[heroIndex % activeHeroSlides.length];

  useEffect(() => {
    if (activeHeroSlides.length <= 1 || heroPaused) return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % activeHeroSlides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [activeHeroSlides.length, heroPaused]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [docRes, statsRes, revRes] = await Promise.allSettled([
          apiClient.get("/doctors/featured"),
          apiClient.get("/stats/public"),
          apiClient.get("/reviews/recent"),
        ]);
        if (active && docRes.status === "fulfilled") {
          setDoctors(docRes.value?.data?.doctors || []);
        }
        if (active && statsRes.status === "fulfilled") {
          setStats(statsRes.value?.data || null);
        }
        if (active && revRes.status === "fulfilled") {
          setReviews(revRes.value?.data?.reviews || []);
        }
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/doctors?search=${encodeURIComponent(trimmed)}` : "/doctors");
  };

  const activeReviews = reviews;
  const currentReview = activeReviews.length ? activeReviews[slide % activeReviews.length] : null;

  return (
    <div className="overflow-hidden">
      {/* A. HERO SECTION */}
      <section className="relative cs-hero-wave border-b border-cs-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 space-y-6"
            >
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cs-mint-tint text-cs-primary text-xs font-bold">
                <BadgeCheck className="w-4 h-4" />
                Verified Telehealth & Specialist Platform
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.1] text-cs-heading">
                Better Care
                <span className="block">
                  A Healthier <span className="text-cs-amber">You</span>
                </span>
              </h1>

              <p className="text-base sm:text-lg text-cs-body max-w-xl leading-relaxed">
                Book appointments, consult top verified doctors online or in
                clinic, and take confident control of your family&apos;s health.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link href="/doctors" className="cs-btn-primary px-6 py-3 text-sm">
                  Book Appointment
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/how-it-works" className="cs-btn-outline px-6 py-3 text-sm">
                  Learn More
                </Link>
              </div>

              {/* Search Bar */}
              <form
                onSubmit={handleSearch}
                className="max-w-lg flex items-center bg-cs-surface border border-cs-border rounded-full p-1.5 shadow-md"
              >
                <Search className="w-4 h-4 text-cs-muted ml-3.5 shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search doctors, specialists, or city..."
                  className="flex-1 min-w-0 bg-transparent px-3 py-2 text-sm text-cs-heading placeholder:text-cs-muted focus:outline-none"
                />
                <button
                  type="submit"
                  className="cs-btn-primary px-5 py-2.5 text-sm shrink-0"
                  aria-label="Search specialists"
                >
                  Search
                </button>
              </form>
            </motion.div>

            {/* Right Dynamic Doctor Carousel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-6 relative flex flex-col items-center gap-3"
              onMouseEnter={() => setHeroPaused(true)}
              onMouseLeave={() => setHeroPaused(false)}
            >
              <div className="relative w-full max-w-lg rounded-[2rem] overflow-hidden border border-cs-border shadow-lg bg-cs-surface-muted h-[360px] sm:h-[430px]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentHero.id}
                    src={currentHero.image}
                    alt={currentHero.name}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="w-full h-full object-cover object-top"
                  />
                </AnimatePresence>

                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#073834]/85 via-[#073834]/35 to-transparent pointer-events-none" />

                {/* Active Doctor Info Pill */}
                <Link
                  href={currentHero.href}
                  className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-[70%] bg-cs-surface/95 backdrop-blur-md border border-cs-border rounded-2xl px-4 py-2.5 shadow-md hover:shadow-lg transition flex items-center gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-extrabold text-cs-heading truncate flex items-center gap-1">
                      {currentHero.name}
                      <BadgeCheck className="w-3.5 h-3.5 text-cs-info shrink-0" />
                    </p>
                    <p className="text-[11px] text-cs-primary font-semibold truncate">
                      {currentHero.specialization}
                      {currentHero.rating ? ` • ★ ${currentHero.rating}` : ""}
                    </p>
                  </div>
                </Link>

                {/* 24/7 Support Floating Badge */}
                <div className="hidden sm:flex absolute top-4 right-4 bg-cs-surface/95 backdrop-blur-md border border-cs-border px-3.5 py-2 items-center gap-2 rounded-2xl shadow-md">
                  <span className="w-8 h-8 rounded-full bg-cs-amber-soft text-cs-amber flex items-center justify-center">
                    <Headphones className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold text-cs-heading leading-tight">24/7 Support</p>
                    <p className="text-[10px] text-cs-muted">AI & Care Team</p>
                  </div>
                </div>
              </div>

              {/* Carousel Controls */}
              {activeHeroSlides.length > 1 && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setHeroIndex((prev) =>
                        prev === 0 ? activeHeroSlides.length - 1 : prev - 1
                      )
                    }
                    aria-label="Previous doctor"
                    className="w-7 h-7 rounded-full border border-cs-border bg-cs-surface hover:bg-cs-mint-tint flex items-center justify-center text-cs-heading transition"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {activeHeroSlides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setHeroIndex(idx)}
                        aria-label={`Show ${s.name}`}
                        className={`h-2 rounded-full transition-all ${
                          idx === heroIndex % activeHeroSlides.length
                            ? "w-6 bg-[#0b4f4a]"
                            : "w-2 bg-cs-border hover:bg-cs-primary/40"
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setHeroIndex((prev) => (prev + 1) % activeHeroSlides.length)
                    }
                    aria-label="Next doctor"
                    className="w-7 h-7 rounded-full border border-cs-border bg-cs-surface hover:bg-cs-mint-tint flex items-center justify-center text-cs-heading transition"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </motion.div>
          </div>

          {/* 3-Column Trust Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-10">
            {[
              { icon: BadgeCheck, title: "Expert Doctors", sub: "Admin-verified specialists" },
              { icon: CalendarCheck, title: "Easy Booking", sub: "Atomic slots in a few clicks" },
              { icon: ShieldCheck, title: "Trusted Platform", sub: "Your health, our priority" },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-cs-mint-tint/70 border border-cs-border px-5 py-4 flex items-center gap-3.5"
              >
                <span className="w-11 h-11 rounded-xl bg-cs-surface text-cs-primary flex items-center justify-center shadow-sm shrink-0">
                  <item.icon className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-cs-heading">{item.title}</p>
                  <p className="text-xs text-cs-body">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* B. FEATURED SPECIALISTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-cs-primary">
              Verified Professionals
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-cs-heading mt-1">
              Featured Specialists
            </h2>
          </div>
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-cs-primary hover:underline"
          >
            View All Doctors <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingDoctors ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="cs-card h-80 animate-pulse bg-cs-surface-muted" />
            ))}
          </div>
        ) : doctors.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor) => (
              <DoctorCard key={doctor._id} doctor={doctor} />
            ))}
          </div>
        ) : (
          <div className="cs-card p-10 text-center space-y-3">
            <Stethoscope className="w-10 h-10 text-cs-primary mx-auto opacity-80" />
            <h3 className="text-base font-bold text-cs-heading">
              No verified specialists listed yet
            </h3>
            <p className="text-sm text-cs-muted max-w-md mx-auto">
              Once your MongoDB connection is active and seeded, verified doctors
              appear here dynamically.
            </p>
            <Link href="/doctors" className="cs-btn-outline px-5 py-2 text-xs">
              Browse Directory
            </Link>
          </div>
        )}
      </section>

      {/* C. BROWSE BY DEPARTMENT */}
      <section className="bg-cs-surface border-y border-cs-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-cs-primary">
                  Specialized Care
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-cs-heading mt-1">
                  Browse by Department
                </h2>
                <p className="text-sm text-cs-body mt-2">
                  Explore medical departments tailored to your health needs.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {CORE_DEPARTMENTS.map((dept) => {
                  const Icon = DEPT_ICONS[dept.slug] || Stethoscope;
                  return (
                    <Link
                      key={dept.slug}
                      href={`/doctors?department=${dept.slug}`}
                      className="rounded-2xl border border-cs-border bg-cs-bg hover:bg-cs-mint-tint hover:border-cs-primary/40 p-5 flex flex-col items-center text-center transition group"
                    >
                      <span className="w-12 h-12 rounded-2xl bg-cs-surface text-cs-primary flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                        <Icon className="w-6 h-6" />
                      </span>
                      <h3 className="mt-3 text-sm font-bold text-cs-heading">
                        {dept.name}
                      </h3>
                      <p className="text-[11px] text-cs-muted mt-0.5">
                        {dept.subtitle}
                      </p>
                    </Link>
                  );
                })}
              </div>

              <Link
                href="/departments"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-cs-primary hover:underline"
              >
                Explore All Departments <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[2rem] overflow-hidden border border-cs-border shadow-md">
                <img
                  src="/images/clinic-hospital.jpg"
                  alt="Modern CareSync partner hospital"
                  className="w-full h-72 object-cover"
                />
                <div className="bg-[#0b4f4a] text-white p-6">
                  <h3 className="text-xl font-extrabold">
                    Advanced Care. Modern Facilities.
                  </h3>
                  <p className="text-xs text-white/80 mt-1.5">
                    Partnered with accredited diagnostic centers and specialist clinics.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* D. HOW CARESYNC WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-cs-primary">
            Simple Process
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-cs-heading mt-1">
            How CareSync Works
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HOW_IT_WORKS.map((item) => (
            <div key={item.step} className="cs-card p-6 space-y-4 relative">
              <span className="text-xs font-extrabold text-cs-amber bg-cs-amber-soft px-2.5 py-1 rounded-full">
                Step {item.step}
              </span>
              <span className="w-12 h-12 rounded-2xl bg-cs-mint-tint text-cs-primary flex items-center justify-center">
                <item.icon className="w-6 h-6" />
              </span>
              <h3 className="text-base font-bold text-cs-heading">{item.title}</h3>
              <p className="text-xs leading-relaxed text-cs-body">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* E. TRUST METRICS & TESTIMONIAL SLIDER */}
      <section className="bg-cs-surface border-y border-cs-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Verified Specialists", value: stats?.verifiedDoctors ?? "—" },
              { label: "Active Consultations", value: stats?.consultations ?? "—" },
              { label: "Registered Patients", value: stats?.patients ?? "—" },
              { label: "Average Rating", value: stats?.averageRating ? `${stats.averageRating} / 5` : "—" },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-2xl bg-cs-bg border border-cs-border p-5 text-center"
              >
                <p className="text-2xl sm:text-3xl font-extrabold text-cs-primary">
                  {m.value}
                </p>
                <p className="text-xs font-medium text-cs-muted mt-1">{m.label}</p>
              </div>
            ))}
          </div>

          {currentReview && (
            <div className="cs-card-elevated p-8 md:p-10 max-w-3xl mx-auto text-center space-y-5">
              <div className="flex justify-center gap-1">
                {Array.from({ length: currentReview.rating || 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <blockquote className="text-base sm:text-lg font-medium text-cs-heading leading-relaxed">
                &ldquo;{currentReview.comment}&rdquo;
              </blockquote>
              <div>
                <p className="text-sm font-bold text-cs-heading">
                  {currentReview.patientName}
                </p>
                <p className="text-xs text-cs-muted">Verified CareSync Patient</p>
              </div>
              {activeReviews.length > 1 && (
                <div className="flex items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setSlide((prev) =>
                        prev === 0 ? activeReviews.length - 1 : prev - 1
                      )
                    }
                    aria-label="Previous testimonial"
                    className="w-9 h-9 rounded-full border border-cs-border hover:bg-cs-mint-tint flex items-center justify-center text-cs-heading"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSlide((prev) => (prev + 1) % activeReviews.length)
                    }
                    aria-label="Next testimonial"
                    className="w-9 h-9 rounded-full border border-cs-border hover:bg-cs-mint-tint flex items-center justify-center text-cs-heading"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* F. FINAL CTA + AI BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-[2rem] bg-[#0b4f4a] text-white p-8 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden shadow-lg">
          <div className="lg:col-span-8 space-y-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-[#5eead4]">
              <Clock className="w-3.5 h-3.5" />
              Ready When You Need Us
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
              Not sure which specialist to see?
            </h2>
            <p className="text-sm sm:text-base text-white/80 max-w-xl">
              Try our Gemini-powered AI Health Assistant for instant guidance and
              department recommendations, or book a verified doctor right away.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/ai-assistant"
                className="inline-flex items-center gap-2 rounded-full bg-white text-[#0b4f4a] hover:bg-cs-mint-tint px-6 py-3 text-sm font-bold transition"
              >
                Ask AI Assistant
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full border border-white/40 text-white hover:bg-white/10 px-6 py-3 text-sm font-bold transition"
              >
                Create Free Account
              </Link>
            </div>
          </div>
          <div className="lg:col-span-4 flex justify-center">
            <img
              src="/images/ai-assistant.jpg"
              alt="CareSync AI Health Assistant mascot"
              className="w-56 h-56 rounded-3xl object-cover border-2 border-white/15 shadow-lg"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
