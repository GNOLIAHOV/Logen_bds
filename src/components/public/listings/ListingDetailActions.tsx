"use client";

import { ArrowLeftRight, Heart } from "lucide-react";
import { useSavedCompare } from "@/components/providers/SavedCompareProvider";

interface ListingDetailActionsProps {
  slug: string;
  title: string;
}

/**
 * Interactive save and compare pill buttons for the /san-pham/[slug] header.
 */
export function ListingDetailActions({ slug, title }: ListingDetailActionsProps) {
  const { isSaved, isComparing, toggleSaved, toggleCompare, hydrated } = useSavedCompare();
  const saved = hydrated && isSaved(slug);
  const comparing = hydrated && isComparing(slug);

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        aria-pressed={comparing}
        onClick={() => toggleCompare(slug, title)}
        className={`inline-flex whitespace-nowrap items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition-colors sm:text-sm ${
          comparing
            ? "bg-[var(--gold-500)] text-[var(--navy-950)]"
            : "bg-[var(--surface-card)] text-[var(--navy-900)] hover:bg-[var(--gold-100)]"
        }`}
      >
        <ArrowLeftRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{comparing ? "Đang so sánh" : "So sánh"}</span>
      </button>

      <button
        type="button"
        aria-pressed={saved}
        onClick={() => toggleSaved(slug, title)}
        className={`inline-flex whitespace-nowrap items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition-colors sm:text-sm ${
          saved
            ? "bg-[var(--navy-900)] text-white"
            : "bg-[var(--surface-card)] text-[var(--navy-900)] hover:bg-[var(--gold-100)]"
        }`}
      >
        <Heart
          className={`h-4 w-4 shrink-0 ${saved ? "fill-current text-[var(--gold-400)]" : ""}`}
          aria-hidden="true"
        />
        <span>{saved ? "Đã lưu tin" : "Yêu thích"}</span>
      </button>
    </div>
  );
}
