"use client";

import { Loader2, Send } from "lucide-react";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { LEGAL_STATUSES, ORIENTATIONS, PROPERTY_TYPES } from "@/lib/constants";
import { convertPriceInputUnit } from "@/lib/format";

export interface SubmissionEditValues {
  transactionType: "BUY" | "RENT";
  propertyType: string;
  region: string;
  district: string;
  address: string;
  areaSqm: string;
  bedrooms: string;
  bathrooms: string;
  orientation: string;
  priceUnit: "TY" | "TRIEU";
  priceValue: string;
  negotiable: boolean;
  title: string;
  legalStatus: string;
  description: string;
  images: string[];
  privateDocImages: string[];
  ownerName: string;
  ownerEmail: string;
}

interface SubmissionEditFormProps {
  values: SubmissionEditValues;
  regions: string[];
  saving: boolean;
  onChange: <K extends keyof SubmissionEditValues>(key: K, value: SubmissionEditValues[K]) => void;
  onPropertyTypeChange: (nextType: string) => void;
  onTransactionChange: (nextTx: "BUY" | "RENT") => void;
  onSubmit: (e: React.FormEvent) => void;
}

const INPUT_CLASS =
  "mt-1.5 h-10 w-full rounded-xl bg-[var(--surface-bg)] px-3.5 text-sm text-[var(--ink-900)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]";

const SELECT_CLASS =
  "mt-1.5 h-10 w-full rounded-xl bg-[var(--surface-bg)] px-3 text-sm leading-5 text-[var(--ink-900)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]";

/**
 * Self-service dossier edit and resubmit form shown when a submission is PENDING or NEEDS_INFO.
 */
