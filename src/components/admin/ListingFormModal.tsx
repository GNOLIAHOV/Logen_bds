"use client";

import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { PriceMillionInput } from "@/components/admin/PriceMillionInput";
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
  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[var(--surface-card)] p-6 shadow-lg">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
            {editingId ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
          </h2>
          <button type="button" onClick={onClose} className="p-1" aria-label="Đóng">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold">Tiêu đề *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold">Nhu cầu</label>
              <select
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
              >
                <option value="BUY">Mua bán</option>
                <option value="RENT">Cho thuê</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold">Loại hình</label>
              <input
                required
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Trạng thái</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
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
              <label className="block text-xs font-semibold">Khu vực</label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
              >
                {regionOptions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold">Quận / Huyện *</label>
              <input
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Thuộc dự án</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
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
            <label className="block text-xs font-semibold">Địa chỉ *</label>
            <input
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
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
              <label className="block text-xs font-semibold">Diện tích m² *</label>
              <input
                required
                type="number"
                step="0.5"
                value={areaSqm}
                onChange={(e) => setAreaSqm(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold">PN</label>
                <input
                  type="number"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">WC</label>
                <input
                  type="number"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-2.5 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">Pháp lý *</label>
              <input
                required
                value={legalStatus}
                onChange={(e) => setLegalStatus(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Hướng nhà</label>
              <input
                value={orientation}
                onChange={(e) => setOrientation(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold">Mô tả</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>

          <ImageUploader
            mode="public"
            values={images}
            maxFiles={10}
            label="Ảnh sản phẩm"
            onChange={setImages}
          />

          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            <span>Hiển thị ở mục Nổi bật</span>
          </label>

          <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm font-semibold"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[var(--navy-900)] px-5 py-2 text-sm font-semibold text-white"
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
