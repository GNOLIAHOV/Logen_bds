"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, FileText, Info } from "lucide-react";
import { PHOTO_ANGLE_GUIDES, SUBMISSION_DOC_TABS } from "@/lib/submission-data";

/**
 * Band 2 of /dang-tin: Interactive 4-tab document preparation guide and 4-angle photo bento.
 */
export function SubmissionPrepSection() {
  const [activeTabId, setActiveTabId] = useState(SUBMISSION_DOC_TABS[0].id);
  const activeTab =
    SUBMISSION_DOC_TABS.find((t) => t.id === activeTabId) || SUBMISSION_DOC_TABS[0];

  const [frontGuide, livingGuide, bedroomGuide, viewGuide] = PHOTO_ANGLE_GUIDES;

  return (
    <section id="chuan-bi" className="scroll-mt-24 space-y-10">
      <div className="max-w-2xl">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
          Giấy tờ và ảnh cần chuẩn bị
        </h2>
        <p className="mt-2 text-sm text-[var(--ink-600)] sm:text-base">
          Chọn đúng tình trạng giấy tờ đang có và chụp đủ bốn góc ảnh rõ sáng.
        </p>
      </div>

      {/* Part A: 4-Tab Document Checklist + Photo */}
      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-stretch">
        <div className="flex flex-col justify-between space-y-5 rounded-3xl bg-[var(--surface-card)] p-5 shadow-md sm:p-7">
          <div className="space-y-4">
            <p className="text-xs font-semibold text-[var(--gold-600)]">
              Giấy tờ bạn đang có
            </p>

            <div
              className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
              role="tablist"
              aria-label="Chọn tình trạng giấy tờ"
            >
              {SUBMISSION_DOC_TABS.map((tab) => {
                const selected = tab.id === activeTab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTabId(tab.id)}
                    className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors sm:whitespace-nowrap sm:text-sm ${
                      selected
                        ? "bg-[var(--navy-900)] text-white"
                        : "bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5 pt-1">
              {activeTab.docs.map((doc) => (
                <div
                  key={doc.title}
                  className="flex items-start gap-3 rounded-2xl bg-[var(--surface-bg)] p-3.5"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-slate)] text-[var(--navy-900)]">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--navy-900)]">{doc.title}</p>
                    <p className="mt-0.5 text-xs text-[var(--ink-600)]">{doc.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="flex items-start gap-2 rounded-2xl bg-[var(--gold-100)]/60 p-3.5 text-xs text-[var(--navy-900)]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
              <span>
                Bạn có thể che bớt số giấy tờ khi chụp gửi. Bản chính chỉ cần đối chiếu khi giao dịch.
              </span>
            </p>
            <Link
              href="/dich-vu#nhom-thu-tuc-giay-to"
              className="inline-flex whitespace-nowrap items-center gap-1.5 text-xs font-semibold text-[var(--navy-900)] hover:text-[var(--gold-600)] sm:text-sm"
            >
              <span>Chưa rõ giấy tờ? Xem hỗ trợ thủ tục</span>
              <ChevronRight className="h-4 w-4 text-[var(--gold-600)]" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl bg-[var(--surface-muted)] shadow-md">
          <img
            src="/images/services/notary-desk.webp"
            alt="Chuẩn bị hồ sơ pháp lý trước khi gửi tin"
            decoding="async"
            className="aspect-[4/3] h-full w-full object-cover lg:aspect-auto"
          />
        </div>
      </div>

      {/* Part B: 4-Angle Photo Bento Grid */}
      <div className="space-y-4">
        <h3 className="font-display text-lg font-bold text-[var(--navy-900)]">
          Góc ảnh cần chụp
        </h3>

        <div className="grid gap-4 lg:grid-cols-12">
          {/* Tall Left Card */}
          <div className="relative min-h-[260px] overflow-hidden rounded-3xl bg-[var(--surface-muted)] shadow-md lg:col-span-6 lg:min-h-[380px]">
            <img
              src={frontGuide.image}
              alt={frontGuide.title}
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute bottom-4 left-4 right-4 max-w-xs rounded-2xl bg-[var(--surface-card)] p-3.5 shadow-md">
              <p className="font-display text-sm font-bold text-[var(--navy-900)]">
                {frontGuide.title}
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-600)]">{frontGuide.note}</p>
            </div>
          </div>

          {/* Right Stacked Bento */}
          <div className="grid gap-4 lg:col-span-6">
            <div className="relative min-h-[190px] overflow-hidden rounded-3xl bg-[var(--surface-muted)] shadow-md">
              <img
                src={livingGuide.image}
                alt={livingGuide.title}
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 max-w-xs rounded-2xl bg-[var(--surface-card)] p-3.5 shadow-md">
                <p className="font-display text-sm font-bold text-[var(--navy-900)]">
                  {livingGuide.title}
                </p>
                <p className="mt-0.5 text-xs text-[var(--ink-600)]">{livingGuide.note}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[bedroomGuide, viewGuide].map((guide) => (
                <div
                  key={guide.id}
                  className="relative min-h-[175px] overflow-hidden rounded-3xl bg-[var(--surface-muted)] shadow-md"
                >
                  <img
                    src={guide.image}
                    alt={guide.title}
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute bottom-3 left-3 right-3 rounded-2xl bg-[var(--surface-card)] p-3 shadow-md">
                    <p className="font-display text-xs font-bold text-[var(--navy-900)] sm:text-sm">
                      {guide.title}
                    </p>
                    <p className="mt-0.5 hidden text-xs text-[var(--ink-600)] sm:block">
                      {guide.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
