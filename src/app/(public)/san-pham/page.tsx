import type { Metadata } from "next";
import { ListingsCatalogClient } from "@/components/public/ListingsCatalogClient";
import { prisma } from "@/lib/db";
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

  return (
    <div className="py-8 sm:py-12">
      <div className="container-logen space-y-8">
        {/* Framed Editorial Hero Card */}
        <section className="relative overflow-hidden rounded-3xl bg-[var(--navy-950)]">
          <img
            src="/images/seed/listing-apt-living.webp"
            alt="Căn hộ và nhà đất đã kiểm duyệt pháp lý"
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[var(--navy-950)] via-[var(--navy-950)]/85 to-[var(--navy-950)]/45"
            aria-hidden="true"
          />
          <div className="relative z-10 max-w-2xl px-6 py-10 sm:px-10 sm:py-14">
            <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              Căn hộ và nhà đất{" "}
              <span className="text-[var(--gold-400)]">đã qua kiểm duyệt</span>
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-white/80 sm:text-base">
              Ghi rõ giá, diện tích thực, vị trí và tình trạng pháp lý từng căn.
            </p>
          </div>
        </section>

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