export function SubmissionEditForm({
  values,
  regions,
  saving,
  onChange,
  onPropertyTypeChange,
  onTransactionChange,
  onSubmit,
}: SubmissionEditFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-6 rounded-3xl bg-[var(--surface-card)] p-6 shadow-md sm:p-8"
    >
      <div>
        <h3 className="font-display text-lg font-bold text-[var(--navy-900)]">
          Chỉnh sửa và bổ sung thông tin hồ sơ
        </h3>
        <p className="mt-1 text-xs text-[var(--ink-600)]">
          Cập nhật các mục còn thiếu rồi bấm gửi duyệt lại ở cuối trang.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-[var(--navy-900)]">Nhu cầu</label>
          <div className="mt-1.5 grid grid-cols-2 gap-2 rounded-xl bg-[var(--surface-bg)] p-1">
            <button
              type="button"
              onClick={() => onTransactionChange("BUY")}
              className={`rounded-lg py-2 text-sm font-semibold transition-colors ${
                values.transactionType === "BUY"
                  ? "bg-[var(--navy-900)] text-white"
                  : "text-[var(--ink-700)]"
              }`}
            >
              Cần bán
            </button>
            <button
              type="button"
              onClick={() => onTransactionChange("RENT")}
              className={`rounded-lg py-2 text-sm font-semibold transition-colors ${
                values.transactionType === "RENT"
                  ? "bg-[var(--navy-900)] text-white"
                  : "text-[var(--ink-700)]"
              }`}
            >
              Cho thuê
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="fix-type" className="block text-xs font-semibold text-[var(--navy-900)]">
            Loại bất động sản
          </label>
          <select
            id="fix-type"
            value={values.propertyType}
            onChange={(e) => onPropertyTypeChange(e.target.value)}
            className={SELECT_CLASS}
          >
            {PROPERTY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="fix-region" className="block text-xs font-semibold text-[var(--navy-900)]">
            Khu vực
          </label>
          <select
            id="fix-region"
            value={values.region}
            onChange={(e) => onChange("region", e.target.value)}
            className={SELECT_CLASS}
          >
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="fix-district" className="block text-xs font-semibold text-[var(--navy-900)]">
            Quận / Huyện
          </label>
          <input
            id="fix-district"
            type="text"
            required
            value={values.district}
            onChange={(e) => onChange("district", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="fix-legal" className="block text-xs font-semibold text-[var(--navy-900)]">
            Pháp lý hiện có
          </label>
          <select
            id="fix-legal"
            value={values.legalStatus}
            onChange={(e) => onChange("legalStatus", e.target.value)}
            className={SELECT_CLASS}
          >
            {LEGAL_STATUSES.map((ls) => (
              <option key={ls} value={ls}>
                {ls}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="fix-address" className="block text-xs font-semibold text-[var(--navy-900)]">
          Địa chỉ cụ thể / Tên dự án
        </label>
        <input
          id="fix-address"
          type="text"
          required
          value={values.address}
          onChange={(e) => onChange("address", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <div>
          <label htmlFor="fix-area" className="block text-xs font-semibold text-[var(--navy-900)]">
            Diện tích (m²)
          </label>
          <input
            id="fix-area"
            type="number"
            min={1}
            step="0.5"
            required
            value={values.areaSqm}
            onChange={(e) => onChange("areaSqm", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        {values.propertyType !== "Đất nền" && (
          <>
            <div>
              <label htmlFor="fix-pn" className="block text-xs font-semibold text-[var(--navy-900)]">
                Phòng ngủ
              </label>
              <input
                id="fix-pn"
                type="number"
                min={0}
                max={20}
                value={values.bedrooms}
                onChange={(e) => onChange("bedrooms", e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="fix-wc" className="block text-xs font-semibold text-[var(--navy-900)]">
                Phòng tắm
              </label>
              <input
                id="fix-wc"
                type="number"
                min={0}
                max={20}
                value={values.bathrooms}
                onChange={(e) => onChange("bathrooms", e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </>
        )}
        <div>
          <label htmlFor="fix-orient" className="block text-xs font-semibold text-[var(--navy-900)]">
            Hướng
          </label>
          <select
            id="fix-orient"
            value={values.orientation}
            onChange={(e) => onChange("orientation", e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">Chưa rõ</option>
            {ORIENTATIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="fix-price" className="text-xs font-semibold text-[var(--navy-900)]">
              Giá mong muốn ({values.priceUnit === "TY" ? "Tỷ VNĐ" : "Triệu VNĐ"})
            </label>
            <div className="flex rounded-lg bg-[var(--surface-bg)] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => {
                  onChange(
                    "priceValue",
                    convertPriceInputUnit(values.priceValue, values.priceUnit, "TRIEU"),
                  );
                  onChange("priceUnit", "TRIEU");
                }}
                className={`rounded px-2 py-0.5 ${
                  values.priceUnit === "TRIEU" ? "bg-[var(--navy-900)] text-white" : ""
                }`}
              >
                Triệu
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange(
                    "priceValue",
                    convertPriceInputUnit(values.priceValue, values.priceUnit, "TY"),
                  );
                  onChange("priceUnit", "TY");
                }}
                className={`rounded px-2 py-0.5 ${
                  values.priceUnit === "TY" ? "bg-[var(--navy-900)] text-white" : ""
                }`}
              >
                Tỷ
              </button>
            </div>
          </div>
          <input
            id="fix-price"
            type="number"
            min={0}
            step="0.1"
            disabled={values.negotiable}
            value={values.priceValue}
            onChange={(e) => onChange("priceValue", e.target.value)}
            className={`${INPUT_CLASS} disabled:bg-[var(--surface-muted)]`}
          />
          <label className="mt-1.5 inline-flex items-center gap-2 text-xs text-[var(--ink-600)]">
            <input
              type="checkbox"
              checked={values.negotiable}
              onChange={(e) => onChange("negotiable", e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--navy-900)]"
            />
            <span>Để giá thỏa thuận</span>
          </label>
        </div>

        <div>
          <label htmlFor="fix-title" className="block text-xs font-semibold text-[var(--navy-900)]">
            Tiêu đề tin đăng
          </label>
          <input
            id="fix-title"
            type="text"
            value={values.title}
            onChange={(e) => onChange("title", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <label htmlFor="fix-desc" className="block text-xs font-semibold text-[var(--navy-900)]">
          Mô tả hiện trạng & điều kiện giao dịch
        </label>
        <textarea
          id="fix-desc"
          rows={4}
          value={values.description}
          onChange={(e) => onChange("description", e.target.value)}
          className="mt-1.5 w-full rounded-xl bg-[var(--surface-bg)] p-3.5 text-sm text-[var(--ink-900)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]"
        />
      </div>

      <ImageUploader
        mode="public"
        values={values.images}
        maxFiles={8}
        label="Ảnh bất động sản công khai (tối đa 8 ảnh)"
        helperText="Bổ sung ảnh phòng khách, phòng ngủ, bếp, WC hoặc mặt tiền."
        onChange={(next) => onChange("images", next)}
      />

      <div className="rounded-2xl bg-[var(--gold-100)]/45 p-4">
        <ImageUploader
          mode="private"
          values={values.privateDocImages}
          maxFiles={4}
          label="Ảnh giấy tờ pháp lý (bảo mật nội bộ, không hiển thị công khai)"
          helperText="Tải thêm ảnh Sổ hồng/Sổ đỏ hoặc HĐMB nếu bộ phận kiểm duyệt yêu cầu bổ sung."
          onChange={(next) => onChange("privateDocImages", next)}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="fix-name" className="block text-xs font-semibold text-[var(--navy-900)]">
            Họ tên chủ nhà / người gửi
          </label>
          <input
            id="fix-name"
            type="text"
            required
            value={values.ownerName}
            onChange={(e) => onChange("ownerName", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="fix-email" className="block text-xs font-semibold text-[var(--navy-900)]">
            Email nhận thông báo (tùy chọn)
          </label>
          <input
            id="fix-email"
            type="email"
            value={values.ownerEmail}
            onChange={(e) => onChange("ownerEmail", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex w-full whitespace-nowrap items-center justify-center gap-2 rounded-full bg-[var(--gold-500)] px-6 py-3.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)] disabled:opacity-60"
      >
        {saving ? (
          <Loader2 className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Send className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{saving ? "Đang lưu cập nhật…" : "Lưu bổ sung & gửi duyệt lại"}</span>
      </button>
    </form>
  );
}
