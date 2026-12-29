"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Activity,
  Calendar,
  CreditCard,
  FileText,
  Bookmark,
  Trash2,
  Printer,
  X,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  Sparkles,
  Stethoscope,
  Video,
  MapPin,
} from "lucide-react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiClient } from "@/lib/api-client";
import { useSession } from "@/lib/auth-client";
import { formatCurrency, formatDisplayDate } from "@/lib/utils";

function PatientDashboardContent() {
  const { data: session } = useSession();
  const [tab, setTab] = useState("overview");
  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [savedDoctors, setSavedDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRx, setSelectedRx] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [aRes, pRes, rxRes, sRes] = await Promise.allSettled([
        apiClient.get("/appointments/patient", { auth: true }),
        apiClient.get("/payments/my-history", { auth: true }),
        apiClient.get("/prescriptions/my", { auth: true }),
        apiClient.get("/saved-doctors", { auth: true }),
      ]);
      if (aRes.status === "fulfilled") setAppointments(aRes.value?.data?.appointments || []);
      if (pRes.status === "fulfilled") setPayments(pRes.value?.data?.payments || []);
      if (rxRes.status === "fulfilled") setPrescriptions(rxRes.value?.data?.prescriptions || []);
      if (sRes.status === "fulfilled") setSavedDoctors(sRes.value?.data?.doctors || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadAll();
    }, 0);
    return () => clearTimeout(t);
  }, [loadAll]);

  const handleCancel = async (id) => {
    try {
      await apiClient.patch(`/appointments/${id}/cancel`, {}, { auth: true });
      toast.success("Appointment cancelled and slot released.");
      loadAll();
    } catch (err) {
      toast.error(err.message || "Could not cancel appointment.");
    }
  };

  const handlePayNow = async (appointmentId) => {
    try {
      const res = await apiClient.post(
        "/payments/create-checkout-session",
        { appointmentId },
        { auth: true }
      );
      if (res?.data?.checkoutUrl) {
        window.location.assign(res.data.checkoutUrl);
      }
    } catch (err) {
      toast.error(err.message || "Stripe checkout is awaiting API credentials.");
    }
  };

  const handleRemoveSaved = async (doctorId) => {
    try {
      await apiClient.delete(`/saved-doctors/${doctorId}`, { auth: true });
      toast.success("Removed from saved specialists.");
      loadAll();
    } catch (err) {
      toast.error(err.message || "Could not remove.");
    }
  };

  const upcomingList = appointments.filter((a) =>
    ["Pending", "Confirmed", "In-Progress"].includes(a.appointmentStatus)
  );
  const nextConsultation = upcomingList[0] || null;
  const completedCount = appointments.filter((a) => a.appointmentStatus === "Completed").length;
  const totalSpent = payments
    .filter((p) => String(p.paymentStatus || "").toLowerCase() === "paid")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const navSections = [
    {
      label: "Care Portal",
      items: [
        { id: "overview", label: "Health Overview", icon: Activity },
        { id: "appointments", label: "My Appointments", icon: Calendar, badge: upcomingList.length },
      ],
    },
    {
      label: "Medical Records",
      items: [
        { id: "prescriptions", label: "Prescriptions", icon: FileText, badge: prescriptions.length },
        { id: "payments", label: "Billing & Invoices", icon: CreditCard },
        { id: "saved", label: "Saved Specialists", icon: Bookmark },
      ],
    },
  ];

  return (
    <DashboardShell
      roleLabel="Patient"
      title={`Good to see you, ${session?.user?.name?.split(" ")[0] || "Patient"}`}
      subtitle="Track consultations, prescriptions, billing receipts, and your care team."
      navSections={navSections}
      activeTab={tab}
      onTabChange={setTab}
      headerAction={
        <Link href="/doctors" className="cs-btn-primary px-4 py-2 text-xs">
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Book Consultation</span>
        </Link>
      }
    >
      {tab === "overview" && (
        <div className="space-y-6">
          {/* Clinical Welcome & Next Consultation Spotlight */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-7 rounded-3xl bg-gradient-to-br from-[#0b4f4a] via-[#0e625c] to-[#137a72] text-white p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-md">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] font-semibold text-[#99f6e4]">
                  <Clock className="w-3 h-3" /> Next Consultation Spotlight
                </span>
                {nextConsultation ? (
                  <>
                    <h2 className="text-2xl font-extrabold text-white pt-1">
                      {nextConsultation.doctorName}
                    </h2>
                    <p className="text-sm text-white/80">
                      {nextConsultation.departmentName} • {nextConsultation.consultationMode}
                    </p>
                  </>
                ) : (
                  <>
                    <h2 className="text-2xl font-extrabold text-white pt-1">
                      No upcoming consultation scheduled
                    </h2>
                    <p className="text-sm text-white/80">
                      Browse verified specialists or ask CareSync AI which department fits your needs.
                    </p>
                  </>
                )}
              </div>

              {nextConsultation ? (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/15">
                  <div className="flex items-center gap-4 text-xs text-white/90 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#5eead4]" />
                      {formatDisplayDate(nextConsultation.appointmentDate)} • {nextConsultation.startTime}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      {nextConsultation.consultationMode === "Online" ? (
                        <Video className="w-3.5 h-3.5 text-[#5eead4]" />
                      ) : (
                        <MapPin className="w-3.5 h-3.5 text-[#5eead4]" />
                      )}
                      {nextConsultation.consultationMode}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab("appointments")}
                    className="px-4 py-1.5 rounded-full bg-white text-[#0b4f4a] text-xs font-bold hover:bg-cs-mint-tint transition"
                  >
                    View Details
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  <Link href="/doctors" className="px-5 py-2.5 rounded-full bg-white text-[#0b4f4a] text-xs font-bold">
                    Find Specialists
                  </Link>
                  <Link href="/ai-assistant" className="px-5 py-2.5 rounded-full border border-white/30 text-white text-xs font-bold inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Ask AI Guide
                  </Link>
                </div>
              )}
            </div>

            {/* Clean Medical Metric Grid */}
            <div className="xl:col-span-5 grid grid-cols-2 gap-4">
              {[
                { label: "Upcoming Visits", value: upcomingList.length, hint: "Active bookings", icon: Calendar, tone: "text-cs-primary bg-cs-mint-tint" },
                { label: "Completed Visits", value: completedCount, hint: "Total consultations", icon: CheckCircle2, tone: "text-cs-success bg-cs-success-soft" },
                { label: "Total Paid", value: formatCurrency(totalSpent), hint: "Verified receipts", icon: CreditCard, tone: "text-cs-info bg-cs-info-soft" },
                { label: "Prescriptions", value: prescriptions.length, hint: "Digital Rx records", icon: FileText, tone: "text-cs-amber bg-cs-amber-soft" },
              ].map((m) => (
                <div key={m.label} className="bg-cs-surface border border-cs-border rounded-2xl p-4 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-cs-muted">{m.label}</span>
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${m.tone}`}>
                      <m.icon className="w-4 h-4" />
                    </span>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-cs-heading tracking-tight">{m.value}</p>
                    <p className="text-[10px] text-cs-muted mt-0.5">{m.hint}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Two-column activity & quick actions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 bg-cs-surface border border-cs-border rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-cs-heading">Recent Appointment Activity</h3>
                <button type="button" onClick={() => setTab("appointments")} className="text-xs font-bold text-cs-primary hover:underline">
                  Manage All →
                </button>
              </div>
              {loading ? (
                <div className="space-y-2.5">
                  {[1, 2, 3].map((i) => <div key={i} className="h-16 rounded-xl bg-cs-surface-muted animate-pulse" />)}
                </div>
              ) : appointments.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <Stethoscope className="w-8 h-8 text-cs-muted mx-auto opacity-60" />
                  <p className="text-sm font-semibold text-cs-heading">No appointments yet</p>
                  <p className="text-xs text-cs-muted">Book your first consultation with a verified specialist.</p>
                </div>
              ) : (
                <div className="divide-y divide-cs-border">
                  {appointments.slice(0, 5).map((a) => (
                    <div key={a._id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-cs-heading">{a.doctorName}</p>
                        <p className="text-xs text-cs-muted">
                          {a.departmentName} • {formatDisplayDate(a.appointmentDate)} at {a.startTime} • {a.consultationMode}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={a.paymentStatus} />
                        <StatusBadge status={a.appointmentStatus} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-4 space-y-5">
              <div className="bg-cs-surface border border-cs-border rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-cs-heading">Quick Actions</h3>
                <div className="space-y-2">
                  <Link href="/doctors" className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-cs-bg border border-cs-border hover:border-cs-primary text-xs font-semibold text-cs-heading transition">
                    <span>Find a Specialist</span> <span>→</span>
                  </Link>
                  <Link href="/ai-assistant" className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-cs-bg border border-cs-border hover:border-cs-primary text-xs font-semibold text-cs-heading transition">
                    <span>Ask AI Health Assistant</span> <span>→</span>
                  </Link>
                  <button type="button" onClick={() => setTab("prescriptions")} className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-cs-bg border border-cs-border hover:border-cs-primary text-xs font-semibold text-cs-heading transition">
                    <span>Download Prescriptions</span> <span>→</span>
                  </button>
                  <Link href="/profile" className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-cs-bg border border-cs-border hover:border-cs-primary text-xs font-semibold text-cs-heading transition">
                    <span>Update Profile Details</span> <span>→</span>
                  </Link>
                </div>
              </div>

              <div className="bg-cs-surface border border-cs-border rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-cs-heading">Recent Prescriptions</h3>
                  <button type="button" onClick={() => setTab("prescriptions")} className="text-[11px] font-bold text-cs-primary">View</button>
                </div>
                {prescriptions.length === 0 ? (
                  <p className="text-xs text-cs-muted">No prescriptions issued yet.</p>
                ) : (
                  prescriptions.slice(0, 2).map((rx) => (
                    <button
                      key={rx._id}
                      type="button"
                      onClick={() => setSelectedRx(rx)}
                      className="w-full text-left p-3 rounded-xl bg-cs-bg border border-cs-border hover:border-cs-primary transition"
                    >
                      <p className="text-xs font-bold text-cs-heading truncate">{rx.diagnosis}</p>
                      <p className="text-[11px] text-cs-muted">{rx.doctorName} • {formatDisplayDate(rx.prescribedAt)}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "appointments" && (
        <div className="bg-cs-surface border border-cs-border rounded-2xl p-6 space-y-4 overflow-x-auto">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-cs-heading">My Appointments</h2>
            <Link href="/doctors" className="cs-btn-primary px-4 py-2 text-xs">+ Book New</Link>
          </div>
          <table className="w-full text-left text-xs min-w-[720px]">
            <thead className="border-b border-cs-border text-cs-muted uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 pr-3">Specialist</th>
                <th className="py-3 pr-3">Schedule</th>
                <th className="py-3 pr-3">Mode</th>
                <th className="py-3 pr-3">Fee</th>
                <th className="py-3 pr-3">Payment</th>
                <th className="py-3 pr-3">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cs-border">
              {appointments.map((a) => (
                <tr key={a._id} className="hover:bg-cs-bg/60">
                  <td className="py-3.5 pr-3">
                    <p className="font-bold text-cs-heading">{a.doctorName}</p>
                    <p className="text-cs-muted">{a.departmentName}</p>
                  </td>
                  <td className="py-3.5 pr-3">{formatDisplayDate(a.appointmentDate)} • {a.startTime}</td>
                  <td className="py-3.5 pr-3">{a.consultationMode}</td>
                  <td className="py-3.5 pr-3 font-bold text-cs-heading">{formatCurrency(a.consultationFee)}</td>
                  <td className="py-3.5 pr-3"><StatusBadge status={a.paymentStatus} /></td>
                  <td className="py-3.5 pr-3"><StatusBadge status={a.appointmentStatus} /></td>
                  <td className="py-3.5 text-right space-x-2 whitespace-nowrap">
                    {String(a.paymentStatus).toLowerCase() !== "paid" && a.appointmentStatus !== "Cancelled" && (
                      <button type="button" onClick={() => handlePayNow(a._id)} className="px-3 py-1 rounded-full bg-[#0b4f4a] text-white font-bold">
                        Pay (Stripe)
                      </button>
                    )}
                    {["Pending", "Confirmed"].includes(a.appointmentStatus) && (
                      <button type="button" onClick={() => handleCancel(a._id)} className="px-3 py-1 rounded-full bg-cs-danger-soft text-cs-danger font-bold inline-flex items-center gap-1">
                        <XCircle className="w-3 h-3" /> Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {appointments.length === 0 && <p className="text-sm text-cs-muted py-6 text-center">No appointments yet.</p>}
        </div>
      )}

      {tab === "payments" && (
        <div className="bg-cs-surface border border-cs-border rounded-2xl p-6 space-y-4 overflow-x-auto">
          <h2 className="text-base font-bold text-cs-heading">Billing & Payment History</h2>
          <table className="w-full text-left text-xs min-w-[680px]">
            <thead className="border-b border-cs-border text-cs-muted uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 pr-3">Reference</th>
                <th className="py-3 pr-3">Doctor</th>
                <th className="py-3 pr-3">Amount</th>
                <th className="py-3 pr-3">Status</th>
                <th className="py-3 pr-3">Date</th>
                <th className="py-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cs-border">
              {payments.map((p) => (
                <tr key={p._id} className="hover:bg-cs-bg/60">
                  <td className="py-3.5 pr-3 font-mono font-bold text-cs-heading">{p.transactionId}</td>
                  <td className="py-3.5 pr-3">{p.doctorName}</td>
                  <td className="py-3.5 pr-3 font-bold">{formatCurrency(p.amount)}</td>
                  <td className="py-3.5 pr-3"><StatusBadge status={p.paymentStatus} /></td>
                  <td className="py-3.5 pr-3">{formatDisplayDate(p.createdAt)}</td>
                  <td className="py-3.5 text-right">
                    <button type="button" onClick={() => setSelectedInvoice(p)} className="px-3 py-1 rounded-full border border-cs-border hover:bg-cs-mint-tint text-cs-primary font-bold inline-flex items-center gap-1">
                      <Printer className="w-3 h-3" /> Invoice
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {payments.length === 0 && <p className="text-sm text-cs-muted py-6 text-center">No payment transactions yet.</p>}
        </div>
      )}

      {tab === "prescriptions" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {prescriptions.length === 0 ? (
            <div className="md:col-span-2 bg-cs-surface border border-cs-border rounded-2xl p-10 text-center text-sm text-cs-muted">
              No prescriptions issued yet.
            </div>
          ) : (
            prescriptions.map((rx) => (
              <div key={rx._id} className="bg-cs-surface border border-cs-border rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-cs-heading">{rx.doctorName}</p>
                    <p className="text-xs text-cs-muted">{rx.departmentName} • Reg: {rx.registrationNumber}</p>
                  </div>
                  <span className="text-[11px] text-cs-muted">{formatDisplayDate(rx.prescribedAt)}</span>
                </div>
                <p className="text-xs text-cs-body"><strong>Diagnosis:</strong> {rx.diagnosis}</p>
                <button type="button" onClick={() => setSelectedRx(rx)} className="cs-btn-outline px-4 py-2 text-xs">
                  <Printer className="w-3.5 h-3.5" /> View / Print Prescription
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "saved" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedDoctors.length === 0 ? (
            <div className="sm:col-span-2 lg:col-span-3 bg-cs-surface border border-cs-border rounded-2xl p-10 text-center text-sm text-cs-muted">
              You have no saved specialists yet.
            </div>
          ) : (
            savedDoctors.map((doc) => (
              <div key={doc._id} className="bg-cs-surface border border-cs-border rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-cs-heading">{doc.fullName}</p>
                    <p className="text-xs text-cs-primary">{doc.specialization}</p>
                  </div>
                  <button type="button" onClick={() => handleRemoveSaved(doc._id)} className="p-2 rounded-lg text-cs-danger hover:bg-cs-danger-soft" aria-label="Remove saved doctor">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-cs-border">
                  <span className="font-bold text-cs-heading">{formatCurrency(doc.consultationFee)}</span>
                  <Link href={`/booking/${doc._id}`} className="font-bold text-cs-primary hover:underline">Book Now →</Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {selectedRx && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-cs-surface rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto border border-cs-border">
            <div className="flex items-center justify-between border-b border-cs-border pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-cs-heading">CareSync Digital Prescription</h3>
                <p className="text-xs text-cs-muted">{selectedRx.doctorName} • Reg: {selectedRx.registrationNumber}</p>
              </div>
              <button onClick={() => setSelectedRx(null)} className="p-1 text-cs-muted"><X className="w-5 h-5" /></button>
            </div>
            <div className="text-xs space-y-1">
              <p><strong>Patient:</strong> {selectedRx.patientName}</p>
              <p><strong>Date:</strong> {formatDisplayDate(selectedRx.prescribedAt)}</p>
              <p><strong>Diagnosis:</strong> {selectedRx.diagnosis}</p>
            </div>
            <div className="border border-cs-border rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-cs-surface-muted text-cs-heading">
                  <tr>
                    <th className="p-2.5">Medicine</th>
                    <th className="p-2.5">Dosage</th>
                    <th className="p-2.5">Frequency</th>
                    <th className="p-2.5">Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cs-border">
                  {(selectedRx.medicines || []).map((m, i) => (
                    <tr key={i}>
                      <td className="p-2.5 font-semibold">{m.name}</td>
                      <td className="p-2.5">{m.dosage}</td>
                      <td className="p-2.5">{m.frequency}</td>
                      <td className="p-2.5">{m.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {selectedRx.advice && <p className="text-xs text-cs-body"><strong>Advice:</strong> {selectedRx.advice}</p>}
            {selectedRx.followUpDate && <p className="text-xs text-cs-primary font-semibold">Follow-up: {formatDisplayDate(selectedRx.followUpDate)}</p>}
            <button onClick={() => window.print()} className="cs-btn-primary w-full py-2.5 text-xs print:hidden">
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
          </div>
        </div>
      )}

      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-cs-surface rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-cs-border">
            <div className="flex items-center justify-between border-b border-cs-border pb-3">
              <h3 className="text-lg font-extrabold text-cs-heading">Consultation Invoice</h3>
              <button onClick={() => setSelectedInvoice(null)} className="p-1 text-cs-muted"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-cs-muted">Transaction Ref</span><span className="font-mono font-bold">{selectedInvoice.transactionId}</span></div>
              <div className="flex justify-between"><span className="text-cs-muted">Patient</span><span className="font-semibold">{selectedInvoice.patientName}</span></div>
              <div className="flex justify-between"><span className="text-cs-muted">Doctor</span><span className="font-semibold">{selectedInvoice.doctorName}</span></div>
              <div className="flex justify-between"><span className="text-cs-muted">Date</span><span>{formatDisplayDate(selectedInvoice.createdAt)}</span></div>
              <div className="flex justify-between"><span className="text-cs-muted">Status</span><StatusBadge status={selectedInvoice.paymentStatus} /></div>
              <div className="flex justify-between pt-2 border-t border-cs-border text-sm font-extrabold">
                <span>Total Amount</span>
                <span className="text-cs-primary">{formatCurrency(selectedInvoice.amount, selectedInvoice.currency)}</span>
              </div>
            </div>
            <button onClick={() => window.print()} className="cs-btn-primary w-full py-2.5 text-xs print:hidden">
              <Printer className="w-3.5 h-3.5" /> Print / Download PDF
            </button>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function PatientDashboardPage() {
  return (
    <AuthGuard allowedRoles={["user", "admin"]}>
      <PatientDashboardContent />
    </AuthGuard>
  );
}
