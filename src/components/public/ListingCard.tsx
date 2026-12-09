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
      className={`overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-sm transition-shadow hover:border-[var(--gold-500)]/60 hover:shadow-md ${
        layout === "list" ? "grid md:grid-cols-[300px_1fr]" : "flex flex-col"
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface-muted)]">
        <Link href={`/san-pham/${listing.slug}`} className="block h-full w-full">
          <img
            src={coverImage}
            alt={listing.title}
            decoding="async"
            className="h-full w-full object-cover"
          />
        </Link>

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[var(--navy-950)]/85 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            {TRANSACTION_LABELS[listing.transactionType] || listing.transactionType}
          </span>
          {isClosed && (
            <span className="rounded-full bg-[var(--warning-100)] px-2.5 py-1 text-xs font-semibold text-[var(--warning-700)]">
              {LISTING_STATUS_LABELS[listing.status]}
            </span>
          )}
        </div>

        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            aria-label={`So sánh: ${listing.title}`}
            aria-pressed={comparing}
            onClick={() => toggleCompare(listing.slug, listing.title)}
            title="So sánh"
            className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-colors ${
              comparing
                ? "border-[var(--gold-500)] bg-[var(--gold-500)] text-[var(--navy-950)]"
                : "border-white/40 bg-[var(--navy-950)]/70 text-white hover:bg-[var(--navy-900)]"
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
            className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-colors ${
              saved
                ? "border-[var(--gold-500)] bg-[var(--surface-card)] text-[var(--danger-700)]"
                : "border-white/40 bg-[var(--navy-950)]/70 text-white hover:bg-[var(--navy-900)]"
            }`}
          >
            <Heart
              className={`h-4 w-4 ${saved ? "fill-current" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-600)]">
            {layout === "list" && (
              <span className="font-semibold text-[var(--navy-800)]">{listing.code}</span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-100)] px-2.5 py-0.5 font-medium text-[var(--navy-900)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
              {listing.legalStatus}
            </span>
          </div>

          <h3 className="font-display text-base font-bold leading-snug text-[var(--ink-900)]">
            <Link
              href={`/san-pham/${listing.slug}`}
              className="block hover:text-[var(--navy-700)]"
            >
              {listing.title}
            </Link>
          </h3>

          <p className="mt-2 flex items-center gap-1.5 text-xs text-[var(--ink-600)]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
            <span>
              {listing.district}, {listing.region}
            </span>
          </p>
        </div>

        <div className="mt-4 border-t border-[var(--border-subtle)] pt-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-display text-lg font-bold text-[var(--navy-900)]">
              {priceText}
            </span>
            {pricePerSqm && (
              <span className="text-xs text-[var(--ink-600)]">{pricePerSqm}</span>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-[var(--ink-600)]">
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              {listing.areaSqm} m²
            </span>
            {listing.bedrooms !== null && listing.bedrooms > 0 && (
              <span className="inline-flex items-center gap-1">
                <BedDouble className="h-3.5 w-3.5" aria-hidden="true" />
                {listing.bedrooms} PN
              </span>
            )}
            {listing.bathrooms !== null && listing.bathrooms > 0 && (
              <span className="inline-flex items-center gap-1">
                <Bath className="h-3.5 w-3.5" aria-hidden="true" />
                {listing.bathrooms} WC
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
