import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { HeroSearchBar } from "@/components/public/HeroSearchBar";
import { HomeBrandCollage } from "@/components/public/home/HomeBrandCollage";
import { HomeFeaturedProjectsSlider } from "@/components/public/home/HomeFeaturedProjectsSlider";
import { HomeLegalBand } from "@/components/public/home/HomeLegalBand";
import { HomeListingsCarousel } from "@/components/public/home/HomeListingsCarousel";
import { RevealWords } from "@/components/public/home/HomeMotionPrimitives";
import { HomeNewsEditorial } from "@/components/public/home/HomeNewsEditorial";
import { prisma } from "@/lib/db";
import { PUBLIC_LISTING_SELECT } from "@/lib/listing-select";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    settings,
    featuredListings,
    featuredProjects,
    latestArticles,
    activeListingCount,
    projectCount,
  ] = await Promise.all([
    getSiteSettings(),
    prisma.listing.findMany({
      where: { status: "PUBLISHED" },
      select: PUBLIC_LISTING_SELECT,
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
      take: 8,
    }),
    prisma.project.findMany({
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
      take: 4,
    }),
    prisma.article.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
      take: 3,
    }),
    prisma.listing.count({ where: { status: "PUBLISHED" } }),
    prisma.project.count(),
  ]);

  return (
    <div>
      {/* 1. Full-Screen Architectural Hero + Bottom Search Dock */}
      <section className="relative flex min-h-[max(94svh,680px)] flex-col justify-between overflow-hidden bg-[var(--navy-950)] pt-24 pb-8 text-white sm:pt-32 sm:pb-10">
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

        <div className="container-logen relative z-10 my-auto py-8 sm:py-12">
          <div className="max-w-2xl space-y-5">
            <RevealWords
              text={settings.heroHeadline}
              as="h1"
              immediate={true}
              accentWordCount={2}
              accentClassName="text-[var(--gold-400)]"
              className="font-display text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl lg:text-[4.25rem]"
            />
            <p className="max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
              {settings.heroSubtitle}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/du-an"
                className="lgn-btn-sheen inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--gold-500)] px-6 py-3 text-sm font-bold text-[var(--navy-950)] hover:bg-[var(--gold-400)]"
              >
                <span>Xem dự án</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/dang-tin"
                className="lgn-btn-sheen inline-flex whitespace-nowrap items-center gap-2 rounded-full border border-white/30 bg-[var(--navy-900)]/90 px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--navy-800)]"
              >
                <span>Gửi tin đăng</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="container-logen relative z-10 mt-6">
          <HeroSearchBar regions={settings.regions} />
        </div>
      </section>

      {/* 2. Sticky Scroll 4-Photo Brand Collage */}
      <HomeBrandCollage brandName={settings.brandName} regions={settings.regions} />

      {/* 3. Open Listings Horizontal Carousel */}
      <HomeListingsCarousel listings={featuredListings} totalCount={activeListingCount} />

      {/* 4. Asymmetric Featured Projects Autoplay Slider */}
      <HomeFeaturedProjectsSlider projects={featuredProjects} totalCount={projectCount} />

      {/* 5. Editorial Portrait News Cards */}
      <HomeNewsEditorial articles={latestArticles} />

      {/* 6. Rounded Dark Legal CTA Band with Frosted Glass Rows */}
      <HomeLegalBand />
    </div>
  );
}
