"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { Upload, Save, Loader2, Stethoscope, ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/shared/PublicShell";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiClient } from "@/lib/api-client";
import { useSession } from "@/lib/auth-client";
import { getInitials } from "@/lib/utils";

function ProfileContent() {
  const { data: session } = useSession();
  const role = String(session?.user?.role || "user").toLowerCase();

  const [profile, setProfile] = useState({
    name: "",
    phone: "",
    bio: "",
    address: "",
    image: "",
  });
  const [departments, setDepartments] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [doctorStatus, setDoctorStatus] = useState(null);
  const [doctorForm, setDoctorForm] = useState({
    departmentId: "",
    specialization: "",
    qualifications: "",
    experienceYears: 1,
    registrationNumber: "",
    clinicId: "",
    location: "Dhaka",
    consultationFee: 1000,
    consultationModes: ["Online", "In-Person"],
    biography: "",
    licenseDocumentUrl: "",
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingDoc, setSavingDoc] = useState(false);

  useEffect(() => {
    apiClient
      .get("/profile/me", { auth: true })
      .then((res) => {
        const u = res?.data?.user || {};
        setProfile({
          name: u.name || "",
          phone: u.phone || "",
          bio: u.bio || "",
          address: u.address || "",
          image: u.image || "",
        });
      })
      .catch(() => {});

    if (role === "operator" || role === "admin") {
      Promise.allSettled([
        apiClient.get("/departments"),
        apiClient.get("/clinics"),
        apiClient.get("/doctors/me", { auth: true }),
      ]).then(([dRes, cRes, mRes]) => {
        if (dRes.status === "fulfilled") setDepartments(dRes.value?.data?.departments || []);
        if (cRes.status === "fulfilled") setClinics(cRes.value?.data?.clinics || []);
        if (mRes.status === "fulfilled" && mRes.value?.data?.doctor) {
          const doc = mRes.value.data.doctor;
          setDoctorStatus(doc.verificationStatus);
          setDoctorForm({
            departmentId: doc.departmentId || "",
            specialization: doc.specialization || "",
            qualifications: doc.qualifications || "",
            experienceYears: doc.experienceYears ?? 1,
            registrationNumber: doc.registrationNumber || "",
            clinicId: doc.clinicId || "",
            location: doc.location || "Dhaka",
            consultationFee: doc.consultationFee ?? 1000,
            consultationModes: doc.consultationModes || ["Online"],
            biography: doc.biography || "",
            licenseDocumentUrl: doc.licenseDocumentUrl || "",
          });
        }
      });
    }
  }, [role]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!key) {
      toast.error("ImgBB API key is not configured.");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`, {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!json?.success || !json?.data?.url) {
        throw new Error("Image upload failed.");
      }
      setProfile((prev) => ({ ...prev, image: json.data.url }));
      toast.success("Avatar uploaded! Click Save Profile to apply.");
    } catch (err) {
      toast.error(err.message || "Could not upload image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiClient.patch("/profile/me", profile, { auth: true });
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDoctorProfile = async (e) => {
    e.preventDefault();
    setSavingDoc(true);
    try {
      const res = await apiClient.post(
        "/doctors/profile",
        {
          ...doctorForm,
          fullName: profile.name || session?.user?.name,
          avatar: profile.image || session?.user?.image || "",
        },
        { auth: true }
      );
      setDoctorStatus(res?.data?.doctor?.verificationStatus || "pending");
      toast.success(res?.message || "Doctor profile submitted for verification!");
    } catch (err) {
      toast.error(err.message || "Could not save doctor profile.");
    } finally {
      setSavingDoc(false);
    }
  };

  const toggleMode = (m) => {
    setDoctorForm((prev) => {
      const exists = prev.consultationModes.includes(m);
      const next = exists
        ? prev.consultationModes.filter((x) => x !== m)
        : [...prev.consultationModes, m];
      return { ...prev, consultationModes: next.length ? next : prev.consultationModes };
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-cs-heading">Profile Settings</h1>
        <p className="text-sm text-cs-muted mt-1">
          Manage your account details, avatar, and professional credentials.
        </p>
      </div>

      {/* Personal Profile Card */}
      <form onSubmit={handleSaveProfile} className="cs-card-elevated p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          {profile.image ? (
            <img
              src={profile.image}
              alt="Avatar"
              className="w-24 h-24 rounded-full object-cover border-4 border-cs-mint-tint"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-[#0b4f4a] text-white text-2xl font-bold flex items-center justify-center">
              {getInitials(profile.name)}
            </div>
          )}
          <div className="space-y-2 text-center sm:text-left">
            <label className="cs-btn-outline px-4 py-2 text-xs cursor-pointer">
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              {uploading ? "Uploading..." : "Upload Avatar (ImgBB)"}
              <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" />
            </label>
            <p className="text-[11px] text-cs-muted">PNG, JPG up to 5MB.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-cs-heading">Full Name</label>
            <input
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2.5 text-sm text-cs-heading"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-cs-heading">Phone</label>
            <input
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              placeholder="+880 1..."
              className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2.5 text-sm text-cs-heading"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-cs-heading">Address</label>
          <input
            value={profile.address}
            onChange={(e) => setProfile({ ...profile, address: e.target.value })}
            className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2.5 text-sm text-cs-heading"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-cs-heading">Biography</label>
          <textarea
            rows={3}
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2.5 text-sm text-cs-heading"
          />
        </div>

        <button type="submit" disabled={saving} className="cs-btn-primary px-6 py-2.5 text-sm">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Profile
        </button>
      </form>

      {/* Doctor Credentials Form for Operator / Admin */}
      {(role === "operator" || role === "admin") && (
        <form onSubmit={handleSaveDoctorProfile} className="cs-card-elevated p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-cs-border">
            <h2 className="text-lg font-extrabold text-cs-heading flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-cs-primary" />
              Doctor Professional Profile
            </h2>
            {doctorStatus && <StatusBadge status={doctorStatus} />}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-cs-heading">Department</label>
              <select
                required
                value={doctorForm.departmentId}
                onChange={(e) => setDoctorForm({ ...doctorForm, departmentId: e.target.value })}
                className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2.5 text-sm text-cs-heading"
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-cs-heading">Specialization</label>
              <input
                required
                value={doctorForm.specialization}
                onChange={(e) => setDoctorForm({ ...doctorForm, specialization: e.target.value })}
                placeholder="e.g. Cardiologist"
                className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2.5 text-sm text-cs-heading"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-cs-heading">Qualifications</label>
              <input
                required
                value={doctorForm.qualifications}
                onChange={(e) => setDoctorForm({ ...doctorForm, qualifications: e.target.value })}
                placeholder="e.g. MBBS, FCPS"
                className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2.5 text-sm text-cs-heading"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-cs-heading">Registration Number (BMDC)</label>
              <input
                required
                value={doctorForm.registrationNumber}
                onChange={(e) => setDoctorForm({ ...doctorForm, registrationNumber: e.target.value })}
                className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2.5 text-sm text-cs-heading"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-cs-heading">Experience (Years)</label>
              <input
                type="number"
                min="0"
                required
                value={doctorForm.experienceYears}
                onChange={(e) => setDoctorForm({ ...doctorForm, experienceYears: Number(e.target.value) })}
                className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2.5 text-sm text-cs-heading"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-cs-heading">Consultation Fee (BDT)</label>
              <input
                type="number"
                min="0"
                required
                value={doctorForm.consultationFee}
                onChange={(e) => setDoctorForm({ ...doctorForm, consultationFee: Number(e.target.value) })}
                className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2.5 text-sm text-cs-heading"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-cs-heading">City / Location</label>
              <input
                required
                value={doctorForm.location}
                onChange={(e) => setDoctorForm({ ...doctorForm, location: e.target.value })}
                className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2.5 text-sm text-cs-heading"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-cs-heading">Clinic Affiliation</label>
              <select
                value={doctorForm.clinicId}
                onChange={(e) => setDoctorForm({ ...doctorForm, clinicId: e.target.value })}
                className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2.5 text-sm text-cs-heading"
              >
                <option value="">Independent / Select Clinic</option>
                {clinics.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-cs-heading">Consultation Modes</label>
            <div className="flex gap-3">
              {["Online", "In-Person"].map((m) => (
                <label key={m} className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={doctorForm.consultationModes.includes(m)}
                    onChange={() => toggleMode(m)}
                    className="accent-[#0b4f4a]"
                  />
                  {m}
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-cs-heading">License Document URL (Optional)</label>
            <input
              type="url"
              value={doctorForm.licenseDocumentUrl}
              onChange={(e) => setDoctorForm({ ...doctorForm, licenseDocumentUrl: e.target.value })}
              placeholder="https://..."
              className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2.5 text-sm text-cs-heading"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-cs-heading">Professional Biography</label>
            <textarea
              required
              minLength={10}
              rows={4}
              value={doctorForm.biography}
              onChange={(e) => setDoctorForm({ ...doctorForm, biography: e.target.value })}
              className="w-full rounded-xl border border-cs-border bg-cs-bg px-3.5 py-2.5 text-sm text-cs-heading"
            />
          </div>

          <button type="submit" disabled={savingDoc} className="cs-btn-primary px-6 py-2.5 text-sm">
            {savingDoc ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            Submit Credentials for Verification
          </button>
        </form>
      )}
    </div>
  );
}

export default function ProfilePage() {
  return (
    <PublicShell>
      <AuthGuard>
        <ProfileContent />
      </AuthGuard>
    </PublicShell>
  );
}
