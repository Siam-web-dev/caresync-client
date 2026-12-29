import Link from "next/link";
import { Star, MapPin, BadgeCheck } from "lucide-react";
import { formatCurrency, getInitials } from "@/lib/utils";

export function DoctorCard({ doctor }) {
  return (
    <article className="cs-card overflow-hidden flex flex-col h-full hover:shadow-md transition-shadow group">
      <div className="relative bg-cs-surface-muted pt-6 px-6 pb-4 flex flex-col items-center text-center">
        <div className="relative">
          {doctor.avatar ? (
            <img
              src={doctor.avatar}
              alt={doctor.fullName}
              className="w-24 h-24 rounded-full object-cover border-4 border-cs-surface shadow-sm group-hover:scale-[1.03] transition-transform"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-[#0b4f4a] text-white text-2xl font-bold flex items-center justify-center border-4 border-cs-surface">
              {getInitials(doctor.fullName)}
            </div>
          )}
          {doctor.verificationStatus === "verified" && (
            <span
              title="Verified Specialist"
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-cs-surface flex items-center justify-center shadow-sm"
            >
              <BadgeCheck className="w-5 h-5 text-cs-info" />
            </span>
          )}
        </div>

        <h3 className="mt-3 text-base font-bold text-cs-heading leading-snug">
          {doctor.fullName}
        </h3>
        <p className="text-xs font-medium text-cs-primary">
          {doctor.specialization || doctor.departmentName}
        </p>

        <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-cs-heading">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{Number(doctor.rating || 0).toFixed(1)}</span>
          <span className="text-cs-muted font-normal">
            ({doctor.reviewCount || 0} reviews)
          </span>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5 text-xs text-cs-body">
          <p className="truncate font-medium text-cs-heading/90">
            {doctor.qualifications}
          </p>
          <div className="flex items-center justify-between text-cs-muted">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-cs-primary" />
              {doctor.location}
            </span>
            <span className="font-bold text-cs-heading text-sm">
              {formatCurrency(doctor.consultationFee)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link
            href={`/doctors/${doctor._id}`}
            className="cs-btn-outline py-2 text-xs"
          >
            Details
          </Link>
          <Link
            href={`/booking/${doctor._id}`}
            className="cs-btn-primary py-2 text-xs"
          >
            Book Now
          </Link>
        </div>
      </div>
    </article>
  );
}
