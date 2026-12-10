"use client";

import { ChevronRight, FileText, FolderCheck, ShieldCheck } from "lucide-react";
import { applyBrandName } from "@/lib/format";
import { LEGAL_SERVICE_GROUPS } from "@/lib/legal-dossier-data";

interface ServiceGroupsSectionProps {
  brandName: string;
  onSelectServiceTopic: (leadTopic: string, groupTitle: string) => void;
}

/**
 * Three distinct editorial layouts presenting LOGEN's legal consultation, notary support,
 * and post-signing property paperwork services.
 */
export function ServiceGroupsSection({
  brandName,
  onSelectServiceTopic,
}: ServiceGroupsSectionProps) {
  const [groupLegal, groupNotary, groupProcedure] = LEGAL_SERVICE_GROUPS;

  return (
    <section className="space-y-14 sm:space-y-20">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
          Ba nhóm dịch vụ pháp lý
        </h2>
      </div>

      {/* Service Group 1: Image Left + Solid Result Card Overlay */}
      <article
        id={groupLegal.id}
        className="scroll-mt-24 grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-12"
      >
        <div className="relative overflow-hidden rounded-3xl bg-[var(--surface-muted)]">
          <img
            src={groupLegal.image}
            alt={groupLegal.title}
            decoding="async"
            className="aspect-[4/3] w-full object-cover"
          />
          <div className="mt-3 rounded-2xl bg-[var(--surface-card)] p-4 shadow-md sm:absolute sm:right-4 sm:bottom-4 sm:mt-0 sm:max-w-xs">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--navy-900)]">
              <FolderCheck className="h-4 w-4 text-[var(--gold-600)]" aria-hidden="true" />
              <span>Bạn nhận lại</span>
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-700)]">
              {groupLegal.youReceive}
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--navy-900)]">
              {groupLegal.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-600)]">
              {groupLegal.summary}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--gold-600)]">Khi nào bạn cần</p>
            <ul className="space-y-1.5 text-sm text-[var(--ink-700)]">
              {groupLegal.whenNeeded.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--gold-500)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--gold-600)]">{brandName} làm</p>
            <ul className="space-y-1.5 text-sm text-[var(--ink-700)]">
              {groupLegal.brandDoes.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--navy-700)]"
                    aria-hidden="true"
                  />
                  <span>{applyBrandName(item, brandName)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--gold-600)]">Bạn chuẩn bị</p>
            <ul className="space-y-1.5 text-sm text-[var(--ink-700)]">
              {groupLegal.youPrepare.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <FileText
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-600)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() =>
              onSelectServiceTopic(groupLegal.leadTopic, groupLegal.title)
            }
            className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
          >
            <span>Nhận tư vấn</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </article>

      {/* Service Group 2: Editorial Content + Stacked Photo Collage Right */}
      <article
        id={groupNotary.id}
        className="scroll-mt-24 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-12"
      >
        <div className="order-2 space-y-6 lg:order-1">
          <div>
            <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--navy-900)]">
              {groupNotary.title}
            </h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--ink-600)]">
              {groupNotary.summary}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--gold-600)]">Khi nào bạn cần</p>
                <ul className="space-y-1.5 text-sm text-[var(--ink-700)]">
                  {groupNotary.whenNeeded.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--gold-500)]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--gold-600)]">Bạn chuẩn bị</p>
                <ul className="space-y-1.5 text-sm text-[var(--ink-700)]">
                  {groupNotary.youPrepare.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <FileText
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-600)]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() =>
                  onSelectServiceTopic(groupNotary.leadTopic, groupNotary.title)
                }
                className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
              >
                <span>Nhận tư vấn</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--gold-600)]">{brandName} làm</p>
                <ul className="space-y-1.5 text-sm text-[var(--ink-700)]">
                  {groupNotary.brandDoes.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <ShieldCheck
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--navy-700)]"
                        aria-hidden="true"
                      />
                      <span>{applyBrandName(item, brandName)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-[var(--surface-card)] p-4 shadow-sm">
                <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--navy-900)]">
                  <FolderCheck className="h-4 w-4 text-[var(--gold-600)]" aria-hidden="true" />
                  <span>Bạn nhận lại</span>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-700)]">
                  {groupNotary.youReceive}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative order-1 pb-4 sm:pb-6 lg:order-2">
          <div className="overflow-hidden rounded-3xl bg-[var(--surface-muted)] sm:ml-6">
            <img
              src={groupNotary.image}
              alt={groupNotary.title}
              decoding="async"
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          {groupNotary.insetImage && (
            <div className="hidden overflow-hidden rounded-2xl bg-[var(--surface-card)] p-1 shadow-md sm:absolute sm:bottom-0 sm:left-0 sm:block sm:w-40">
              <img
                src={groupNotary.insetImage}
                alt="Chuẩn bị hồ sơ ký công chứng"
                decoding="async"
                className="aspect-[4/3] w-full rounded-xl object-cover"
              />
            </div>
          )}
        </div>
      </article>

      {/* Service Group 3: Panoramic Banner + 4-Column Detail Matrix */}
      <article id={groupProcedure.id} className="scroll-mt-24 space-y-6">
        <div className="overflow-hidden rounded-3xl bg-[var(--surface-muted)]">
          <img
            src={groupProcedure.image}
            alt={groupProcedure.title}
            decoding="async"
            className="aspect-[16/8] w-full object-cover sm:aspect-[21/7]"
          />
        </div>

        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-end">
          <div>
            <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--navy-900)]">
              {groupProcedure.title}
            </h3>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--ink-600)]">
              {groupProcedure.summary}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onSelectServiceTopic(groupProcedure.leadTopic, groupProcedure.title)
            }
            className="inline-flex w-fit shrink-0 whitespace-nowrap items-center gap-2 rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
          >
            <span>Nhận tư vấn</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[var(--gold-600)]">Khi nào bạn cần</p>
            <ul className="space-y-2 text-sm text-[var(--ink-700)]">
              {groupProcedure.whenNeeded.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--gold-500)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[var(--gold-600)]">{brandName} làm</p>
            <ul className="space-y-2 text-sm text-[var(--ink-700)]">
              {groupProcedure.brandDoes.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--navy-700)]"
                    aria-hidden="true"
                  />
                  <span>{applyBrandName(item, brandName)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[var(--gold-600)]">Bạn chuẩn bị</p>
            <ul className="space-y-2 text-sm text-[var(--ink-700)]">
              {groupProcedure.youPrepare.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <FileText
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-600)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-[var(--surface-card)] p-4 shadow-sm">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--navy-900)]">
              <FolderCheck className="h-4 w-4 text-[var(--gold-600)]" aria-hidden="true" />
              <span>Bạn nhận lại</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-700)]">
              {groupProcedure.youReceive}
            </p>
          </div>
        </div>
      </article>
    </section>
  );
}
