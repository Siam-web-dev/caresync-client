"use client";

import { useState, useEffect, use, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Clock,
  CreditCard,
  Loader2,
  Star,
  Video,
  UserCheck,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { PublicShell } from "@/components/shared/PublicShell";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { apiClient } from "@/lib/api-client";
import { formatCurrency, formatDisplayDate, getInitials } from "@/lib/utils";

function BookingContent({ doctorId }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedSlotId = searchParams.get("slotId") || "";

  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlotId, setSelectedSlotId] = useState(preselectedSlotId);
  const [mode, setMode] = useState("Online");
  const [symptoms, setSymptoms] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [stripeNotice, setStripeNotice] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await apiClient.get(`/doctors/${doctorId}`);
        if (!active) return;
        const doc = res?.data?.doctor || null;
        const list = res?.data?.slots || [];
        setDoctor(doc);
        setSlots(list);
        if (doc?.consultationModes?.length) setMode(doc.consultationModes[0]);
        const pre = list.find((s) => s._id === preselectedSlotId);
        if (pre) {
          setSelectedDate(pre.date);
          setSelectedSlotId(pre._id);
          setMode(pre.consultationMode || doc?.consultationModes?.[0] || "Online");
        } else if (list.length > 0) {
          setSelectedDate(list[0].date);
        }
      } catch (err) {
        toast.error(err.message || "Could not load doctor schedule.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [doctorId, preselectedSlotId]);

  const uniqueDates = [...new Set(slots.map((s) => s.date))];
  const daySlots = selectedDate ? slots.filter((s) => s.date === selectedDate) : slots;
  const selectedSlot = slots.find((s) => s._id === selectedSlotId) || null;

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!selectedSlot) {
      toast.error("Please select an available time slot.");
      return;
    }
    if (symptoms.trim().length < 3) {
      toast.error("Please briefly describe your symptoms.");
      return;
    }

    setSubmitting(true);
    setStripeNotice("");
    try {
      // 1. Atomic slot reservation on backend
      const aptRes = await apiClient.post(
        "/appointments",
        {
          slotId: selectedSlot._id,
          consultationMode: mode,
          symptoms: symptoms.trim(),
        },
        { auth: true }
      );
      const appointment = aptRes?.data?.appointment;
      if (!appointment?._id) throw new Error("Appointment creation failed.");

      // 2. Create Stripe Checkout Session on backend (server strictly computes fee)
      try {
        const payRes = await apiClient.post(
          "/payments/create-checkout-session",
          { appointmentId: appointment._id },
          { auth: true }
        );
        const checkoutUrl = payRes?.data?.checkoutUrl;
        if (checkoutUrl) {
          toast.success("Redirecting to secure Stripe Checkout...");
          window.location.assign(checkoutUrl);
          return;
        }
      } catch (payErr) {
        if (payErr?.status === 503) {
          setStripeNotice(payErr.message);
          toast("Slot reserved! Stripe checkout activates once API credentials are added.");
          return;
        }
        throw payErr;
      }

      router.push("/dashboard/patient");
    } catch (err) {
      toast.error(err.message || "Could not complete booking.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="cs-card h-96 animate-pulse bg-cs-surface-muted" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-xl font-bold text-cs-heading">Doctor not available</h1>
        <Link href="/doctors" className="cs-btn-primary px-6 py-2.5 text-sm">
          Back to Specialists
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Link
        href={`/doctors/${doctor._id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-cs-primary hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Doctor Profile
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-5 cs-card-elevated p-6 space-y-4">
          <div className="flex items-center gap-4">
            {doctor.avatar ? (
              <img
                src={doctor.avatar}
                alt={doctor.fullName}
                className="w-20 h-20 rounded-2xl object-cover border border-cs-border"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-[#0b4f4a] text-white text-2xl font-bold flex items-center justify-center">
                {getInitials(doctor.fullName)}
              </div>
            )}
            <div>
              <h1 className="text-lg font-extrabold text-cs-heading flex items-center gap-1.5">
                {doctor.fullName}
                <BadgeCheck className="w-4 h-4 text-cs-info" />
              </h1>
              <p className="text-xs font-semibold text-cs-primary">{doctor.specialization}</p>
              <p className="text-xs text-cs-muted inline-flex items-center gap-1 mt-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {Number(doctor.rating || 0).toFixed(1)} ({doctor.reviewCount || 0} reviews)
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-cs-bg border border-cs-border p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-cs-muted">Department</span>
              <span className="font-bold text-cs-heading">{doctor.departmentName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-cs-muted">Location</span>
              <span className="font-bold text-cs-heading">{doctor.location}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-cs-muted">Selected Date</span>
              <span className="font-bold text-cs-heading">
                {selectedSlot ? formatDisplayDate(selectedSlot.date) : "Not selected"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-cs-muted">Selected Time</span>
              <span className="font-bold text-cs-heading">
                {selectedSlot ? `${selectedSlot.startTime} - ${selectedSlot.endTime}` : "Not selected"}
              </span>
            </div>
            <div className="pt-2 border-t border-cs-border flex justify-between text-sm">
              <span className="font-semibold text-cs-heading">Total Payable</span>
              <span className="font-extrabold text-cs-primary">
                {formatCurrency(selectedSlot?.consultationFee ?? doctor.consultationFee)}
              </span>
            </div>
          </div>
          <p className="text-[11px] text-cs-muted flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-cs-primary shrink-0" />
            Secured by Stripe Checkout. Fee is calculated & verified on the backend.
          </p>
        </aside>

        <form onSubmit={handleConfirmBooking} className="lg:col-span-7 cs-card-elevated p-6 sm:p-8 space-y-6">
          <h2 className="text-xl font-extrabold text-cs-heading">Book Appointment</h2>

          {stripeNotice && (
            <div className="rounded-xl bg-cs-warning-soft border border-cs-warning/30 p-4 space-y-2 text-xs text-cs-heading">
              <p className="flex items-start gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 text-cs-warning shrink-0 mt-0.5" />
                <span>{stripeNotice}</span>
              </p>
              <Link href="/dashboard/patient" className="inline-block font-bold text-cs-primary underline">
                View reserved appointment in Patient Dashboard →
              </Link>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-bold text-cs-heading flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-cs-primary" /> Select Date
            </label>
            {uniqueDates.length === 0 ? (
              <p className="text-xs text-cs-muted rounded-xl bg-cs-bg p-4 border border-cs-border">
                No available slots at the moment.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {uniqueDates.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setSelectedDate(d);
                      setSelectedSlotId("");
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                      selectedDate === d
                        ? "bg-[#0b4f4a] text-white border-[#0b4f4a]"
                        : "bg-cs-bg text-cs-heading border-cs-border hover:border-cs-primary"
                    }`}
                  >
                    {formatDisplayDate(d, "EEE, MMM dd")}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-cs-heading flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-cs-primary" /> Select Time Slot
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {daySlots.map((slot) => {
                const active = selectedSlotId === slot._id;
                return (
                  <button
                    key={slot._id}
                    type="button"
                    onClick={() => {
                      setSelectedSlotId(slot._id);
                      if (slot.consultationMode) setMode(slot.consultationMode);
                    }}
                    className={`p-3 rounded-xl border text-center transition ${
                      active
                        ? "bg-[#0b4f4a] text-white border-[#0b4f4a] shadow-sm"
                        : "bg-cs-bg text-cs-heading border-cs-border hover:border-cs-primary hover:bg-cs-mint-tint"
                    }`}
                  >
                    <p className="text-xs font-bold">{slot.startTime}</p>
                    <p className={`text-[10px] mt-0.5 ${active ? "text-white/80" : "text-cs-muted"}`}>
                      {slot.consultationMode} • {formatCurrency(slot.consultationFee)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-cs-heading">Consultation Mode</label>
            <div className="grid grid-cols-2 gap-3">
              {(doctor.consultationModes || ["Online", "In-Person"]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`py-2.5 px-4 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 transition ${
                    mode === m
                      ? "border-cs-primary bg-cs-mint-tint text-cs-primary"
                      : "border-cs-border bg-cs-bg text-cs-body"
                  }`}
                >
                  {m === "Online" ? <Video className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-cs-heading">Symptoms / Reason for Visit</label>
            <textarea
              required
              minLength={3}
              maxLength={1000}
              rows={4}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Briefly describe your symptoms, duration, or questions for the doctor..."
              className="w-full rounded-xl border border-cs-border bg-cs-bg p-3.5 text-sm text-cs-heading focus:outline-none focus:ring-2 focus:ring-cs-accent/40"
            />
          </div>

          <button type="submit" disabled={submitting || !selectedSlot} className="cs-btn-primary w-full py-3.5 text-sm">
            {submitting ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Creating Stripe Checkout...</>
            ) : (
              <><CreditCard className="w-4 h-4" /> Reserve Slot & Pay with Stripe</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function BookingPage({ params }) {
  const { doctorId } = use(params);
  return (
    <PublicShell>
      <AuthGuard allowedRoles={["user", "admin"]}>
        <Suspense fallback={<div className="p-12 text-center text-sm text-cs-muted">Loading booking...</div>}>
          <BookingContent doctorId={doctorId} />
        </Suspense>
      </AuthGuard>
    </PublicShell>
  );
}
