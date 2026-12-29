"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Star,
  MapPin,
  Building2,
  Award,
  BriefcaseMedical,
  Calendar,
  Clock,
  Bookmark,
  BookmarkCheck,
  Video,
  UserCheck,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import toast from "react-hot-toast";
import { apiClient } from "@/lib/api-client";
import { useSession } from "@/lib/auth-client";
import { formatCurrency, formatDisplayDate, getInitials } from "@/lib/utils";

export default function DoctorDetailsPage({ params }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await apiClient.get(`/doctors/${id}`);
        if (active) {
          setDoctor(res?.data?.doctor || null);
          setSlots(res?.data?.slots || []);
          setReviews(res?.data?.reviews || []);
        }
      } catch (err) {
        if (active) setError(err.message || "Doctor not found.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleToggleSave = async () => {
    if (!session?.user) {
      toast.error("Please login to save specialists.");
      return;
    }
    try {
      if (saved) {
        await apiClient.delete(`/saved-doctors/${id}`, { auth: true });
        setSaved(false);
        toast.success("Removed from saved specialists.");
      } else {
        await apiClient.post(`/saved-doctors/${id}`, {}, { auth: true });
        setSaved(true);
        toast.success("Specialist saved!");
      }
    } catch (err) {
      toast.error(err.message || "Could not update saved doctors.");
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="cs-card h-80 animate-pulse bg-cs-surface-muted" />
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-cs-heading">Specialist Not Found</h1>
        <p className="text-sm text-cs-muted">{error}</p>
        <Link href="/doctors" className="cs-btn-primary px-6 py-2.5 text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Doctors
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        href="/doctors"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-cs-primary hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to All Specialists
      </Link>

      {/* Main Split Card matching screenshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 cs-card-elevated p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            {doctor.avatar ? (
              <img
                src={doctor.avatar}
                alt={doctor.fullName}
                className="w-28 h-28 rounded-2xl object-cover border border-cs-border shrink-0"
              />
            ) : (
              <div className="w-28 h-28 rounded-2xl bg-[#0b4f4a] text-white text-3xl font-bold flex items-center justify-center shrink-0">
                {getInitials(doctor.fullName)}
              </div>
            )}

            <div className="space-y-2 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h1 className="text-2xl font-extrabold text-cs-heading flex items-center gap-2">
                    {doctor.fullName}
                    {doctor.verificationStatus === "verified" && (
                      <BadgeCheck className="w-5 h-5 text-cs-info shrink-0" />
                    )}
                  </h1>
                  <p className="text-sm font-semibold text-cs-primary">
                    {doctor.specialization} • {doctor.departmentName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleSave}
                  className="p-2 rounded-full border border-cs-border hover:bg-cs-mint-tint text-cs-primary"
                  aria-label="Save specialist"
                >
                  {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-cs-body">
                <span className="inline-flex items-center gap-1 font-semibold text-cs-heading">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {Number(doctor.rating || 0).toFixed(1)} ({doctor.reviewCount || 0} reviews)
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-cs-primary" /> {doctor.location}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {(doctor.consultationModes || []).map((mode) => (
                  <span
                    key={mode}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cs-mint-tint text-cs-primary text-[11px] font-bold"
                  >
                    {mode === "Online" ? <Video className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                    {mode}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-cs-bg border border-cs-border p-3.5 flex items-center gap-2.5">
              <Award className="w-4 h-4 text-cs-primary shrink-0" />
              <div>
                <p className="text-cs-muted">Qualifications</p>
                <p className="font-bold text-cs-heading">{doctor.qualifications}</p>
              </div>
            </div>
            <div className="rounded-xl bg-cs-bg border border-cs-border p-3.5 flex items-center gap-2.5">
              <BriefcaseMedical className="w-4 h-4 text-cs-primary shrink-0" />
              <div>
                <p className="text-cs-muted">Experience</p>
                <p className="font-bold text-cs-heading">{doctor.experienceYears}+ Years</p>
              </div>
            </div>
            <div className="rounded-xl bg-cs-bg border border-cs-border p-3.5 flex items-center gap-2.5">
              <Building2 className="w-4 h-4 text-cs-primary shrink-0" />
              <div>
                <p className="text-cs-muted">Clinic Affiliation</p>
                <p className="font-bold text-cs-heading">{doctor.clinicName || "CareSync Network"}</p>
              </div>
            </div>
            <div className="rounded-xl bg-cs-bg border border-cs-border p-3.5 flex items-center gap-2.5">
              <BadgeCheck className="w-4 h-4 text-cs-primary shrink-0" />
              <div>
                <p className="text-cs-muted">Registration No.</p>
                <p className="font-bold text-cs-heading">{doctor.registrationNumber}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-cs-heading">About Doctor</h2>
            <p className="text-sm leading-relaxed text-cs-body">{doctor.biography}</p>
          </div>
        </div>

        {/* Booking Preview Card */}
        <aside className="lg:col-span-5 cs-card-elevated p-6 space-y-5 sticky top-20">
          <div className="flex items-center justify-between pb-4 border-b border-cs-border">
            <div>
              <p className="text-xs text-cs-muted">Consultation Fee</p>
              <p className="text-2xl font-extrabold text-cs-heading">
                {formatCurrency(doctor.consultationFee)}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-cs-success-soft text-cs-success text-xs font-bold">
              {slots.length} Open Slots
            </span>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-cs-heading flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-cs-primary" /> Next Available Slots
            </h3>
            {slots.length === 0 ? (
              <p className="text-xs text-cs-muted rounded-xl bg-cs-bg p-4 border border-cs-border">
                No upcoming slots are open right now. Please check back soon.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                {slots.slice(0, 8).map((slot) => (
                  <Link
                    key={slot._id}
                    href={`/booking/${doctor._id}?slotId=${slot._id}`}
                    className="rounded-xl border border-cs-border bg-cs-bg hover:border-cs-primary hover:bg-cs-mint-tint p-2.5 text-center transition"
                  >
                    <p className="text-[11px] font-semibold text-cs-muted">
                      {formatDisplayDate(slot.date, "MMM dd")}
                    </p>
                    <p className="text-xs font-bold text-cs-heading inline-flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-cs-primary" />
                      {slot.startTime}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href={`/booking/${doctor._id}`}
            className="cs-btn-primary w-full py-3 text-sm"
          >
            Book Appointment
            <ArrowRight className="w-4 h-4" />
          </Link>
        </aside>
      </div>

      {/* Reviews */}
      <section className="cs-card p-6 sm:p-8 space-y-5">
        <h2 className="text-lg font-extrabold text-cs-heading">
          Patient Reviews ({reviews.length})
        </h2>
        {reviews.length === 0 ? (
          <p className="text-sm text-cs-muted">No reviews yet for this specialist.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((r) => (
              <div key={r._id} className="rounded-xl bg-cs-bg border border-cs-border p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-cs-heading">{r.patientName}</p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {r.rating}
                  </span>
                </div>
                <p className="text-xs text-cs-body leading-relaxed">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
