import Link from "next/link";
import { ChevronRight, MapPin } from "lucide-react";

interface HomeBrandCollageProps {
  brandName: string;
  regions: string[];
}

/**
 * Renders a clean static 4-photo editorial collage around centered brand positioning copy.
 */
export function HomeBrandCollage({ brandName, regions }: HomeBrandCollageProps) {
  const regionLabel = regions.join(" · ");

  return (
    <>
      {/* Desktop Static 3-Column Editorial Collage */}
      <section aria-label={`Giới thiệu ${brandName}`} className="hidden bg-[var(--surface-bg)] py-16 lg:block">
        <div className="container-logen grid items-center gap-8 lg:grid-cols-[1fr_1.15fr_1fr] xl:gap-10">
          {/* Left 2 Staggered Photos */}
          <div className="space-y-6">
            <div className="lgn-collage-photo relative overflow-hidden rounded-3xl bg-[var(--navy-900)]">
              <img
                src="/images/seed/listing-apt-living.webp"
                alt={`Không gian căn hộ do ${brandName} thẩm định`}
                decoding="async"
                className="aspect-[5/4] w-full object-cover"
              />
              <span className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-card)]/90 px-3 py-1.5 text-xs font-semibold text-[var(--navy-900)] backdrop-blur-md">
                <MapPin className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
                <span>{regionLabel}</span>
              </span>
            </div>

            <div className="lgn-collage-photo ml-10 overflow-hidden rounded-3xl bg-[var(--navy-900)]">
              <img
                src="/images/seed/project-river-city.webp"
                alt="Toàn cảnh khu căn hộ ven sông"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>

          {/* Center Editorial Copy */}
          <div className="px-2 text-center">
            <h2 className="font-display text-4xl font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--navy-900)] xl:text-[3.1rem]">
              Tìm nhà, lo giấy tờ{" "}
              <span className="text-[var(--gold-600)]">cùng một đầu mối</span>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[var(--ink-600)]">
              {brandName} giới thiệu dự án, rà soát tin đăng và hỗ trợ pháp lý tại{" "}
              {regions.join(", ")}.
            </p>
            <div className="mt-6 flex justify-center">
              <Link
                href="/gioi-thieu"
                className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--navy-900)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
              >
                <span>Tìm hiểu về {brandName}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right 2 Staggered Photos */}
          <div className="space-y-6">
            <div className="lgn-collage-photo overflow-hidden rounded-3xl bg-[var(--navy-900)]">
              <img
                src="/images/seed/project-garden-villas.webp"
                alt="Khu biệt thự sân vườn đã rà soát hồ sơ"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="lgn-collage-photo ml-auto mr-6 w-4/5 overflow-hidden rounded-3xl bg-[var(--navy-900)]">
              <img
                src="/images/seed/listing-townhouse.webp"
                alt="Nhà phố thương mại kiểm duyệt minh bạch"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Compact Stacked Collage */}
      <section className="py-12 lg:hidden">
        <div className="container-logen space-y-6 text-center">
          <h2 className="font-display text-2xl font-semibold leading-tight tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
            Tìm nhà, lo giấy tờ{" "}
            <span className="text-[var(--gold-600)]">cùng một đầu mối</span>
          </h2>

          <div className="mx-auto max-w-md">
            <div className="lgn-collage-photo overflow-hidden rounded-3xl bg-[var(--navy-900)]">
              <img
                src="/images/seed/listing-apt-living.webp"
                alt={`Không gian căn hộ do ${brandName} thẩm định`}
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="-mt-8 grid grid-cols-2 gap-3 px-4">
              <div className="overflow-hidden rounded-2xl border-2 border-[var(--surface-card)] bg-[var(--navy-900)] shadow-md">
                <img
                  src="/images/seed/project-river-city.webp"
                  alt="Dự án căn hộ ven sông"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border-2 border-[var(--surface-card)] bg-[var(--navy-900)] shadow-md">
                <img
                  src="/images/seed/project-garden-villas.webp"
                  alt="Biệt thự sân vườn"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>

          <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--ink-600)]">
            {brandName} giới thiệu dự án, rà soát tin đăng và hỗ trợ pháp lý tại{" "}
            {regions.join(", ")}.
          </p>

          <div>
            <Link
              href="/gioi-thieu"
              className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
            >
              <span>Tìm hiểu về {brandName}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
