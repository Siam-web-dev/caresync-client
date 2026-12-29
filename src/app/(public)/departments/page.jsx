"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  HeartPulse,
  Brain,
  Baby,
  Sparkles,
  Bone,
  Stethoscope,
  Heart,
  Ear,
  ArrowRight,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";

const ICONS = {
  HeartPulse,
  Brain,
  Baby,
  Sparkles,
  Bone,
  Stethoscope,
  Heart,
  Ear,
};

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get("/departments")
      .then((res) => setDepartments(res?.data?.departments || []))
      .catch(() => setDepartments([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-cs-primary">
          Clinics & Specialties
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-cs-heading">
          Our Medical Departments
        </h1>
        <p className="text-sm sm:text-base text-cs-body">
          Specialized care for every health need, staffed by verified physicians.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="cs-card h-44 animate-pulse bg-cs-surface-muted" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {departments.map((d) => {
            const Icon = ICONS[d.icon] || Stethoscope;
            return (
              <Link
                key={d._id}
                href={`/doctors?department=${d.slug}`}
                className="cs-card p-6 flex flex-col justify-between gap-4 hover:shadow-md hover:border-cs-primary/40 transition group"
              >
                <div className="space-y-3">
                  <span className="w-12 h-12 rounded-2xl bg-cs-mint-tint text-cs-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Icon className="w-6 h-6" />
                  </span>
                  <h2 className="text-base font-bold text-cs-heading">{d.name}</h2>
                  <p className="text-xs leading-relaxed text-cs-body">{d.description}</p>
                </div>
                <div className="flex items-center justify-between text-xs font-bold text-cs-primary pt-2 border-t border-cs-border">
                  <span>{d.doctorCount || 0} Doctors</span>
                  <span className="inline-flex items-center gap-1">
                    Explore <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <div className="rounded-[2rem] overflow-hidden border border-cs-border grid grid-cols-1 md:grid-cols-2 bg-[#0b4f4a] text-white shadow-lg">
        <div className="p-8 md:p-10 flex flex-col justify-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Advanced Care. Modern Facilities.
          </h2>
          <p className="text-sm text-white/80">
            Explore our partner clinics and multi-specialty diagnostic centers.
          </p>
          <div>
            <Link
              href="/clinics"
              className="inline-flex items-center gap-2 rounded-full bg-white text-[#0b4f4a] px-6 py-2.5 text-sm font-bold"
            >
              View Clinics <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <img
          src="/images/clinic-hospital.jpg"
          alt="CareSync modern medical center"
          className="w-full h-64 md:h-auto object-cover"
        />
      </div>
    </div>
  );
}
