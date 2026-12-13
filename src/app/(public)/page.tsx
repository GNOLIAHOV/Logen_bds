import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { HeroSearchBar } from "@/components/public/HeroSearchBar";
import { HomeBrandCollage } from "@/components/public/home/HomeBrandCollage";
import { HomeFeaturedProjectsSlider } from "@/components/public/home/HomeFeaturedProjectsSlider";
import { HomeLegalBand } from "@/components/public/home/HomeLegalBand";
import { HomeListingsCarousel } from "@/components/public/home/HomeListingsCarousel";
import { HomeNewsEditorial } from "@/components/public/home/HomeNewsEditorial";
import {
  getCachedPublicArticles,
  getCachedPublicListings,
  getCachedPublicProjects,
} from "@/lib/public-cache";
import { getSiteSettings } from "@/lib/site-settings";
import {
  buildHomeOrganizationJsonLd,
  getPublicBaseUrl,
  serializeJsonLd,
} from "@/lib/structured-data";

export const revalidate = 60;

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const [settings, allListings, allProjects, allArticles] = await Promise.all([
    getSiteSettings(),
    getCachedPublicListings(),
    getCachedPublicProjects(),
    getCachedPublicArticles(),
  ]);

  const featuredListings = allListings.slice(0, 3);
  const activeListingCount = allListings.length;
  const featuredProjects = [...allProjects]
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder)
    .slice(0, 4);
  const projectCount = allProjects.length;
  const latestArticles = allArticles.slice(0, 3);
  const homeJsonLd = buildHomeOrganizationJsonLd(settings, getPublicBaseUrl());

  return (
    <div>
      <script type="application/ld+json">{serializeJsonLd(homeJsonLd)}</script>
      {/* 1. Hero + Folder-Tab Search Dock */}
      <section className="relative overflow-hidden bg-[var(--navy-950)] py-14 text-white sm:py-20">
        <div className="absolute inset-0">
          <img
            src="/images/seed/hero-tower.webp"
            alt={`Kiến trúc dự án bất động sản ${settings.brandName}`}
            width={1440}
            height={900}
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-center opacity-85"
          />
          <div
            className="absolute inset-0"
            style={{ background: "var(--hero-full-scrim)" }}
            aria-hidden="true"
          />
        </div>

        <div className="container-logen relative z-10 space-y-10">
          <div className="max-w-2xl space-y-5">
            <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-5xl">
              {settings.heroHeadline}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
              {settings.heroSubtitle}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/du-an"
                className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--gold-500)] px-6 py-3 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
              >
                <span>Xem dự án</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/dang-tin"
                className="inline-flex whitespace-nowrap items-center gap-2 rounded-full border border-white/30 bg-[var(--navy-900)]/90 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
              >
                <span>Gửi tin đăng</span>
              </Link>
            </div>
          </div>

          <HeroSearchBar regions={settings.regions} />
        </div>
      </section>

      {/* 2. Static Asymmetric 4-Photo Brand Collage */}
      <HomeBrandCollage brandName={settings.brandName} regions={settings.regions} />

      {/* 3. Open Listings Horizontal Carousel */}
      <HomeListingsCarousel listings={featuredListings} totalCount={activeListingCount} />

      {/* 4. Asymmetric Featured Projects Slider */}
      <HomeFeaturedProjectsSlider projects={featuredProjects} totalCount={projectCount} />

      {/* 5. Editorial Portrait News Cards */}
      <HomeNewsEditorial articles={latestArticles} />

      {/* 6. Rounded Dark Legal CTA Band */}
      <HomeLegalBand />
    </div>
  );
}
