"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Activity,
  CalendarClock,
  Users,
  BarChart3,
  Plus,
  Trash2,
  FileText,
  X,
  Star,
  Wallet,
  CheckCircle2,
  Clock,
  Video,
  MapPin,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiClient } from "@/lib/api-client";
import { formatCurrency, formatDisplayDate } from "@/lib/utils";

function OperatorDashboardContent() {
  const [tab, setTab] = useState("overview");
  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [slotForm, setSlotForm] = useState(() => ({
    date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    startTime: "10:00",
    endTime: "10:30",
    consultationFee: 1200,
    consultationMode: "Online",
  }));
  const [rxModalApt, setRxModalApt] = useState(null);
  const [rxForm, setRxForm] = useState({
    diagnosis: "",
    advice: "",
    followUpDate: "",
    medicines: [{ name: "", dosage: "", frequency: "", duration: "" }],
  });

  const loadAll = useCallback(async () => {
    const [dRes, sRes, aRes, anRes] = await Promise.allSettled([
      apiClient.get("/doctors/me", { auth: true }),
      apiClient.get("/slots/me", { auth: true }),
      apiClient.get("/appointments/operator", { auth: true }),
      apiClient.get("/analytics/operator", { auth: true }),
    ]);
    if (dRes.status === "fulfilled") {
      const doc = dRes.value?.data?.doctor || null;
      setDoctor(doc);
      if (doc?.consultationFee) {
        setSlotForm((prev) => ({ ...prev, consultationFee: doc.consultationFee }));
      }
    }
    if (sRes.status === "fulfilled") setSlots(sRes.value?.data?.slots || []);
    if (aRes.status === "fulfilled") setAppointments(aRes.value?.data?.appointments || []);
    if (anRes.status === "fulfilled") setAnalytics(anRes.value?.data || null);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadAll();
    }, 0);
    return () => clearTimeout(t);
  }, [loadAll]);

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post("/slots", slotForm, { auth: true });
      toast.success("Consultation slot added!");
      loadAll();
    } catch (err) {
      toast.error(err.message || "Could not create slot.");
    }
  };

  const handleDeleteSlot = async (id) => {
    try {
      await apiClient.delete(`/slots/${id}`, { auth: true });
      toast.success("Slot removed.");
      loadAll();
    } catch (err) {
      toast.error(err.message || "Cannot delete booked slot.");
    }
  };

  const handleUpdateApt = async (id, patch) => {
    try {
      await apiClient.patch(`/appointments/${id}/status`, patch, { auth: true });
      toast.success("Appointment status updated.");
      loadAll();
    } catch (err) {
      toast.error(err.message || "Update failed.");
    }
  };

  const handleIssueRx = async (e) => {
    e.preventDefault();
    if (!rxModalApt) return;
    try {
      await apiClient.post(
        "/prescriptions",
        {
          appointmentId: rxModalApt._id,
          diagnosis: rxForm.diagnosis,
          advice: rxForm.advice,
          followUpDate: rxForm.followUpDate,
          medicines: rxForm.medicines.filter((m) => m.name.trim()),
        },
        { auth: true }
      );
      toast.success("Digital prescription issued!");
      setRxModalApt(null);
      setRxForm({
        diagnosis: "",
        advice: "",
        followUpDate: "",
        medicines: [{ name: "", dosage: "", frequency: "", duration: "" }],
      });
    } catch (err) {
      toast.error(err.message || "Could not issue prescription.");
    }
  };

  const summary = analytics?.summary || {};
  const monthlyData = analytics?.monthlyVolume || [];
  const activeQueue = appointments.filter((a) =>
    ["Pending", "Confirmed", "In-Progress"].includes(a.appointmentStatus)
  );

  const navSections = [
    {
      label: "Clinical Workbench",
      items: [
        { id: "overview", label: "Practice Overview", icon: Activity },
        { id: "queue", label: "Patient Queue", icon: Users, badge: activeQueue.length },
      ],
    },
    {
      label: "Schedule & Metrics",
      items: [
        { id: "slots", label: "Manage Slots", icon: CalendarClock },
        { id: "analytics", label: "Earnings & Analytics", icon: BarChart3 },
      ],
    },
  ];

  return (
    <DashboardShell
      roleLabel="Doctor"
      title={doctor?.fullName ? `${doctor.fullName}` : "Clinical Practice Workbench"}
      subtitle={doctor ? `${doctor.specialization} • ${doctor.departmentName} • Reg: ${doctor.registrationNumber}` : "Manage your patient queue, consultation schedule, prescriptions, and earnings."}
      navSections={navSections}
      activeTab={tab}
      onTabChange={setTab}
      headerAction={
        <button type="button" onClick={() => setTab("slots")} className="cs-btn-primary px-4 py-2 text-xs">
          <Plus className="w-3.5 h-3.5" /> Add Slot
        </button>
      }
    >
      {!doctor && (
        <div className="rounded-2xl bg-cs-warning-soft border border-cs-warning/30 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-cs-heading">
          <span>Complete your medical credentials so administrators can verify your specialist profile.</span>
          <Link href="/profile" className="cs-btn-primary px-4 py-2 text-xs">Complete Doctor Profile</Link>
        </div>
      )}

      {doctor && doctor.verificationStatus !== "verified" && (
        <div className="rounded-2xl bg-cs-warning-soft border border-cs-warning/30 p-4 flex items-center justify-between text-xs text-cs-heading">
          <span>Verification Status: <strong className="capitalize">{doctor.verificationStatus}</strong></span>
          <StatusBadge status={doctor.verificationStatus} />
        </div>
      )}

      {tab === "overview" && (
        <div className="space-y-6">
          {/* Clinical Practice Metrics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: "Today's Visits", value: summary.todayAppointments ?? 0, icon: Clock, tone: "bg-cs-mint-tint text-cs-primary" },
              { label: "Upcoming", value: summary.upcomingAppointments ?? 0, icon: CalendarClock, tone: "bg-cs-info-soft text-cs-info" },
              { label: "Completed", value: summary.completedConsultations ?? 0, icon: CheckCircle2, tone: "bg-cs-success-soft text-cs-success" },
              { label: "Verified Earnings", value: formatCurrency(summary.totalRevenue ?? 0), icon: Wallet, tone: "bg-emerald-500/15 text-emerald-600" },
              { label: "Patient Rating", value: Number(summary.averageRating ?? 0).toFixed(1), icon: Star, tone: "bg-cs-amber-soft text-cs-amber" },
            ].map((k) => (
              <div key={k.label} className="bg-cs-surface border border-cs-border rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-cs-muted">{k.label}</span>
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${k.tone}`}>
                    <k.icon className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="text-2xl font-extrabold text-cs-heading">{k.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Live Patient Queue Card */}
            <div className="lg:col-span-5 bg-cs-surface border border-cs-border rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-cs-heading">Active Patient Queue</h2>
                <button type="button" onClick={() => setTab("queue")} className="text-xs font-bold text-cs-primary hover:underline">Open Queue →</button>
              </div>
              {activeQueue.length === 0 ? (
                <p className="text-xs text-cs-muted py-10 text-center">No active patients in your queue right now.</p>
              ) : (
                <div className="space-y-2.5">
                  {activeQueue.slice(0, 5).map((a) => (
                    <div key={a._id} className="rounded-xl border border-cs-border bg-cs-bg p-3.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-cs-heading truncate">{a.patientName}</p>
                        <p className="text-[11px] text-cs-muted inline-flex items-center gap-1.5 mt-0.5">
                          {a.consultationMode === "Online" ? <Video className="w-3 h-3 text-cs-primary" /> : <MapPin className="w-3 h-3 text-cs-primary" />}
                          {formatDisplayDate(a.appointmentDate, "MMM dd")} • {a.startTime}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRxModalApt(a)}
                        className="px-2.5 py-1 rounded-lg bg-cs-mint-tint text-cs-primary text-[11px] font-bold shrink-0"
                      >
                        Write Rx
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Consultation Trend Chart */}
            <div className="lg:col-span-7 bg-cs-surface border border-cs-border rounded-2xl p-5 space-y-4">
              <h2 className="text-sm font-bold text-cs-heading">Consultation & Earnings Trend</h2>
              <div className="h-64 w-full">
                {monthlyData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-cs-muted">No consultation analytics recorded yet.</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#dceae7" />
                      <XAxis dataKey="month" fontSize={11} />
                      <YAxis fontSize={11} />
                      <Tooltip />
                      <Area type="monotone" dataKey="revenue" name="Revenue (BDT)" stroke="#0b4f4a" fill="#e3f3f0" strokeWidth={2.5} />
                      <Area type="monotone" dataKey="appointments" name="Appointments" stroke="#14b8a6" fill="rgba(20,184,166,0.1)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "analytics" && (
        <div className="bg-cs-surface border border-cs-border rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-cs-heading">MongoDB Aggregation Analytics</h2>
              <p className="text-xs text-cs-muted">Calculated server-side via $match, $group & $project from verified payments.</p>
            </div>
            <span className="text-lg font-extrabold text-cs-primary">{formatCurrency(summary.totalRevenue ?? 0)}</span>
          </div>
          <div className="h-80 w-full">
            {monthlyData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-cs-muted">No earnings history yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dceae7" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Area type="monotone" dataKey="revenue" name="Revenue (BDT)" stroke="#0b4f4a" fill="#e3f3f0" strokeWidth={2.5} />
                  <Area type="monotone" dataKey="appointments" name="Appointments" stroke="#d99b26" fill="rgba(217,155,38,0.12)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}

      {tab === "slots" && (
        <div className="space-y-5">
          <form onSubmit={handleCreateSlot} className="bg-cs-surface border border-cs-border rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-cs-heading flex items-center gap-2">
              <Plus className="w-4 h-4 text-cs-primary" /> Create Consultation Slot
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input type="date" required value={slotForm.date} onChange={(e) => setSlotForm({ ...slotForm, date: e.target.value })} className="rounded-xl border border-cs-border bg-cs-bg px-3 py-2 text-xs" />
              <input type="time" required value={slotForm.startTime} onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })} className="rounded-xl border border-cs-border bg-cs-bg px-3 py-2 text-xs" />
              <input type="time" required value={slotForm.endTime} onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })} className="rounded-xl border border-cs-border bg-cs-bg px-3 py-2 text-xs" />
              <input type="number" min="0" required value={slotForm.consultationFee} onChange={(e) => setSlotForm({ ...slotForm, consultationFee: Number(e.target.value) })} placeholder="Fee (BDT)" className="rounded-xl border border-cs-border bg-cs-bg px-3 py-2 text-xs" />
              <select value={slotForm.consultationMode} onChange={(e) => setSlotForm({ ...slotForm, consultationMode: e.target.value })} className="rounded-xl border border-cs-border bg-cs-bg px-3 py-2 text-xs">
                <option value="Online">Online</option>
                <option value="In-Person">In-Person</option>
              </select>
            </div>
            <button type="submit" className="cs-btn-primary px-5 py-2.5 text-xs">Publish Slot</button>
          </form>

          <div className="bg-cs-surface border border-cs-border rounded-2xl p-6 overflow-x-auto">
            <h3 className="text-sm font-bold text-cs-heading mb-4">Published Slots ({slots.length})</h3>
            <table className="w-full text-left text-xs min-w-[600px]">
              <thead className="border-b border-cs-border text-cs-muted uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-2.5">Date</th>
                  <th className="py-2.5">Time</th>
                  <th className="py-2.5">Mode</th>
                  <th className="py-2.5">Fee</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cs-border">
                {slots.map((s) => (
                  <tr key={s._id}>
                    <td className="py-3 font-semibold">{formatDisplayDate(s.date)}</td>
                    <td className="py-3">{s.startTime} - {s.endTime}</td>
                    <td className="py-3">{s.consultationMode}</td>
                    <td className="py-3 font-bold">{formatCurrency(s.consultationFee)}</td>
                    <td className="py-3"><StatusBadge status={s.status} /></td>
                    <td className="py-3 text-right">
                      {s.status === "Available" && (
                        <button type="button" onClick={() => handleDeleteSlot(s._id)} className="p-1.5 rounded-lg text-cs-danger hover:bg-cs-danger-soft" aria-label="Delete slot">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "queue" && (
        <div className="bg-cs-surface border border-cs-border rounded-2xl p-6 overflow-x-auto">
          <h2 className="text-base font-bold text-cs-heading mb-4">Patient Queue ({appointments.length})</h2>
          <table className="w-full text-left text-xs min-w-[780px]">
            <thead className="border-b border-cs-border text-cs-muted uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 pr-3">Patient</th>
                <th className="py-3 pr-3">Schedule</th>
                <th className="py-3 pr-3">Symptoms</th>
                <th className="py-3 pr-3">Attendance</th>
                <th className="py-3 pr-3">Status</th>
                <th className="py-3 text-right">Prescription</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cs-border">
              {appointments.map((a) => (
                <tr key={a._id} className="hover:bg-cs-bg/60">
                  <td className="py-3 pr-3">
                    <p className="font-bold text-cs-heading">{a.patientName}</p>
                    <p className="text-cs-muted">{a.consultationMode}</p>
                  </td>
                  <td className="py-3 pr-3">{formatDisplayDate(a.appointmentDate)} • {a.startTime}</td>
                  <td className="py-3 pr-3 max-w-[200px] truncate">{a.symptoms}</td>
                  <td className="py-3 pr-3">
                    <select value={a.attendance || "Unmarked"} onChange={(e) => handleUpdateApt(a._id, { attendance: e.target.value })} className="rounded-lg border border-cs-border bg-cs-bg px-2 py-1 text-xs">
                      <option value="Unmarked">Unmarked</option>
                      <option value="Present">Present</option>
                      <option value="No-Show">No-Show</option>
                    </select>
                  </td>
                  <td className="py-3 pr-3">
                    <select value={a.appointmentStatus} onChange={(e) => handleUpdateApt(a._id, { appointmentStatus: e.target.value })} className="rounded-lg border border-cs-border bg-cs-bg px-2 py-1 text-xs">
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="In-Progress">In-Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="py-3 text-right">
                    <button type="button" onClick={() => setRxModalApt(a)} className="px-3 py-1 rounded-full bg-cs-mint-tint text-cs-primary font-bold inline-flex items-center gap-1">
                      <FileText className="w-3 h-3" /> Rx
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {appointments.length === 0 && <p className="text-sm text-cs-muted text-center py-6">No patient appointments yet.</p>}
        </div>
      )}

      {rxModalApt && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleIssueRx} className="bg-cs-surface rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl border border-cs-border max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-cs-border pb-3">
              <div>
                <h3 className="text-base font-extrabold text-cs-heading">Issue Digital Prescription</h3>
                <p className="text-xs text-cs-muted">Patient: {rxModalApt.patientName}</p>
              </div>
              <button type="button" onClick={() => setRxModalApt(null)} className="text-cs-muted"><X className="w-5 h-5" /></button>
            </div>
            <input required placeholder="Diagnosis" value={rxForm.diagnosis} onChange={(e) => setRxForm({ ...rxForm, diagnosis: e.target.value })} className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2 text-xs" />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-cs-heading">Medicines</p>
                <button type="button" onClick={() => setRxForm({ ...rxForm, medicines: [...rxForm.medicines, { name: "", dosage: "", frequency: "", duration: "" }] })} className="text-xs font-bold text-cs-primary">+ Add Row</button>
              </div>
              {rxForm.medicines.map((m, idx) => (
                <div key={idx} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <input required placeholder="Medicine" value={m.name} onChange={(e) => { const next = [...rxForm.medicines]; next[idx].name = e.target.value; setRxForm({ ...rxForm, medicines: next }); }} className="rounded-lg border border-cs-border bg-cs-bg px-2.5 py-1.5 text-xs" />
                  <input required placeholder="Dosage" value={m.dosage} onChange={(e) => { const next = [...rxForm.medicines]; next[idx].dosage = e.target.value; setRxForm({ ...rxForm, medicines: next }); }} className="rounded-lg border border-cs-border bg-cs-bg px-2.5 py-1.5 text-xs" />
                  <input required placeholder="Frequency" value={m.frequency} onChange={(e) => { const next = [...rxForm.medicines]; next[idx].frequency = e.target.value; setRxForm({ ...rxForm, medicines: next }); }} className="rounded-lg border border-cs-border bg-cs-bg px-2.5 py-1.5 text-xs" />
                  <input required placeholder="Duration" value={m.duration} onChange={(e) => { const next = [...rxForm.medicines]; next[idx].duration = e.target.value; setRxForm({ ...rxForm, medicines: next }); }} className="rounded-lg border border-cs-border bg-cs-bg px-2.5 py-1.5 text-xs" />
                </div>
              ))}
            </div>
            <textarea rows={2} placeholder="Advice / instructions" value={rxForm.advice} onChange={(e) => setRxForm({ ...rxForm, advice: e.target.value })} className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2 text-xs" />
            <input type="date" value={rxForm.followUpDate} onChange={(e) => setRxForm({ ...rxForm, followUpDate: e.target.value })} className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2 text-xs" />
            <button type="submit" className="cs-btn-primary w-full py-2.5 text-xs">Save & Issue Prescription</button>
          </form>
        </div>
      )}
    </DashboardShell>
  );
}

export default function OperatorDashboardPage() {
  return (
    <AuthGuard allowedRoles={["operator", "admin"]}>
      <OperatorDashboardContent />
    </AuthGuard>
  );
}
