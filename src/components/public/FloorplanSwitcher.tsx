"use client";

import { useState } from "react";
import { Expand } from "lucide-react";
import { ImageLightbox } from "@/components/ui/ImageLightbox";

export interface ProjectFloorplan {
  id: string;
  label: string;
  bedrooms: number;
  areaSqm: number;
  priceHint: string;
  image: string;
  notes?: string;
}

interface FloorplanSwitcherProps {
  floorplans: ProjectFloorplan[];
}

export function FloorplanSwitcher({ floorplans }: FloorplanSwitcherProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  if (floorplans.length === 0) return null;
  const active = floorplans[activeIdx] || floorplans[0];

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap gap-2">
        {floorplans.map((fp, idx) => (
          <button
            key={fp.id}
            type="button"
            onClick={() => setActiveIdx(idx)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              idx === activeIdx
                ? "bg-[var(--navy-900)] text-white"
                : "bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
            }`}
          >
            {fp.label}
          </button>
        ))}
      </div>

      <div className="mt-5 grid items-center gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)]">
          <img
            src={active.image}
            alt={`Sơ đồ mặt bằng ${active.label}`}
            className="h-auto w-full object-contain"
          />
          <button
            type="button"
            onClick={() => setLightboxIdx(activeIdx)}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--navy-950)]/85 px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--navy-900)]"
          >
            <Expand className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Phóng to</span>
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-[var(--gold-600)]">Thông số mặt bằng</p>
            <h3 className="mt-1 font-display text-xl font-bold text-[var(--navy-900)]">
              {active.label}
            </h3>
          </div>
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
              <dt className="text-[var(--ink-600)]">Diện tích thông thủy / tim tường</dt>
              <dd className="font-semibold text-[var(--ink-900)]">{active.areaSqm} m²</dd>
            </div>
            <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
              <dt className="text-[var(--ink-600)]">Số phòng ngủ</dt>
              <dd className="font-semibold text-[var(--ink-900)]">{active.bedrooms} PN</dd>
            </div>
            <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
              <dt className="text-[var(--ink-600)]">Mức giá tham chiếu</dt>
              <dd className="font-bold text-[var(--navy-900)]">{active.priceHint}</dd>
            </div>
          </dl>
          {active.notes && (
            <p className="rounded-xl bg-[var(--surface-bg)] p-3.5 text-sm leading-relaxed text-[var(--ink-700)]">
              {active.notes}
            </p>
          )}
        </div>
      </div>

      <ImageLightbox
        images={floorplans.map((f) => f.image)}
        activeIndex={lightboxIdx}
        altPrefix="Mặt bằng"
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
}
