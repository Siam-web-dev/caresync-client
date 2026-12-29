"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "motion/react";
import {
  LogOut,
  Menu,
  X,
  Home,
  User,
  Sun,
  Moon,
  ChevronRight,
  Stethoscope,
} from "lucide-react";
import toast from "react-hot-toast";
import { Logo } from "@/components/shared/Logo";
import { useSession, signOut, clearAuthTokenCache } from "@/lib/auth-client";
import { cn, getInitials } from "@/lib/utils";

/**
 * CareSync Clinical SaaS Workspace Shell
 * Designed specifically as a calm, airy, medical workspace — distinct from
 * e-commerce / food-delivery dashboards.
 */
export function DashboardShell({
  roleLabel,
  title,
  subtitle,
  navSections,
  activeTab,
  onTabChange,
  headerAction,
  children,
}) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const user = session?.user;

  const handleLogout = async () => {
    clearAuthTokenCache();
    await signOut();
    toast.success("Signed out safely.");
    router.push("/");
    router.refresh();
  };

  const renderNav = () => (
    <div className="flex flex-col h-full px-4 py-5">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-2 mb-6">
        <Logo />
        <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md bg-cs-mint-tint text-cs-primary">
          {roleLabel}
        </span>
      </div>

      {/* Grouped Clinical Nav */}
      <nav className="flex-1 space-y-6 overflow-y-auto pr-1">
        {navSections.map((section) => (
          <div key={section.label} className="space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-cs-muted mb-2">
              {section.label}
            </p>
            {section.items.map((item) => {
              const active = activeTab === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onTabChange(item.id);
                    setDrawerOpen(false);
                  }}
                  className={cn(
                    "relative w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all",
                    active
                      ? "bg-[#0b4f4a] text-white shadow-sm"
                      : "text-cs-body hover:bg-cs-surface-muted hover:text-cs-heading"
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className={cn("w-4 h-4 shrink-0", active ? "text-[#5eead4]" : "text-cs-muted")} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span
                      className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full",
                        active ? "bg-white/20 text-white" : "bg-cs-amber-soft text-cs-amber"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Profile & Quick Links */}
      <div className="pt-4 mt-4 border-t border-cs-border space-y-2">
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-xl bg-cs-bg border border-cs-border">
          {user?.image ? (
            <img
              src={user.image}
              alt={user.name || "User"}
              className="w-8 h-8 rounded-full object-cover shrink-0"
            />
          ) : (
            <span className="w-8 h-8 rounded-full bg-cs-mint-tint text-cs-primary text-xs font-bold flex items-center justify-center shrink-0">
              {getInitials(user?.name)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-cs-heading truncate">{user?.name}</p>
            <p className="text-[10px] text-cs-muted truncate">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <Link
            href="/profile"
            className="flex items-center justify-center gap-1.5 py-2 rounded-xl text-[11px] font-semibold text-cs-body border border-cs-border hover:bg-cs-surface-muted transition"
          >
            <User className="w-3.5 h-3.5" /> Profile
          </Link>
          <Link
            href="/"
            className="flex items-center justify-center gap-1.5 py-2 rounded-xl text-[11px] font-semibold text-cs-body border border-cs-border hover:bg-cs-surface-muted transition"
          >
            <Home className="w-3.5 h-3.5" /> Site
          </Link>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold text-cs-danger hover:bg-cs-danger-soft transition"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f3f7f6] dark:bg-cs-bg flex">
      {/* Desktop Medical Rail */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-cs-surface border-r border-cs-border sticky top-0 h-screen">
        {renderNav()}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="relative w-68 max-w-[85vw] bg-cs-surface h-full shadow-2xl border-r border-cs-border"
            >
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="absolute right-3 top-4 p-1.5 rounded-lg text-cs-muted hover:bg-cs-surface-muted"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
              {renderNav()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Clinical Top Bar */}
        <header className="sticky top-0 z-30 bg-cs-surface/85 backdrop-blur-md border-b border-cs-border px-4 sm:px-8 py-3.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-cs-border text-cs-heading hover:bg-cs-surface-muted"
                aria-label="Open menu"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-cs-muted">
                  <Stethoscope className="w-3 h-3 text-cs-primary" />
                  <span>CareSync Workspace</span>
                  <ChevronRight className="w-3 h-3" />
                  <span className="text-cs-primary font-semibold">{roleLabel}</span>
                </div>
                <h1 className="text-base sm:text-xl font-extrabold text-cs-heading tracking-tight truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden md:block text-xs text-cs-muted truncate">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {headerAction}
              {mounted && (
                <button
                  type="button"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  aria-label="Toggle theme"
                  className="w-9 h-9 rounded-xl border border-cs-border bg-cs-surface hover:bg-cs-surface-muted flex items-center justify-center text-cs-body transition"
                >
                  {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="space-y-6"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
