"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Building2, MapPin, Phone, Clock, Users, ArrowRight } from "lucide-react";
import { apiClient } from "@/lib/api-client";

export default function ClinicsPage() {
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get("/clinics")
      .then((res) => setClinics(res?.data?.clinics || []))
      .catch(() => setClinics([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="rounded-[2rem] overflow-hidden border border-cs-border relative">
        <img
          src="/images/clinic-hospital.jpg"
          alt="Partner clinics"
          className="w-full h-64 sm:h-72 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#073834]/90 via-[#073834]/40 to-transparent flex items-end p-6 sm:p-10">
          <div className="text-white space-y-2 max-w-xl">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
              Partner Clinics & Centers
            </h1>
            <p className="text-sm text-white/85">
              Visit accredited CareSync facilities for in-person specialist consultations and diagnostics.
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="cs-card h-56 animate-pulse bg-cs-surface-muted" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {clinics.map((c) => (
            <div key={c._id} className="cs-card p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <span className="w-11 h-11 rounded-xl bg-cs-mint-tint text-cs-primary flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </span>
                <h2 className="text-lg font-bold text-cs-heading">{c.name}</h2>
                <div className="space-y-1.5 text-xs text-cs-body">
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-cs-primary shrink-0 mt-0.5" />
                    <span>{c.address}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-cs-primary shrink-0" />
                    <span>{c.phone}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-cs-primary shrink-0" />
                    <span>{c.hours}</span>
                  </p>
                  <p className="flex items-center gap-2 font-semibold text-cs-heading">
                    <Users className="w-4 h-4 text-cs-primary shrink-0" />
                    <span>{c.doctorCount || 0} Verified Specialists</span>
                  </p>
                </div>
              </div>
              <Link
                href={`/doctors?location=${encodeURIComponent(c.city)}`}
                className="cs-btn-outline py-2 text-xs w-full"
              >
                View Doctors in {c.city} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
