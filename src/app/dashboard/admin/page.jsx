"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import {
  LayoutGrid,
  ShieldCheck,
  Users,
  Layers,
  Calendar,
  CreditCard,
  MessageSquare,
  Wallet,
  Clock,
  Check,
  X,
  Trash2,
  Activity,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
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

function AdminDashboardContent() {
  const [tab, setTab] = useState("overview");
  const [analytics, setAnalytics] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [deptForm, setDeptForm] = useState({ name: "", description: "", icon: "Stethoscope" });

  const loadAll = useCallback(async () => {
    const [an, dr, us, dp, ap, py, tk] = await Promise.allSettled([
      apiClient.get("/analytics/admin", { auth: true }),
      apiClient.get("/admin/doctors", { auth: true }),
      apiClient.get("/admin/users", { auth: true }),
      apiClient.get("/departments"),
      apiClient.get("/admin/appointments", { auth: true }),
      apiClient.get("/admin/payments", { auth: true }),
      apiClient.get("/admin/support-tickets", { auth: true }),
    ]);
    if (an.status === "fulfilled") setAnalytics(an.value?.data || null);
    if (dr.status === "fulfilled") setDoctors(dr.value?.data?.doctors || []);
    if (us.status === "fulfilled") setUsers(us.value?.data?.users || []);
    if (dp.status === "fulfilled") setDepartments(dp.value?.data?.departments || []);
    if (ap.status === "fulfilled") setAppointments(ap.value?.data?.appointments || []);
    if (py.status === "fulfilled") setPayments(py.value?.data?.payments || []);
    if (tk.status === "fulfilled") setTickets(tk.value?.data?.tickets || []);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadAll();
    }, 0);
    return () => clearTimeout(t);
  }, [loadAll]);

  const handleVerifyDoctor = async (id, verificationStatus) => {
    const rejectionReason =
      verificationStatus === "rejected" ? "Credentials require additional verification." : "";
    try {
      await apiClient.patch(`/admin/doctors/${id}/verify`, { verificationStatus, rejectionReason }, { auth: true });
      toast.success(`Doctor marked as ${verificationStatus}.`);
      loadAll();
    } catch (err) {
      toast.error(err.message || "Update failed.");
    }
  };

  const handleUserRole = async (id, role) => {
    try {
      await apiClient.patch(`/admin/users/${id}/role`, { role }, { auth: true });
      toast.success("Role updated.");
      loadAll();
    } catch (err) {
      toast.error(err.message || "Failed to update role.");
    }
  };

  const handleUserStatus = async (id, status) => {
    try {
      await apiClient.patch(`/admin/users/${id}/status`, { status }, { auth: true });
      toast.success(`User ${status}.`);
      loadAll();
    } catch (err) {
      toast.error(err.message || "Failed to update status.");
    }
  };

  const handleCreateDept = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post("/departments", deptForm, { auth: true });
      toast.success("Department created!");
      setDeptForm({ name: "", description: "", icon: "Stethoscope" });
      loadAll();
    } catch (err) {
      toast.error(err.message || "Could not create department.");
    }
  };

  const handleDeleteDept = async (id) => {
    try {
      await apiClient.delete(`/departments/${id}`, { auth: true });
      toast.success("Department deleted.");
      loadAll();
    } catch (err) {
      toast.error(err.message || "Cannot delete department.");
    }
  };

  const handleTicketStatus = async (id, status) => {
    try {
      await apiClient.patch(`/admin/support-tickets/${id}`, { status }, { auth: true });
      toast.success("Ticket updated.");
      loadAll();
    } catch (err) {
      toast.error(err.message || "Could not update ticket.");
    }
  };

  const summary = analytics?.summary || {};
  const bookingsChart = analytics?.monthlyBookings || [];
  const topSpecialties = analytics?.topSpecialties || [];
  const recentActivity = analytics?.recentActivity || [];
  const pendingDocs = doctors.filter((d) => d.verificationStatus === "pending");

  const navSections = [
    {
      label: "Operations",
      items: [
        { id: "overview", label: "Command Center", icon: LayoutGrid },
        { id: "doctors", label: "Verifications", icon: ShieldCheck, badge: pendingDocs.length },
        { id: "appointments", label: "Appointments", icon: Calendar },
      ],
    },
    {
      label: "Directory & Billing",
      items: [
        { id: "users", label: "Users & Roles", icon: Users },
        { id: "departments", label: "Departments", icon: Layers },
        { id: "payments", label: "Transactions", icon: CreditCard },
        { id: "tickets", label: "Support Tickets", icon: MessageSquare, badge: tickets.filter((t) => t.status === "Open").length },
      ],
    },
  ];

  return (
    <DashboardShell
      roleLabel="Admin"
      title="Healthcare Operations Center"
      subtitle="Oversee doctor verification, user access, specialty directory, and verified platform revenue."
      navSections={navSections}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === "overview" && (
        <div className="space-y-6">
          {/* Operations KPI Ribbon */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: "Total Users", value: summary.totalUsers ?? 0, icon: Users, tone: "bg-cs-info-soft text-cs-info" },
              { label: "Verified Doctors", value: summary.verifiedDoctors ?? 0, icon: ShieldCheck, tone: "bg-cs-mint-tint text-cs-primary" },
              { label: "Pending Review", value: summary.pendingDoctors ?? 0, icon: Clock, tone: "bg-cs-warning-soft text-cs-warning" },
              { label: "Appointments", value: summary.totalAppointments ?? 0, icon: Calendar, tone: "bg-teal-500/15 text-teal-700" },
              { label: "Verified Revenue", value: formatCurrency(summary.totalRevenue ?? 0), icon: Wallet, tone: "bg-cs-success-soft text-cs-success" },
            ].map((k) => (
              <div key={k.label} className="bg-cs-surface border border-cs-border rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-cs-muted">{k.label}</span>
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${k.tone}`}>
                    <k.icon className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="text-2xl font-extrabold text-cs-heading tracking-tight">{k.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-cs-surface border border-cs-border rounded-2xl p-6 space-y-4">
              <h2 className="text-sm font-bold text-cs-heading">Monthly Booking Volume</h2>
              <div className="h-64">
                {bookingsChart.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-cs-muted">No booking data yet.</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bookingsChart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#dceae7" />
                      <XAxis dataKey="month" fontSize={11} />
                      <YAxis fontSize={11} />
                      <Tooltip />
                      <Bar dataKey="bookings" fill="#0b4f4a" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 bg-cs-surface border border-cs-border rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-cs-heading">Pending Doctor Verifications</h2>
                <button onClick={() => setTab("doctors")} className="text-xs font-bold text-cs-primary hover:underline">View All</button>
              </div>
              {pendingDocs.length === 0 ? (
                <p className="text-xs text-cs-muted py-8 text-center">All applications reviewed.</p>
              ) : (
                <div className="space-y-3">
                  {pendingDocs.slice(0, 4).map((d) => (
                    <div key={d._id} className="rounded-xl border border-cs-border bg-cs-bg p-3.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-cs-heading truncate">{d.fullName}</p>
                        <p className="text-[11px] text-cs-muted truncate">{d.departmentName} • {d.registrationNumber}</p>
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        <button onClick={() => handleVerifyDoctor(d._id, "verified")} className="px-2.5 py-1 rounded-full bg-cs-success text-white text-[11px] font-bold">Approve</button>
                        <button onClick={() => handleVerifyDoctor(d._id, "rejected")} className="px-2.5 py-1 rounded-full bg-cs-danger text-white text-[11px] font-bold">Reject</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 bg-cs-surface border border-cs-border rounded-2xl p-6 space-y-4">
              <h2 className="text-sm font-bold text-cs-heading">Top Specialties</h2>
              {topSpecialties.length === 0 ? (
                <p className="text-xs text-cs-muted">No verified specialties yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {topSpecialties.map((s) => (
                    <div key={s.department} className="flex items-center justify-between text-xs py-1.5 border-b border-cs-border last:border-0">
                      <span className="font-semibold text-cs-heading">{s.department}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-cs-mint-tint text-cs-primary font-bold">{s.doctors} doctor{s.doctors === 1 ? "" : "s"}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-cs-surface border border-cs-border rounded-2xl p-6 space-y-4">
              <h2 className="text-sm font-bold text-cs-heading flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-cs-primary" /> Recent Platform Activity
              </h2>
              {recentActivity.length === 0 ? (
                <p className="text-xs text-cs-muted">No recent bookings recorded.</p>
              ) : (
                <div className="divide-y divide-cs-border">
                  {recentActivity.map((act) => (
                    <div key={act._id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <p className="text-cs-body">
                        <strong className="text-cs-heading">{act.patientName}</strong> booked{" "}
                        <strong className="text-cs-heading">{act.doctorName}</strong>
                      </p>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={act.paymentStatus} />
                        <StatusBadge status={act.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === "doctors" && (
        <div className="bg-cs-surface border border-cs-border rounded-2xl p-6 overflow-x-auto">
          <h2 className="text-base font-bold text-cs-heading mb-4">Doctor Verification Queue ({doctors.length})</h2>
          <table className="w-full text-left text-xs min-w-[740px]">
            <thead className="border-b border-cs-border text-cs-muted uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-2.5">Doctor</th>
                <th className="py-2.5">Department</th>
                <th className="py-2.5">Reg. No.</th>
                <th className="py-2.5">Fee</th>
                <th className="py-2.5">Status</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cs-border">
              {doctors.map((d) => (
                <tr key={d._id}>
                  <td className="py-3">
                    <p className="font-bold text-cs-heading">{d.fullName}</p>
                    <p className="text-cs-muted">{d.email}</p>
                  </td>
                  <td className="py-3">{d.departmentName}</td>
                  <td className="py-3 font-mono">{d.registrationNumber}</td>
                  <td className="py-3 font-bold">{formatCurrency(d.consultationFee)}</td>
                  <td className="py-3"><StatusBadge status={d.verificationStatus} /></td>
                  <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                    <button onClick={() => handleVerifyDoctor(d._id, "verified")} className="px-2.5 py-1 rounded-full bg-cs-success-soft text-cs-success font-bold inline-flex items-center gap-1"><Check className="w-3 h-3" /> Approve</button>
                    <button onClick={() => handleVerifyDoctor(d._id, "rejected")} className="px-2.5 py-1 rounded-full bg-cs-danger-soft text-cs-danger font-bold inline-flex items-center gap-1"><X className="w-3 h-3" /> Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "users" && (
        <div className="bg-cs-surface border border-cs-border rounded-2xl p-6 overflow-x-auto">
          <h2 className="text-base font-bold text-cs-heading mb-4">User Management ({users.length})</h2>
          <table className="w-full text-left text-xs min-w-[680px]">
            <thead className="border-b border-cs-border text-cs-muted uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-2.5">Name</th>
                <th className="py-2.5">Email</th>
                <th className="py-2.5">Role</th>
                <th className="py-2.5">Status</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cs-border">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-3 font-bold text-cs-heading">{u.name}</td>
                  <td className="py-3">{u.email}</td>
                  <td className="py-3">
                    <select value={u.role} onChange={(e) => handleUserRole(u._id, e.target.value)} className="rounded-lg border border-cs-border bg-cs-bg px-2 py-1 text-xs">
                      <option value="user">user</option>
                      <option value="operator">operator</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="py-3"><StatusBadge status={u.status} /></td>
                  <td className="py-3 text-right">
                    <button onClick={() => handleUserStatus(u._id, u.status === "suspended" ? "active" : "suspended")} className={`px-3 py-1 rounded-full font-bold ${u.status === "suspended" ? "bg-cs-success-soft text-cs-success" : "bg-cs-danger-soft text-cs-danger"}`}>
                      {u.status === "suspended" ? "Reactivate" : "Suspend"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "departments" && (
        <div className="space-y-5">
          <form onSubmit={handleCreateDept} className="bg-cs-surface border border-cs-border rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input required placeholder="Department name" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} className="rounded-xl border border-cs-border bg-cs-bg px-3 py-2 text-xs" />
            <input required placeholder="Short description" value={deptForm.description} onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })} className="sm:col-span-2 rounded-xl border border-cs-border bg-cs-bg px-3 py-2 text-xs" />
            <button type="submit" className="cs-btn-primary py-2 text-xs">+ Add Department</button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map((d) => (
              <div key={d._id} className="bg-cs-surface border border-cs-border rounded-2xl p-5 flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-cs-heading">{d.name}</h3>
                  <p className="text-xs text-cs-muted mt-1">{d.description}</p>
                  <p className="text-[11px] font-bold text-cs-primary mt-2">{d.doctorCount || 0} Doctors</p>
                </div>
                <button onClick={() => handleDeleteDept(d._id)} className="p-1.5 rounded-lg text-cs-danger hover:bg-cs-danger-soft">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "appointments" && (
        <div className="bg-cs-surface border border-cs-border rounded-2xl p-6 overflow-x-auto">
          <h2 className="text-base font-bold text-cs-heading mb-4">All Appointments ({appointments.length})</h2>
          <table className="w-full text-left text-xs min-w-[700px]">
            <thead className="border-b border-cs-border text-cs-muted uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-2.5">Patient</th>
                <th className="py-2.5">Doctor</th>
                <th className="py-2.5">Schedule</th>
                <th className="py-2.5">Fee</th>
                <th className="py-2.5">Payment</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cs-border">
              {appointments.map((a) => (
                <tr key={a._id}>
                  <td className="py-3 font-semibold">{a.patientName}</td>
                  <td className="py-3">{a.doctorName}</td>
                  <td className="py-3">{formatDisplayDate(a.appointmentDate)} • {a.startTime}</td>
                  <td className="py-3 font-bold">{formatCurrency(a.consultationFee)}</td>
                  <td className="py-3"><StatusBadge status={a.paymentStatus} /></td>
                  <td className="py-3"><StatusBadge status={a.appointmentStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "payments" && (
        <div className="bg-cs-surface border border-cs-border rounded-2xl p-6 overflow-x-auto">
          <h2 className="text-base font-bold text-cs-heading mb-4">Transactions Audit ({payments.length})</h2>
          <table className="w-full text-left text-xs min-w-[680px]">
            <thead className="border-b border-cs-border text-cs-muted uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-2.5">Reference</th>
                <th className="py-2.5">Patient</th>
                <th className="py-2.5">Doctor</th>
                <th className="py-2.5">Amount</th>
                <th className="py-2.5">Status</th>
                <th className="py-2.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cs-border">
              {payments.map((p) => (
                <tr key={p._id}>
                  <td className="py-3 font-mono font-bold">{p.transactionId}</td>
                  <td className="py-3">{p.patientName}</td>
                  <td className="py-3">{p.doctorName}</td>
                  <td className="py-3 font-bold">{formatCurrency(p.amount)}</td>
                  <td className="py-3"><StatusBadge status={p.paymentStatus} /></td>
                  <td className="py-3">{formatDisplayDate(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "tickets" && (
        <div className="space-y-4">
          <h2 className="text-base font-bold text-cs-heading">Support Tickets ({tickets.length})</h2>
          {tickets.length === 0 ? (
            <div className="bg-cs-surface border border-cs-border rounded-2xl p-8 text-center text-sm text-cs-muted">No support tickets submitted yet.</div>
          ) : (
            tickets.map((t) => (
              <div key={t._id} className="bg-cs-surface border border-cs-border rounded-2xl p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-cs-heading">{t.subject}</p>
                    <p className="text-xs text-cs-muted">{t.name} ({t.email}) • {formatDisplayDate(t.createdAt)}</p>
                  </div>
                  <select value={t.status} onChange={(e) => handleTicketStatus(t._id, e.target.value)} className="rounded-lg border border-cs-border bg-cs-bg px-2.5 py-1 text-xs font-semibold">
                    <option value="Open">Open</option>
                    <option value="In-Review">In-Review</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
                <p className="text-xs text-cs-body">{t.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </DashboardShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <AdminDashboardContent />
    </AuthGuard>
  );
}
