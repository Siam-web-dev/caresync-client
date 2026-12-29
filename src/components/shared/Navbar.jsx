"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Menu,
  X,
  Search,
  Sun,
  Moon,
  LayoutDashboard,
  Calendar,
  User,
  LogOut,
  ChevronDown,
} from "lucide-react";
import toast from "react-hot-toast";
import { Logo } from "./Logo";
import { NAV_LINKS, ROLE_DASHBOARD_MAP } from "@/lib/constants";
import { useSession, signOut, clearAuthTokenCache } from "@/lib/auth-client";
import { cn, getInitials } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const user = session?.user;
  const role = String(user?.role || "user").toLowerCase();
  const dashboardHref = ROLE_DASHBOARD_MAP[role] || "/dashboard/patient";
  const roleLabel =
    role === "admin" ? "Admin" : role === "operator" ? "Doctor" : "Patient";

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    clearAuthTokenCache();
    await signOut();
    toast.success("Logged out successfully.");
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-cs-surface/90 backdrop-blur-md border-b border-cs-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Logo />

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3.5 py-2 rounded-full text-sm font-medium transition",
                  active
                    ? "bg-cs-mint-tint text-cs-primary font-semibold"
                    : "text-cs-body hover:text-cs-primary hover:bg-cs-surface-muted"
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/contact"
            className={cn(
              "px-3.5 py-2 rounded-full text-sm font-medium transition",
              pathname.startsWith("/contact")
                ? "bg-cs-mint-tint text-cs-primary font-semibold"
                : "text-cs-body hover:text-cs-primary hover:bg-cs-surface-muted"
            )}
          >
            Contact
          </Link>
          {user && (
            <Link
              href={dashboardHref}
              className={cn(
                "px-3.5 py-2 rounded-full text-sm font-semibold inline-flex items-center gap-1.5 transition",
                pathname.startsWith("/dashboard")
                  ? "bg-[#0b4f4a] text-white"
                  : "bg-cs-mint-tint text-cs-primary hover:bg-[#0b4f4a] hover:text-white"
              )}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Dashboard
            </Link>
          )}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/doctors"
            aria-label="Search specialists"
            className="hidden sm:inline-flex w-9 h-9 rounded-full items-center justify-center text-cs-body hover:bg-cs-surface-muted hover:text-cs-primary transition"
          >
            <Search className="w-4 h-4" />
          </Link>

          {mounted && (
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle color theme"
              className="w-9 h-9 rounded-full inline-flex items-center justify-center text-cs-body hover:bg-cs-surface-muted hover:text-cs-primary transition"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          )}

          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-cs-border bg-cs-surface hover:bg-cs-surface-muted transition"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name || "User"}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-[#0b4f4a] text-white text-xs font-bold flex items-center justify-center">
                    {getInitials(user.name)}
                  </span>
                )}
                <span className="hidden md:inline text-xs font-semibold text-cs-heading max-w-[110px] truncate">
                  {user.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-cs-muted" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 cs-card-elevated p-2 z-50">
                  <div className="px-3 py-2.5 border-b border-cs-border mb-1">
                    <p className="text-sm font-bold text-cs-heading truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-cs-muted truncate">{user.email}</p>
                    <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-cs-mint-tint text-cs-primary text-[11px] font-bold">
                      {roleLabel}
                    </span>
                  </div>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-cs-body hover:bg-cs-surface-muted hover:text-cs-heading"
                  >
                    <LayoutDashboard className="w-4 h-4 text-cs-primary" />
                    Dashboard
                  </Link>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-cs-body hover:bg-cs-surface-muted hover:text-cs-heading"
                  >
                    <Calendar className="w-4 h-4 text-cs-primary" />
                    {role === "operator" ? "Schedule Queue" : "My Appointments"}
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-cs-body hover:bg-cs-surface-muted hover:text-cs-heading"
                  >
                    <User className="w-4 h-4 text-cs-primary" />
                    Profile Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-cs-danger hover:bg-cs-danger-soft mt-1"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/register"
                className="px-4 py-2 rounded-full text-sm font-semibold text-cs-primary hover:bg-cs-mint-tint transition"
              >
                Register
              </Link>
              <Link
                href="/login"
                className="cs-btn-primary px-5 py-2 text-sm"
              >
                Login
              </Link>
            </div>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden w-9 h-9 rounded-full inline-flex items-center justify-center text-cs-heading hover:bg-cs-surface-muted"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-cs-border bg-cs-surface px-4 py-4 space-y-2">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-2.5 rounded-xl text-sm font-medium text-cs-body hover:bg-cs-mint-tint hover:text-cs-primary"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/clinics"
            onClick={() => setMobileOpen(false)}
            className="block px-4 py-2.5 rounded-xl text-sm font-medium text-cs-body hover:bg-cs-mint-tint hover:text-cs-primary"
          >
            Clinics
          </Link>
          <Link
            href="/about"
            onClick={() => setMobileOpen(false)}
            className="block px-4 py-2.5 rounded-xl text-sm font-medium text-cs-body hover:bg-cs-mint-tint hover:text-cs-primary"
          >
            About
          </Link>
          <Link
            href="/contact"
            onClick={() => setMobileOpen(false)}
            className="block px-4 py-2.5 rounded-xl text-sm font-medium text-cs-body hover:bg-cs-mint-tint hover:text-cs-primary"
          >
            Contact
          </Link>
          {user ? (
            <Link
              href={dashboardHref}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-cs-mint-tint text-cs-primary"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard ({roleLabel})
            </Link>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-cs-border">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="cs-btn-primary py-2.5 text-sm"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="cs-btn-outline py-2.5 text-sm"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
