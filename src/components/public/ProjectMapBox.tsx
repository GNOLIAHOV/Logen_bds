"use client";

import { useState } from "react";
import { ExternalLink, Map, MapPin } from "lucide-react";

interface ProjectMapBoxProps {
  projectName: string;
  address: string;
  googleMapsUrl: string;
  osmEmbedUrl: string | null;
}

export function ProjectMapBox({
  projectName,
  address,
  googleMapsUrl,
  osmEmbedUrl,
}: ProjectMapBoxProps) {
  const [showEmbed, setShowEmbed] = useState(false);

  return (
    <div className="mt-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-4 py-3">
        <p className="flex items-center gap-2 text-sm text-[var(--ink-700)]">
          <MapPin className="h-4 w-4 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
          <span>{address}</span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {osmEmbedUrl && (
            <button
              type="button"
              onClick={() => setShowEmbed((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--gold-100)]"
            >
              <Map className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showEmbed ? "Thu gọn bản đồ" : "Xem bản đồ tại đây"}</span>
            </button>
          )}
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--navy-900)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--navy-800)]"
          >
            <span>Mở trên Google Maps</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {showEmbed && osmEmbedUrl && (
        <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]">
          <iframe
            title={`Bản đồ vị trí ${projectName}`}
            src={osmEmbedUrl}
            className="h-72 w-full border-0"
            loading="lazy"
          />
        </div>
      )}
    </div>
  );
}
