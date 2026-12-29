"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import {
  User,
  Mail,
  Lock,
  Image as ImageIcon,
  Stethoscope,
  ArrowRight,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { signUp, clearAuthTokenCache } from "@/lib/auth-client";
import { ROLE_DASHBOARD_MAP } from "@/lib/constants";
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
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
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

  const selectedRole = watch("role");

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
          ? "Account created! Complete your doctor profile for admin verification."
          : "Welcome to CareSync! Your account is ready."
      );
      router.push(
        values.role === "operator" ? "/profile?onboarding=doctor" : "/"
      );
      router.refresh();
    } catch (err) {
      toast.error(err?.message || "Unable to create account right now.");
    }
  };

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
                {...register("role")}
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
                {...register("role")}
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

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-cs-heading">
              Profile Image URL <span className="text-cs-muted font-normal">(optional)</span>
            </label>
            <div className="relative">
              <ImageIcon className="w-4 h-4 text-cs-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                placeholder="https://..."
                {...register("image")}
                className="w-full rounded-xl border border-cs-border bg-cs-surface pl-10 pr-3 py-2.5 text-sm text-cs-heading placeholder:text-cs-muted focus:outline-none focus:ring-2 focus:ring-cs-accent/40 focus:border-cs-primary"
              />
            </div>
            {errors.image && <p className="text-xs text-cs-danger">{errors.image.message}</p>}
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
            disabled={isSubmitting}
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
