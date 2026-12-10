"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_INPUT,
  ADMIN_SELECT,
  ADMIN_TEXTAREA,
} from "@/components/admin/AdminPageHeader";
import { PriceMillionInput } from "@/components/admin/PriceMillionInput";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { LISTING_STATUS_LABELS } from "@/lib/format";

export interface ListingFormModalProps {
  open: boolean;
  editingId: string | null;
  saving: boolean;
  regionOptions: string[];
  projects: { id: string; name: string }[];
  title: string;
  setTitle: (v: string) => void;
  transactionType: string;
  setTransactionType: (v: string) => void;
  propertyType: string;
  setPropertyType: (v: string) => void;
  status: string;
  setStatus: (v: string) => void;
  region: string;
  setRegion: (v: string) => void;
  district: string;
  setDistrict: (v: string) => void;
  projectId: string;
  setProjectId: (v: string) => void;
  address: string;
  setAddress: (v: string) => void;
  priceMillionValue: number | null;
  setPriceMillionValue: (v: number | null) => void;
  areaSqm: string;
  setAreaSqm: (v: string) => void;
  bedrooms: string;
  setBedrooms: (v: string) => void;
  bathrooms: string;
  setBathrooms: (v: string) => void;
  legalStatus: string;
  setLegalStatus: (v: string) => void;
  orientation: string;
  setOrientation: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  images: string[];
  setImages: (v: string[]) => void;
  featured: boolean;
  setFeatured: (v: boolean) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ListingFormModal({
  open,
  editingId,
  saving,
  regionOptions,
  projects,
  title,
  setTitle,
  transactionType,
  setTransactionType,
  propertyType,
  setPropertyType,
  status,
  setStatus,
  region,
  setRegion,
  district,
  setDistrict,
  projectId,
  setProjectId,
  address,
  setAddress,
  priceMillionValue,
  setPriceMillionValue,
  areaSqm,
  setAreaSqm,
  bedrooms,
  setBedrooms,
  bathrooms,
  setBathrooms,
  legalStatus,
  setLegalStatus,
  orientation,
  setOrientation,
  description,
  setDescription,
  images,
  setImages,
  featured,
  setFeatured,
  onClose,
  onSubmit,
}: ListingFormModalProps) {
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, saving, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="listing-modal-title"
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-[var(--surface-card)] shadow-lg sm:rounded-3xl"
      >
        <div className="shrink-0 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 py-4">
          <h2
            id="listing-modal-title"
            className="font-display text-lg font-semibold text-[var(--navy-900)]"
          >
            {editingId ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
          </h2>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-full p-2 text-[var(--ink-600)] transition-colors hover:bg-[var(--surface-bg)] hover:text-[var(--navy-900)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            <div>
              <label htmlFor="listing-title" className="block text-xs font-semibold text-[var(--ink-900)]">
                Tiêu đề *
              </label>
              <input
                id="listing-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="listing-tx" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Nhu cầu
                </label>
                <select
                  id="listing-tx"
                  value={transactionType}
                  onChange={(e) => setTransactionType(e.target.value)}
                  className={`${ADMIN_SELECT} mt-1.5 w-full`}
                >
                  <option value="BUY">Mua bán</option>
                  <option value="RENT">Cho thuê</option>
                </select>
              </div>
              <div>
                <label htmlFor="listing-type" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Loại hình
                </label>
                <input
                  id="listing-type"
                  required
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className={ADMIN_INPUT}
                />
              </div>
              <div>
                <label htmlFor="listing-status" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Trạng thái
                </label>
                <select
                  id="listing-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className={`${ADMIN_SELECT} mt-1.5 w-full`}
                >
                  {Object.entries(LISTING_STATUS_LABELS).map(([k, l]) => (
                    <option key={k} value={k}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="listing-region" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Khu vực
                </label>
                <select
                  id="listing-region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className={`${ADMIN_SELECT} mt-1.5 w-full`}
                >
                  {regionOptions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="listing-district" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Quận / Huyện *
                </label>
                <input
                  id="listing-district"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className={ADMIN_INPUT}
                />
              </div>
              <div>
                <label htmlFor="listing-project" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Thuộc dự án
                </label>
                <select
                  id="listing-project"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className={`${ADMIN_SELECT} mt-1.5 w-full`}
                >
                  <option value="">Không gắn dự án</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="listing-address" className="block text-xs font-semibold text-[var(--ink-900)]">
                Địa chỉ *
              </label>
              <input
                id="listing-address"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <PriceMillionInput
                  valueMillion={priceMillionValue}
                  transactionType={transactionType}
                  label="Mức giá"
                  onChange={setPriceMillionValue}
                />
              </div>
              <div>
                <label htmlFor="listing-area" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Diện tích m² *
                </label>
                <input
                  id="listing-area"
                  required
                  type="number"
                  min={1}
                  step="0.5"
                  value={areaSqm}
                  onChange={(e) => setAreaSqm(e.target.value)}
                  className={ADMIN_INPUT}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="listing-bedrooms" className="block text-xs font-semibold text-[var(--ink-900)]">
                    PN
                  </label>
                  <input
                    id="listing-bedrooms"
                    type="number"
                    min={0}
                    max={50}
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                    className={ADMIN_INPUT}
                  />
                </div>
                <div>
                  <label htmlFor="listing-bathrooms" className="block text-xs font-semibold text-[var(--ink-900)]">
                    WC
                  </label>
                  <input
                    id="listing-bathrooms"
                    type="number"
                    min={0}
                    max={50}
                    value={bathrooms}
                    onChange={(e) => setBathrooms(e.target.value)}
                    className={ADMIN_INPUT}
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="listing-legal" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Pháp lý *
                </label>
                <input
                  id="listing-legal"
                  required
                  value={legalStatus}
                  onChange={(e) => setLegalStatus(e.target.value)}
                  className={ADMIN_INPUT}
                />
              </div>
              <div>
                <label htmlFor="listing-orientation" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Hướng nhà
                </label>
                <input
                  id="listing-orientation"
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value)}
                  className={ADMIN_INPUT}
                />
              </div>
            </div>

            <div>
              <label htmlFor="listing-description" className="block text-xs font-semibold text-[var(--ink-900)]">
                Mô tả
              </label>
              <textarea
                id="listing-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={ADMIN_TEXTAREA}
              />
            </div>

            <ImageUploader
              mode="public"
              values={images}
              maxFiles={10}
              label="Ảnh sản phẩm"
              onChange={setImages}
            />

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--ink-900)]">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              <span>Hiển thị ở mục Nổi bật</span>
            </label>
          </div>

          <div className="shrink-0 flex flex-wrap justify-end gap-2.5 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 py-3.5">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className={ADMIN_BTN_SECONDARY}
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className={ADMIN_BTN_PRIMARY}
            >
              {saving ? "Đang lưu…" : "Lưu sản phẩm"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
