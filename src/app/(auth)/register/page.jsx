"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import {
  User,
  Mail,
  Lock,
  Image as ImageIcon,
  Upload,
  X,
  Stethoscope,
  ArrowRight,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { signUp, clearAuthTokenCache } from "@/lib/auth-client";
import { getInitials } from "@/lib/utils";
import { Logo } from "@/components/shared/Logo";

const registerSchema = z
  .object({
    name: z.string().min(2, "Full name must be at least 2 characters."),
    email: z.string().email("Please enter a valid email address."),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters.")
      .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
      .regex(/[a-z]/, "Password must include at least one lowercase letter."),
    confirmPassword: z.string(),
    role: z.enum(["user", "operator"]),
    image: z
      .string()
      .optional()
      .refine(
        (val) => !val || /^https?:\/\/.+/i.test(val.trim()),
        "Profile image must be a valid http(s) URL."
      ),
    terms: z.boolean().refine((v) => v === true, "Please accept the terms & privacy policy."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedRole, setSelectedRole] = useState("user");
  const [previewUrl, setPreviewUrl] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "user",
      image: "",
      terms: false,
    },
  });

  const handleImgBbUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (PNG, JPG, WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be under 5MB.");
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      toast.error("ImgBB API key is not configured yet.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
        { method: "POST", body: formData }
      );
      const json = await res.json();
      if (!res.ok || !json?.success || !json?.data?.url) {
        throw new Error(json?.error?.message || "ImgBB upload failed.");
      }

      const uploadedUrl = json.data.url;
      setValue("image", uploadedUrl, { shouldValidate: true });
      setPreviewUrl(uploadedUrl);
      toast.success("Profile photo uploaded!");
    } catch (err) {
      toast.error(err?.message || "Could not upload image. You can also paste an image URL.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const clearAvatar = () => {
    setValue("image", "", { shouldValidate: true });
    setPreviewUrl("");
  };

  const onSubmit = async (values) => {
    try {
      clearAuthTokenCache();
      const result = await signUp.email({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        image: values.image?.trim() || undefined,
        role: values.role,
      });

      if (result?.error) {
        toast.error(result.error.message || "Registration failed.");
        return;
      }

      toast.success(
        values.role === "operator"
          ? "Account created! Visit Profile or Dashboard to submit your doctor credentials."
          : "Welcome to CareSync! Account created successfully."
      );
      // Full navigation ensures fresh Better Auth session cookies appear immediately on homepage
      window.location.assign("/");
    } catch (err) {
      toast.error(err?.message || "Unable to create account right now.");
    }
  };

  const currentAvatar = previewUrl || getValues("image");

  return (
    <div className="min-h-screen cs-hero-wave flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg cs-card-elevated p-8 md:p-10 space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <Logo />
          <div>
            <h1 className="text-2xl font-extrabold text-cs-heading">
              Create Account
            </h1>
            <p className="text-sm text-cs-muted mt-1">
              Join CareSync today as a patient or verified specialist
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Role selection (Patient or Doctor/Operator only — NEVER admin) */}
          <div className="grid grid-cols-2 gap-3">
            <label
              className={`rounded-xl border p-3 flex items-center gap-2.5 cursor-pointer transition ${
                selectedRole === "user"
                  ? "border-cs-primary bg-cs-mint-tint text-cs-primary"
                  : "border-cs-border bg-cs-surface text-cs-body"
              }`}
            >
              <input
                type="radio"
                value="user"
                {...register("role", {
                  onChange: (e) => setSelectedRole(e.target.value),
                })}
                className="sr-only"
              />
              <User className="w-4 h-4 shrink-0" />
              <div className="text-left">
                <p className="text-xs font-bold leading-tight">Patient</p>
                <p className="text-[11px] opacity-80">Book specialists</p>
              </div>
            </label>

            <label
              className={`rounded-xl border p-3 flex items-center gap-2.5 cursor-pointer transition ${
                selectedRole === "operator"
                  ? "border-cs-primary bg-cs-mint-tint text-cs-primary"
                  : "border-cs-border bg-cs-surface text-cs-body"
              }`}
            >
              <input
                type="radio"
                value="operator"
                {...register("role", {
                  onChange: (e) => setSelectedRole(e.target.value),
                })}
                className="sr-only"
              />
              <Stethoscope className="w-4 h-4 shrink-0" />
              <div className="text-left">
                <p className="text-xs font-bold leading-tight">Doctor / Clinic</p>
                <p className="text-[11px] opacity-80">Requires approval</p>
              </div>
            </label>
          </div>

          {selectedRole === "operator" && (
            <p className="rounded-xl bg-cs-warning-soft text-cs-warning text-xs px-3.5 py-2.5 font-medium">
              Doctor accounts remain pending until an administrator verifies your
              medical credentials.
            </p>
          )}

          {/* Profile Photo Upload via ImgBB */}
          <div className="rounded-2xl border border-dashed border-cs-border bg-cs-bg p-4 flex flex-col sm:flex-row items-center gap-4">
            <div className="relative shrink-0">
              {currentAvatar ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentAvatar}
                    alt="Profile preview"
                    className="w-16 h-16 rounded-full object-cover border-2 border-cs-primary/40"
                  />
                  <button
                    type="button"
                    onClick={clearAvatar}
                    aria-label="Remove photo"
                    className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-cs-danger text-white flex items-center justify-center shadow"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </>
              ) : (
                <div className="w-16 h-16 rounded-full bg-cs-mint-tint text-cs-primary font-bold text-lg flex items-center justify-center">
                  {getInitials(getValues("name") || "CS")}
                </div>
              )}
            </div>

            <div className="flex-1 w-full space-y-2 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <label className="cs-btn-outline px-3.5 py-1.5 text-xs cursor-pointer">
                  {uploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  {uploading ? "Uploading..." : "Upload Photo (ImgBB)"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImgBbUpload}
                    disabled={uploading}
                    className="sr-only"
                  />
                </label>
                <span className="text-[11px] text-cs-muted">PNG, JPG, WebP (max 5MB)</span>
              </div>
              <div className="relative">
                <ImageIcon className="w-3.5 h-3.5 text-cs-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  placeholder="Or paste image URL (https://...)"
                  {...register("image", {
                    onChange: (e) => setPreviewUrl(e.target.value),
                  })}
                  className="w-full rounded-xl border border-cs-border bg-cs-surface pl-8 pr-3 py-1.5 text-xs text-cs-heading placeholder:text-cs-muted focus:outline-none focus:ring-2 focus:ring-cs-accent/40"
                />
              </div>
              {errors.image && <p className="text-xs text-cs-danger">{errors.image.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-cs-heading">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-cs-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Dr. / Full Name"
                  {...register("name")}
                  className="w-full rounded-xl border border-cs-border bg-cs-surface pl-10 pr-3 py-2.5 text-sm text-cs-heading placeholder:text-cs-muted focus:outline-none focus:ring-2 focus:ring-cs-accent/40 focus:border-cs-primary"
                />
              </div>
              {errors.name && <p className="text-xs text-cs-danger">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-cs-heading">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-cs-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  {...register("email")}
                  className="w-full rounded-xl border border-cs-border bg-cs-surface pl-10 pr-3 py-2.5 text-sm text-cs-heading placeholder:text-cs-muted focus:outline-none focus:ring-2 focus:ring-cs-accent/40 focus:border-cs-primary"
                />
              </div>
              {errors.email && <p className="text-xs text-cs-danger">{errors.email.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-cs-heading">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-cs-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Min 6, Aa"
                  {...register("password")}
                  className="w-full rounded-xl border border-cs-border bg-cs-surface pl-10 pr-9 py-2.5 text-sm text-cs-heading placeholder:text-cs-muted focus:outline-none focus:ring-2 focus:ring-cs-accent/40 focus:border-cs-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-cs-muted"
                  aria-label="Toggle password"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-cs-danger">{errors.password.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-cs-heading">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-cs-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Repeat password"
                  {...register("confirmPassword")}
                  className="w-full rounded-xl border border-cs-border bg-cs-surface pl-10 pr-3 py-2.5 text-sm text-cs-heading placeholder:text-cs-muted focus:outline-none focus:ring-2 focus:ring-cs-accent/40 focus:border-cs-primary"
                />
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-cs-danger">{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-cs-body cursor-pointer">
            <input
              type="checkbox"
              {...register("terms")}
              className="mt-0.5 rounded border-cs-border accent-[#0b4f4a]"
            />
            <span>I agree to the CareSync Terms of Service and Privacy Policy.</span>
          </label>
          {errors.terms && <p className="text-xs text-cs-danger">{errors.terms.message}</p>}

          <button
            type="submit"
            disabled={isSubmitting || uploading}
            className="cs-btn-primary w-full py-3 text-sm"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              <>
                Register
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-cs-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-cs-primary hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
