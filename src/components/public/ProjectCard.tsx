import Link from "next/link";
import { Building2, Calendar, MapPin, ShieldCheck } from "lucide-react";
import { PROJECT_STATUS_LABELS, safeParseJsonArray } from "@/lib/format";

export interface PublicProjectCardItem {
  id: string;
  slug: string;
  code: string;
  name: string;
  status: string;
  region: string;
  district: string;
  propertyType: string;
  priceLabel: string;
  areaScale: string;
  legalStatus: string;
  handoverTime: string;
  summary: string;
  imagesJson: string;
}

interface ProjectCardProps {
  project: PublicProjectCardItem;
  layout?: "grid" | "list";
}

/**
 * Editorial project card displaying status, property type, scale, handover, legal status, and price.
 */
export function ProjectCard({ project, layout = "grid" }: ProjectCardProps) {
  const images = safeParseJsonArray<string>(project.imagesJson);
  const coverImage = images[0] || "/images/seed/project-river-city.webp";
  const statusLabel = PROJECT_STATUS_LABELS[project.status] || project.status;

  return (
    <article
      className={`overflow-hidden rounded-2xl bg-[var(--surface-card)] p-2.5 shadow-md ${
        layout === "list" ? "grid gap-4 md:grid-cols-[300px_1fr]" : "flex flex-col"
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[var(--surface-muted)]">
        <Link href={`/du-an/${project.slug}`} className="block h-full w-full">
          <img
            src={coverImage}
            alt={project.name}
            decoding="async"
            className="h-full w-full object-cover"
          />
        </Link>

        <div className="absolute left-3 top-3">
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${
              project.status === "OPENING"
                ? "bg-[var(--surface-card)] text-[var(--navy-900)]"
                : project.status === "UPCOMING"
                  ? "bg-[var(--navy-900)] text-white"
                  : "bg-[var(--surface-muted)] text-[var(--ink-700)]"
            }`}
          >
            {statusLabel}
          </span>
        </div>

        <div className="absolute bottom-3 left-3">
          <span className="inline-block rounded-full bg-[var(--surface-card)] px-3 py-1 text-xs font-semibold text-[var(--navy-900)] shadow-sm">
            {project.propertyType}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between px-2.5 pt-4 pb-2">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-[var(--navy-900)]">
              <Link href={`/du-an/${project.slug}`} className="block hover:text-[var(--gold-600)]">
                {project.name}
              </Link>
            </h3>
            {layout === "list" && (
              <span className="text-xs font-semibold text-[var(--ink-600)]">{project.code}</span>
            )}
          </div>

          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--ink-600)]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
            <span>
              {project.district}, {project.region}
            </span>
          </p>

          {layout === "list" && (
            <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[var(--ink-600)]">
              {project.summary}
            </p>
          )}

          <div className="mt-3.5 space-y-2 text-xs text-[var(--ink-700)]">
            <div className="flex items-start gap-2">
              <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ink-400)]" aria-hidden="true" />
              <span>{project.areaScale}</span>
            </div>
            <div className="flex items-start gap-2">
              <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ink-400)]" aria-hidden="true" />
              <span>{project.handoverTime}</span>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
              <span className="font-medium text-[var(--navy-900)]">{project.legalStatus}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
          <p className="font-display text-base font-bold text-[var(--gold-600)]">
            {project.priceLabel}
          </p>
        </div>
      </div>
    </article>
  );
}
