"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, RotateCcw, ChevronLeft, ChevronRight, Stethoscope } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { DoctorCard } from "@/components/shared/DoctorCard";

function DoctorsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 9, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = searchParams.get("search") || "";
  const department = searchParams.get("department") || "";
  const location = searchParams.get("location") || "";
  const minFee = searchParams.get("minFee") || "";
  const maxFee = searchParams.get("maxFee") || "";
  const minRating = searchParams.get("minRating") || "";
  const minExperience = searchParams.get("minExperience") || "";
  const sort = searchParams.get("sort") || "popular";
  const page = Number(searchParams.get("page") || 1);

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    apiClient
      .get("/departments")
      .then((res) => setDepartments(res?.data?.departments || []))
      .catch(() => {});
  }, []);

  const updateParams = useCallback(
    (patch) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(patch).forEach(([k, v]) => {
        if (v === "" || v === undefined || v === null) next.delete(k);
        else next.set(k, String(v));
      });
      if (!("page" in patch)) next.set("page", "1");
      router.push(`/doctors?${next.toString()}`);
    },
    [router, searchParams]
  );

  useEffect(() => {
    let active = true;
    async function fetchDoctors() {
      setLoading(true);
      try {
        const res = await apiClient.get("/doctors", {
          params: {
            search,
            department,
            location,
            minFee,
            maxFee,
            minRating,
            minExperience,
            sort,
            page,
            limit: 9,
          },
        });
        if (active) {
          setDoctors(res?.data?.doctors || []);
          setPagination(
            res?.data?.pagination || { total: 0, page: 1, limit: 9, totalPages: 1 }
          );
        }
      } catch {
        if (active) setDoctors([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchDoctors();
    return () => {
      active = false;
    };
  }, [search, department, location, minFee, maxFee, minRating, minExperience, sort, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim() });
  };

  const resetFilters = () => {
    setSearchInput("");
    router.push("/doctors");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Top Search Header */}
      <div className="cs-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-cs-heading">
            Find Specialists
          </h1>
          <p className="text-sm text-cs-muted mt-1">
            {pagination.total} verified doctor{pagination.total === 1 ? "" : "s"} available
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full md:max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-cs-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search doctors, specialty, city..."
              className="w-full rounded-full border border-cs-border bg-cs-bg pl-10 pr-4 py-2.5 text-sm text-cs-heading focus:outline-none focus:ring-2 focus:ring-cs-accent/40"
            />
          </div>
          <button type="submit" className="cs-btn-primary px-5 py-2.5 text-sm shrink-0">
            Search
          </button>
        </form>
      </div>

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setFiltersOpen((v) => !v)}
          className="lg:hidden cs-btn-outline px-4 py-2 text-xs"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filters
        </button>

        <div className="flex items-center gap-2 ml-auto">
          <label className="text-xs font-semibold text-cs-muted">Sort By:</label>
          <select
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="rounded-full border border-cs-border bg-cs-surface px-4 py-2 text-xs font-semibold text-cs-heading focus:outline-none"
          >
            <option value="popular">Popular</option>
            <option value="rating">Highest Rated</option>
            <option value="fee_asc">Fee: Low to High</option>
            <option value="fee_desc">Fee: High to Low</option>
            <option value="experience">Most Experienced</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Filter Sidebar */}
        <aside
          className={`lg:col-span-3 cs-card p-5 space-y-5 ${
            filtersOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-cs-heading">Filter By</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-cs-primary hover:underline inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-cs-heading">Department</label>
            <select
              value={department}
              onChange={(e) => updateParams({ department: e.target.value })}
              className="w-full rounded-xl border border-cs-border bg-cs-bg px-3 py-2 text-xs text-cs-heading"
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d._id} value={d.slug}>
                  {d.name} ({d.doctorCount || 0})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-cs-heading">Location / City</label>
            <input
              type="text"
              defaultValue={location}
              onBlur={(e) => updateParams({ location: e.target.value.trim() })}
              placeholder="e.g. Dhaka"
              className="w-full rounded-xl border border-cs-border bg-cs-bg px-3 py-2 text-xs text-cs-heading"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-cs-heading">Fee Range (BDT)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                defaultValue={minFee}
                onBlur={(e) => updateParams({ minFee: e.target.value })}
                placeholder="Min"
                className="w-full rounded-xl border border-cs-border bg-cs-bg px-3 py-2 text-xs text-cs-heading"
              />
              <input
                type="number"
                min="0"
                defaultValue={maxFee}
                onBlur={(e) => updateParams({ maxFee: e.target.value })}
                placeholder="Max"
                className="w-full rounded-xl border border-cs-border bg-cs-bg px-3 py-2 text-xs text-cs-heading"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-cs-heading">Experience</label>
            <select
              value={minExperience}
              onChange={(e) => updateParams({ minExperience: e.target.value })}
              className="w-full rounded-xl border border-cs-border bg-cs-bg px-3 py-2 text-xs text-cs-heading"
            >
              <option value="">All Experience</option>
              <option value="3">3+ Years</option>
              <option value="5">5+ Years</option>
              <option value="10">10+ Years</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-cs-heading">Minimum Rating</label>
            <select
              value={minRating}
              onChange={(e) => updateParams({ minRating: e.target.value })}
              className="w-full rounded-xl border border-cs-border bg-cs-bg px-3 py-2 text-xs text-cs-heading"
            >
              <option value="">Any Rating</option>
              <option value="4">4.0+ Stars</option>
              <option value="4.5">4.5+ Stars</option>
            </select>
          </div>
        </aside>

        {/* Doctor Grid */}
        <section className="lg:col-span-9 space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="cs-card h-80 animate-pulse bg-cs-surface-muted" />
              ))}
            </div>
          ) : doctors.length === 0 ? (
            <div className="cs-card p-12 text-center space-y-3">
              <Stethoscope className="w-10 h-10 text-cs-primary mx-auto opacity-80" />
              <h3 className="text-lg font-bold text-cs-heading">No doctors matched</h3>
              <p className="text-sm text-cs-muted">
                Try adjusting your filters or clearing the search keyword.
              </p>
              <button onClick={resetFilters} className="cs-btn-primary px-5 py-2 text-xs">
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {doctors.map((doc) => (
                <DoctorCard key={doc._id} doctor={doc} />
              ))}
            </div>
          )}

          {/* Server-side Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => updateParams({ page: pagination.page - 1 })}
                className="w-9 h-9 rounded-full border border-cs-border bg-cs-surface flex items-center justify-center disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: pagination.totalPages }).map((_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateParams({ page: p })}
                    className={`w-9 h-9 rounded-full text-xs font-bold transition ${
                      p === pagination.page
                        ? "bg-[#0b4f4a] text-white"
                        : "border border-cs-border bg-cs-surface text-cs-heading hover:bg-cs-mint-tint"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => updateParams({ page: pagination.page + 1 })}
                className="w-9 h-9 rounded-full border border-cs-border bg-cs-surface flex items-center justify-center disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto p-10 text-sm text-cs-muted">Loading specialists...</div>}>
      <DoctorsContent />
    </Suspense>
  );
}
