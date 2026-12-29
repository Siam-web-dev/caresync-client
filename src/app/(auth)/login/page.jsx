"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { signIn, clearAuthTokenCache } from "@/lib/auth-client";
import { ROLE_DASHBOARD_MAP } from "@/lib/constants";
import { Logo } from "@/components/shared/Logo";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  rememberMe: z.boolean().optional(),
});

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: true },
  });

  const onSubmit = async (values) => {
    try {
      clearAuthTokenCache();
      const result = await signIn.email({
        email: values.email.trim().toLowerCase(),
        password: values.password,
        rememberMe: values.rememberMe,
      });

      if (result?.error) {
        toast.error(result.error.message || "Invalid email or password.");
        return;
      }

      toast.success("Welcome back to CareSync!");
      // Keep the public homepage as the main landing experience unless ?next= is specified
      router.push(nextPath || "/");
      router.refresh();
    } catch (err) {
      toast.error(err?.message || "Unable to sign in. Please try again.");
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      clearAuthTokenCache();
      await signIn.social({
        provider: "google",
        callbackURL: nextPath || "/",
      });
    } catch (err) {
      toast.error(err?.message || "Google sign-in is unavailable right now.");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen cs-hero-wave flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md cs-card-elevated p-8 md:p-10 space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <Logo />
          <div>
            <h1 className="text-2xl font-extrabold text-cs-heading">
              Welcome Back!
            </h1>
            <p className="text-sm text-cs-muted mt-1">
              Login to your CareSync account
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-cs-heading">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-cs-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                placeholder="you@example.com"
                {...register("email")}
                className="w-full rounded-xl border border-cs-border bg-cs-surface px-10 py-2.5 text-sm text-cs-heading placeholder:text-cs-muted focus:outline-none focus:ring-2 focus:ring-cs-accent/40 focus:border-cs-primary"
              />
            </div>
            {errors.email && (
              <p className="text-xs text-cs-danger">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-cs-heading">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-cs-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                {...register("password")}
                className="w-full rounded-xl border border-cs-border bg-cs-surface px-10 py-2.5 text-sm text-cs-heading placeholder:text-cs-muted focus:outline-none focus:ring-2 focus:ring-cs-accent/40 focus:border-cs-primary"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cs-muted hover:text-cs-heading"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-cs-danger">{errors.password.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-cs-body cursor-pointer">
              <input
                type="checkbox"
                {...register("rememberMe")}
                className="rounded border-cs-border accent-[#0b4f4a]"
              />
              Remember me
            </label>
            <Link
              href="/forgot-password"
              className="font-semibold text-cs-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="cs-btn-primary w-full py-3 text-sm"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing In...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-cs-border" />
          <span className="shrink mx-3 text-xs text-cs-muted">or continue with</span>
          <div className="flex-grow border-t border-cs-border" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleLoading}
          className="w-full rounded-full border border-cs-border bg-cs-surface hover:bg-cs-surface-muted py-2.5 px-4 text-sm font-semibold text-cs-heading inline-flex items-center justify-center gap-2.5 transition"
        >
          {googleLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
          )}
          Continue with Google
        </button>

        <p className="text-center text-xs text-cs-muted">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-bold text-cs-primary hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen cs-hero-wave" />}>
      <LoginForm />
    </Suspense>
  );
}
