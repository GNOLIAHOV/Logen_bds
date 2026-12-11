import { Suspense } from "react";
import type { Metadata } from "next";
import { ListingsCatalogClient } from "@/components/public/ListingsCatalogClient";
import { ListingOwnerCtaBand } from "@/components/public/listings/ListingOwnerCtaBand";
import { ListingVettingSection } from "@/components/public/listings/ListingVettingSection";
import { getCachedPublicListings } from "@/lib/public-cache";
import { getSiteSettings } from "@/lib/site-settings";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Sản phẩm mua bán & cho thuê",
  description: "Danh sách căn hộ, nhà phố, biệt thự và đất nền đã kiểm duyệt pháp lý.",
};

export default async function ListingsPage() {
  const [settings, serialized] = await Promise.all([
    getSiteSettings(),
    getCachedPublicListings(),
  ]);

  return (
    <div className="py-8 sm:py-12">
      <div className="container-logen space-y-12">
        <Suspense fallback={null}>
          <ListingsCatalogClient
            listings={serialized}
            regions={settings.regions}
            brandName={settings.brandName}
          />
        </Suspense>

        <ListingVettingSection brandName={settings.brandName} />

        <ListingOwnerCtaBand brandName={settings.brandName} />
      </div>
    </div>
  );
}
