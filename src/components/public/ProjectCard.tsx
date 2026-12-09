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

export function ProjectCard({ project, layout = "grid" }: ProjectCardProps) {
  const images = safeParseJsonArray<string>(project.imagesJson);
  const coverImage = images[0] || "/images/seed/project-river-city.webp";
  const statusLabel = PROJECT_STATUS_LABELS[project.status] || project.status;

  return (
    <article
      className={`overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-sm transition-shadow hover:border-[var(--gold-500)]/60 hover:shadow-md ${
        layout === "list" ? "grid md:grid-cols-[320px_1fr]" : "flex flex-col"
      }`}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface-muted)]">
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
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              project.status === "OPENING"
                ? "bg-[var(--gold-500)] text-[var(--navy-950)]"
                : project.status === "UPCOMING"
                  ? "bg-[var(--navy-900)] text-white"
                  : "bg-[var(--surface-card)] text-[var(--navy-900)]"
            }`}
          >
            {statusLabel}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-600)]">
            <span className="font-semibold text-[var(--navy-800)]">{project.propertyType}</span>
            {layout === "list" && <span>{project.code}</span>}
          </div>

          <h3 className="mt-1.5 font-display text-lg font-bold text-[var(--ink-900)]">
            <Link href={`/du-an/${project.slug}`} className="block hover:text-[var(--navy-700)]">
              {project.name}
            </Link>
          </h3>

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
        </div>

        <div className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-3.5 text-xs text-[var(--ink-700)]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
            <span className="font-medium">{project.legalStatus}</span>
          </div>
          {layout === "list" && (
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 shrink-0 text-[var(--navy-700)]" aria-hidden="true" />
              <span>{project.areaScale}</span>
            </div>
          )}
          <div className="flex items-center justify-between pt-1">
            <span className="inline-flex items-center gap-1.5 text-[var(--ink-600)]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {project.handoverTime}
            </span>
            <span className="font-display text-base font-bold text-[var(--navy-900)]">
              {project.priceLabel}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
