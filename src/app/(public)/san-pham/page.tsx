import type { Metadata } from "next";
import { ListingsCatalogClient } from "@/components/public/ListingsCatalogClient";
import { ListingOwnerCtaBand } from "@/components/public/listings/ListingOwnerCtaBand";
import { ListingVettingSection } from "@/components/public/listings/ListingVettingSection";
import { prisma } from "@/lib/db";
import {
  inferCategoryGroupFromPropertyType,
  normalizeCategoryGroupParam,
} from "@/lib/listing-filter";
import { PUBLIC_LISTING_SELECT } from "@/lib/listing-select";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sản phẩm mua bán & cho thuê",
  description: "Danh sách căn hộ, nhà phố, biệt thự và đất nền đã kiểm duyệt pháp lý.",
};

function normalizeTransactionParam(raw: string): string {
  const lower = raw.toLowerCase();
  if (lower === "buy" || lower === "mua bán" || lower === "mua ban") return "BUY";
  if (lower === "rent" || lower === "cho thuê" || lower === "cho thue") return "RENT";
  return "";
}

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const pick = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");

  const [settings, rows] = await Promise.all([
    getSiteSettings(),
    prisma.listing.findMany({
      where: { status: "PUBLISHED" },
      select: PUBLIC_LISTING_SELECT,
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  const serialized = rows.map((r) => ({
    ...r,
    publishedAt: r.publishedAt ? r.publishedAt.toISOString() : null,
  }));

  const propertyType = pick("loai");
  const categoryGroup =
    normalizeCategoryGroupParam(pick("nhom") || pick("category")) ||
    inferCategoryGroupFromPropertyType(propertyType);

  return (
    <div className="py-8 sm:py-12">
      <div className="container-logen space-y-12">
        <ListingsCatalogClient
          listings={serialized}
          regions={settings.regions}
          brandName={settings.brandName}
          initialFilters={{
            q: pick("q"),
            categoryGroup,
            transactionType: normalizeTransactionParam(pick("nhu_cau")),
            region: pick("khu_vuc") || pick("area"),
            district: pick("quan"),
            propertyType,
            priceBucket: pick("gia"),
            legalStatus: pick("phap_ly"),
            bedrooms: pick("pn"),
            sort: pick("sap_xep") || "newest",
          }}
        />

        <ListingVettingSection brandName={settings.brandName} />

        <ListingOwnerCtaBand brandName={settings.brandName} />
      </div>
    </div>
  );
}
