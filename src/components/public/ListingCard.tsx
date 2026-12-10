"use client";

import Link from "next/link";
import { ArrowLeftRight, Bath, BedDouble, Heart, MapPin, Maximize2, ShieldCheck } from "lucide-react";
import { useSavedCompare } from "@/components/providers/SavedCompareProvider";
import {
  formatPriceMillion,
  formatPricePerSqm,
  LISTING_STATUS_LABELS,
  safeParseJsonArray,
  TRANSACTION_LABELS,
} from "@/lib/format";

export interface PublicListingCardItem {
  id: string;
  slug: string;
  code: string;
  title: string;
  transactionType: string;
  propertyType: string;
  region: string;
  district: string;
  priceMillion: number | null;
  areaSqm: number;
  bedrooms: number | null;
  bathrooms: number | null;
  legalStatus: string;
  imagesJson: string;
  status: string;
}

interface ListingCardProps {
  listing: PublicListingCardItem;
  layout?: "grid" | "list";
}

/**
 * Static editorial real-estate listing card with inset rounded image,
 * bottom-left property/transaction pills, favorite/compare actions, and gold pricing.
 */
export function ListingCard({ listing, layout = "grid" }: ListingCardProps) {
  const { isSaved, isComparing, toggleSaved, toggleCompare, hydrated } = useSavedCompare();
  const images = safeParseJsonArray<string>(listing.imagesJson);
  const coverImage = images[0] || "/images/seed/listing-apt-living.webp";
  const priceText = formatPriceMillion(listing.priceMillion, listing.transactionType);
  const pricePerSqm =
    listing.transactionType === "BUY"
      ? formatPricePerSqm(listing.priceMillion, listing.areaSqm)
      : null;

  const saved = hydrated && isSaved(listing.slug);
  const comparing = hydrated && isComparing(listing.slug);
  const isClosed = listing.status === "SOLD" || listing.status === "RENTED";

  return (
    <article
      className={`overflow-hidden rounded-2xl bg-[var(--surface-card)] p-2.5 shadow-md ${
        layout === "list" ? "grid gap-4 md:grid-cols-[300px_1fr]" : "flex flex-col"
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[var(--surface-muted)]">
        <Link href={`/san-pham/${listing.slug}`} className="block h-full w-full">
          <img
            src={coverImage}
            alt={listing.title}
            decoding="async"
            className="h-full w-full object-cover"
          />
        </Link>

        {isClosed && (
          <div className="absolute left-3 top-3">
            <span className="inline-block rounded-full bg-[var(--warning-100)] px-3 py-1 text-xs font-semibold text-[var(--warning-700)] shadow-sm">
              {LISTING_STATUS_LABELS[listing.status] || listing.status}
            </span>
          </div>
        )}

        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            aria-label={`So sánh: ${listing.title}`}
            aria-pressed={comparing}
            onClick={() => toggleCompare(listing.slug, listing.title)}
            title="So sánh"
            className={`flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition-colors ${
              comparing
                ? "bg-[var(--gold-500)] text-[var(--navy-950)]"
                : "bg-[var(--navy-950)]/80 text-white hover:bg-[var(--navy-900)]"
            }`}
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={`Yêu thích: ${listing.title}`}
            aria-pressed={saved}
            onClick={() => toggleSaved(listing.slug, listing.title)}
            title="Lưu tin yêu thích"
            className={`flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition-colors ${
              saved
                ? "bg-[var(--surface-card)] text-[var(--danger-700)]"
                : "bg-[var(--navy-950)]/80 text-white hover:bg-[var(--navy-900)]"
            }`}
          >
            <Heart
              className={`h-4 w-4 ${saved ? "fill-current" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
          <span className="inline-block rounded-full bg-[var(--surface-card)] px-3 py-1 text-xs font-semibold text-[var(--navy-900)] shadow-sm">
            {listing.propertyType}
          </span>
          <span className="inline-block rounded-full bg-[var(--navy-900)] px-3 py-1 text-xs font-semibold text-white shadow-sm">
            {TRANSACTION_LABELS[listing.transactionType] || listing.transactionType}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between px-2.5 pt-4 pb-2">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="font-display text-base font-bold leading-snug text-[var(--navy-900)]">
              <Link
                href={`/san-pham/${listing.slug}`}
                className="block hover:text-[var(--gold-600)]"
              >
                {listing.title}
              </Link>
            </h3>
            {layout === "list" && (
              <span className="shrink-0 text-xs font-semibold text-[var(--ink-600)]">
                {listing.code}
              </span>
            )}
          </div>

          <p className="mt-2 flex items-center gap-1.5 text-xs text-[var(--ink-600)]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
            <span>
              {listing.district}, {listing.region}
            </span>
          </p>

          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--ink-700)]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
            <span className="font-medium text-[var(--navy-900)]">{listing.legalStatus}</span>
          </p>
        </div>

        <div className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-3">
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--ink-600)]">
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="h-3.5 w-3.5 text-[var(--ink-400)]" aria-hidden="true" />
              {listing.areaSqm} m²
            </span>
            {listing.bedrooms !== null && listing.bedrooms > 0 && (
              <span className="inline-flex items-center gap-1">
                <BedDouble className="h-3.5 w-3.5 text-[var(--ink-400)]" aria-hidden="true" />
                {listing.bedrooms} PN
              </span>
            )}
            {listing.bathrooms !== null && listing.bathrooms > 0 && (
              <span className="inline-flex items-center gap-1">
                <Bath className="h-3.5 w-3.5 text-[var(--ink-400)]" aria-hidden="true" />
                {listing.bathrooms} WC
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-display text-lg font-bold text-[var(--gold-600)]">
              {priceText}
            </span>
            {pricePerSqm && (
              <span className="text-xs text-[var(--ink-600)]">{pricePerSqm}</span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
