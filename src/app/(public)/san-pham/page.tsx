import type { Metadata } from "next";
import { ListingsCatalogClient } from "@/components/public/ListingsCatalogClient";
import { prisma } from "@/lib/db";
import { PUBLIC_LISTING_SELECT } from "@/lib/listing-select";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sản phẩm mua bán & cho thuê",
  description: "Danh sách căn hộ, nhà phố, biệt thự và đất nền đã được kiểm duyệt pháp lý.",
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

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold text-[var(--gold-600)]">Giỏ hàng đã kiểm duyệt</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[var(--navy-900)] sm:text-4xl">
            Sản phẩm mua bán & cho thuê
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
            Mỗi bất động sản đều hiển thị rõ tình trạng pháp lý, diện tích thực và được xác minh thông tin trước khi đăng tải.
          </p>
        </div>

        <ListingsCatalogClient
          listings={serialized}
          regions={settings.regions}
          initialFilters={{
            q: pick("q"),
            transactionType: normalizeTransactionParam(pick("nhu_cau")),
            region: pick("khu_vuc") || pick("area"),
            district: pick("quan"),
            propertyType: pick("loai"),
            priceBucket: pick("gia"),
            legalStatus: pick("phap_ly"),
            bedrooms: pick("pn"),
            sort: pick("sap_xep") || "newest",
          }}
        />
      </div>
    </div>
  );
}
