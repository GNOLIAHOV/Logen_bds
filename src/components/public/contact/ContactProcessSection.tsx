import { CONTACT_PROCESS_STEPS } from "@/lib/contact-data";
import { applyBrandName } from "@/lib/format";

interface ContactProcessSectionProps {
  brandName: string;
}

const STEP_OFFSETS = ["lg:mt-0", "lg:mt-8", "lg:mt-16"] as const;

/**
 * Band 2 of /lien-he: 3 staggered post-submission workflow cards with photos.
 */
export function ContactProcessSection({ brandName }: ContactProcessSectionProps) {
  return (
    <section className="space-y-8">
      <div className="max-w-2xl">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
          Quy trình xử lý yêu cầu tư vấn
        </h2>
      </div>

      <ol className="grid gap-6 lg:grid-cols-3 lg:items-start lg:gap-8">
        {CONTACT_PROCESS_STEPS.map((item, idx) => (
          <li
            key={item.step}
            className={`space-y-4 ${STEP_OFFSETS[idx] || ""}`}
          >
            <div className="overflow-hidden rounded-2xl bg-[var(--surface-muted)] shadow-sm">
              <img
                src={item.image}
                alt={item.imageAlt}
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="relative z-10 -mt-7 ml-4 w-fit rounded-full bg-[var(--gold-500)] px-3.5 py-1 text-xs font-bold text-[var(--navy-950)] shadow-sm">
              {item.step}
            </div>

            <div className="space-y-4 px-1 pt-1">
              <h3 className="font-display text-lg font-bold leading-snug text-[var(--navy-900)]">
                {applyBrandName(item.title, brandName)}
              </h3>

              <div className="space-y-1">
                <p className="text-xs font-semibold text-[var(--gold-600)]">
                  {brandName} làm
                </p>
                <p className="text-sm leading-relaxed text-[var(--ink-700)]">
                  {applyBrandName(item.brandDoes, brandName)}
                </p>
              </div>

              <div className="space-y-1 border-t border-[var(--border-subtle)] pt-3">
                <p className="text-xs font-semibold text-[var(--gold-600)]">Bạn chuẩn bị</p>
                <p className="text-sm leading-relaxed text-[var(--ink-700)]">
                  {item.youPrepare}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
