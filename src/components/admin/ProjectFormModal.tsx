"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MapPin,
  RefreshCw,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { PriceMillionInput } from "@/components/admin/PriceMillionInput";
import {
  CommuteTimesEditor,
  FloorplansTimelineEditor,
  type CommuteItem,
  type FloorplanDraft,
  type TimelineItem,
} from "@/components/admin/ProjectSubEditors";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { parseLatLngInput } from "@/lib/constants";

const FIELD_INPUT_CLASS =
  "h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm text-[var(--ink-900)] outline-none transition-colors focus:border-[var(--navy-900)]";
const FIELD_TEXTAREA_CLASS =
  "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-sm text-[var(--ink-900)] outline-none transition-colors focus:border-[var(--navy-900)]";

export type ProjectModalTab = "general" | "details" | "floorplans" | "media";

const MODAL_TABS: { id: ProjectModalTab; label: string }[] = [
  { id: "general", label: "Thông tin chung" },
  { id: "details", label: "Mô tả & Tiện ích" },
  { id: "floorplans", label: "Mặt bằng & Tiến độ" },
  { id: "media", label: "Hình ảnh & Bản đồ" },
];

export interface ProjectFormModalProps {
  open: boolean;
  editingId: string | null;
  saving: boolean;
  activeTab: ProjectModalTab;
  setActiveTab: (tab: ProjectModalTab) => void;
  formError: { message: string; tab?: ProjectModalTab } | null;
  clearFormError: () => void;
  regionOptions: string[];
  name: string;
  setName: (v: string) => void;
  status: string;
  setStatus: (v: string) => void;
  region: string;
  setRegion: (v: string) => void;
  district: string;
  setDistrict: (v: string) => void;
  address: string;
  setAddress: (v: string) => void;
  propertyType: string;
  setPropertyType: (v: string) => void;
  priceFromMillion: number | null;
  onPriceMillionChange: (v: number | null) => void;
  priceLabel: string;
  setPriceLabel: (v: string) => void;
  onSyncPriceLabel: () => void;
  areaScale: string;
  setAreaScale: (v: string) => void;
  legalStatus: string;
  setLegalStatus: (v: string) => void;
  handoverTime: string;
  setHandoverTime: (v: string) => void;
  summary: string;
  setSummary: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  highlightsText: string;
  setHighlightsText: (v: string) => void;
  amenitiesText: string;
  setAmenitiesText: (v: string) => void;
  commuteTimes: CommuteItem[];
  setCommuteTimes: React.Dispatch<React.SetStateAction<CommuteItem[]>>;
  floorplans: FloorplanDraft[];
  setFloorplans: React.Dispatch<React.SetStateAction<FloorplanDraft[]>>;
  timeline: TimelineItem[];
  setTimeline: React.Dispatch<React.SetStateAction<TimelineItem[]>>;
  mapQuery: string;
  setMapQuery: (v: string) => void;
  latitude: string;
  setLatitude: (v: string) => void;
  longitude: string;
  setLongitude: (v: string) => void;
  images: string[];
  setImages: (v: string[]) => void;
  featured: boolean;
  setFeatured: (v: boolean) => void;
  sortOrder: string;
  setSortOrder: (v: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ProjectFormModal(props: ProjectFormModalProps) {
  const {
    open,
    editingId,
    saving,
    activeTab,
    setActiveTab,
    formError,
    clearFormError,
    regionOptions,
    name,
    setName,
    status,
    setStatus,
    region,
    setRegion,
    district,
    setDistrict,
    address,
    setAddress,
    propertyType,
    setPropertyType,
    priceFromMillion,
    onPriceMillionChange,
    priceLabel,
    setPriceLabel,
    onSyncPriceLabel,
    areaScale,
    setAreaScale,
    legalStatus,
    setLegalStatus,
    handoverTime,
    setHandoverTime,
    summary,
    setSummary,
    description,
    setDescription,
    highlightsText,
    setHighlightsText,
    amenitiesText,
    setAmenitiesText,
    commuteTimes,
    setCommuteTimes,
    floorplans,
    setFloorplans,
    timeline,
    setTimeline,
    mapQuery,
    setMapQuery,
    latitude,
    setLatitude,
    longitude,
    setLongitude,
    images,
    setImages,
    featured,
    setFeatured,
    sortOrder,
    setSortOrder,
    onClose,
    onSubmit,
  } = props;

  const [coordPaste, setCoordPaste] = useState("");
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    if (open && formError) {
      scrollBodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [open, formError]);

  useEffect(() => {
    if (open) {
      scrollBodyRef.current?.scrollTo({ top: 0 });
    }
  }, [open, activeTab]);

  if (!open || typeof document === "undefined") return null;

  const activeIdx = MODAL_TABS.findIndex((t) => t.id === activeTab);
  const canPrev = activeIdx > 0;
  const canNext = activeIdx >= 0 && activeIdx < MODAL_TABS.length - 1;

  function handleCoordPasteChange(raw: string) {
    setCoordPaste(raw);
    const parsed = parseLatLngInput(raw);
    if (parsed) {
      setLatitude(parsed.lat);
      setLongitude(parsed.lng);
      clearFormError();
      toast.success(`Đã tách tọa độ: ${parsed.lat}, ${parsed.lng}`);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        className="flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl bg-[var(--surface-card)] shadow-2xl sm:max-h-[90vh] sm:rounded-2xl"
      >
        {/* Sticky Modal Header */}
        <div className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 pt-4 pb-3 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2
                id="project-modal-title"
                className="font-display text-lg font-bold text-[var(--navy-900)]"
              >
                {editingId ? "Chỉnh sửa dự án" : "Thêm dự án mới"}
              </h2>
              {name.trim() && (
                <p className="truncate text-xs text-[var(--ink-600)]">{name}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              aria-label="Đóng hộp thoại"
              className="shrink-0 rounded-lg p-1.5 text-[var(--ink-600)] hover:bg-[var(--surface-muted)] hover:text-[var(--navy-900)]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Các phần thông tin dự án"
            className="mt-3 grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:gap-2"
          >
            {MODAL_TABS.map((tab, idx) => {
              const isActive = activeTab === tab.id;
              const hasTabError = formError?.tab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 whitespace-nowrap items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:justify-start ${
                    isActive
                      ? "bg-[var(--navy-900)] text-white"
                      : "border border-[var(--border-subtle)] bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  <span>
                    {idx + 1}. {tab.label}
                  </span>
                  {hasTabError && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[var(--danger-700)]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Body + Sticky Footer */}
        <form
          noValidate
          onSubmit={onSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div
            ref={scrollBodyRef}
            className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-6"
          >
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[var(--danger-700)]/25 bg-[var(--danger-100)] px-3.5 py-2.5 text-xs font-medium text-[var(--danger-700)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{formError.message}</span>
              </div>
            )}

            {activeTab === "general" && (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="proj-name"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-700)]"
                    >
                      Tên dự án *
                    </label>
                    <input
                      id="proj-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        clearFormError();
                      }}
                      placeholder="VD: River City An Phú"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="proj-status"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-700)]"
                    >
                      Trạng thái
                    </label>
                    <select
                      id="proj-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className={FIELD_INPUT_CLASS}
                    >
                      <option value="OPENING">Đang mở bán</option>
                      <option value="UPCOMING">Sắp mở bán</option>
                      <option value="HANDED_OVER">Đã bàn giao</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="proj-region"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-700)]"
                    >
                      Khu vực *
                    </label>
                    <select
                      id="proj-region"
                      value={region}
                      onChange={(e) => {
                        setRegion(e.target.value);
                        clearFormError();
                      }}
                      className={FIELD_INPUT_CLASS}
                    >
                      {regionOptions.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="proj-district"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-700)]"
                    >
                      Quận / Huyện *
                    </label>
                    <input
                      id="proj-district"
                      type="text"
                      value={district}
                      onChange={(e) => {
                        setDistrict(e.target.value);
                        clearFormError();
                      }}
                      placeholder="VD: TP. Thủ Đức"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="proj-type"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-700)]"
                    >
                      Loại hình *
                    </label>
                    <input
                      id="proj-type"
                      type="text"
                      value={propertyType}
                      onChange={(e) => {
                        setPropertyType(e.target.value);
                        clearFormError();
                      }}
                      placeholder="VD: Căn hộ cao tầng"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="proj-address"
                    className="mb-1 block text-xs font-semibold text-[var(--ink-700)]"
                  >
                    Địa chỉ dự án *
                  </label>
                  <input
                    id="proj-address"
                    type="text"
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      clearFormError();
                    }}
                    placeholder="VD: Mặt tiền Mai Chí Thọ, An Phú, TP. Thủ Đức"
                    className={FIELD_INPUT_CLASS}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="proj-scale"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-700)]"
                    >
                      Quy mô *
                    </label>
                    <input
                      id="proj-scale"
                      type="text"
                      value={areaScale}
                      onChange={(e) => {
                        setAreaScale(e.target.value);
                        clearFormError();
                      }}
                      placeholder="VD: 4,2 ha • 1.200 căn"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="proj-legal"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-700)]"
                    >
                      Pháp lý *
                    </label>
                    <input
                      id="proj-legal"
                      type="text"
                      value={legalStatus}
                      onChange={(e) => {
                        setLegalStatus(e.target.value);
                        clearFormError();
                      }}
                      placeholder="VD: Giấy phép xây dựng & HĐMB"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="proj-handover"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-700)]"
                    >
                      Bàn giao *
                    </label>
                    <input
                      id="proj-handover"
                      type="text"
                      value={handoverTime}
                      onChange={(e) => {
                        setHandoverTime(e.target.value);
                        clearFormError();
                      }}
                      placeholder="VD: Quý 4/2027"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="grid items-start gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4 sm:grid-cols-2">
                  <PriceMillionInput
                    label="Giá khởi điểm"
                    transactionType="BUY"
                    valueMillion={priceFromMillion}
                    onChange={onPriceMillionChange}
                  />
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label
                        htmlFor="proj-price-label"
                        className="text-xs font-semibold text-[var(--ink-700)]"
                      >
                        Nhãn giá hiển thị *
                      </label>
                      <button
                        type="button"
                        onClick={onSyncPriceLabel}
                        className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-[var(--navy-900)] hover:bg-[var(--surface-muted)]"
                      >
                        <RefreshCw className="h-3 w-3" aria-hidden="true" />
                        <span>Đồng bộ theo giá</span>
                      </button>
                    </div>
                    <input
                      id="proj-price-label"
                      type="text"
                      value={priceLabel}
                      onChange={(e) => {
                        setPriceLabel(e.target.value);
                        clearFormError();
                      }}
                      placeholder="VD: Từ 4,2 tỷ"
                      className={FIELD_INPUT_CLASS}
                    />
                    <p className="mt-1 text-xs text-[var(--ink-600)]">
                      Tự đồng bộ khi đổi giá khởi điểm, hoặc nhập khoảng giá tùy chỉnh.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "details" && (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="proj-summary"
                    className="mb-1 block text-xs font-semibold text-[var(--ink-700)]"
                  >
                    Tóm tắt ngắn *
                  </label>
                  <textarea
                    id="proj-summary"
                    rows={2}
                    value={summary}
                    onChange={(e) => {
                      setSummary(e.target.value);
                      clearFormError();
                    }}
                    placeholder="Tóm tắt vị trí, điểm mạnh cốt lõi hiển thị ở thẻ dự án…"
                    className={FIELD_TEXTAREA_CLASS}
                  />
                </div>

                <div>
                  <label
                    htmlFor="proj-description"
                    className="mb-1 block text-xs font-semibold text-[var(--ink-700)]"
                  >
                    Mô tả tổng quan *
                  </label>
                  <textarea
                    id="proj-description"
                    rows={4}
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      clearFormError();
                    }}
                    placeholder="Giới thiệu chi tiết quy hoạch, chủ đầu tư, tiềm năng kết nối và chính sách…"
                    className={FIELD_TEXTAREA_CLASS}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="proj-highlights"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-700)]"
                    >
                      Điểm nổi bật (mỗi dòng 1 ý)
                    </label>
                    <textarea
                      id="proj-highlights"
                      rows={4}
                      value={highlightsText}
                      onChange={(e) => setHighlightsText(e.target.value)}
                      placeholder={"Sở hữu lâu dài\nMật độ xây dựng 28%\nThanh toán giãn 24 tháng"}
                      className={FIELD_TEXTAREA_CLASS}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="proj-amenities"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-700)]"
                    >
                      Tiện ích nội khu (mỗi dòng 1 mục)
                    </label>
                    <textarea
                      id="proj-amenities"
                      rows={4}
                      value={amenitiesText}
                      onChange={(e) => setAmenitiesText(e.target.value)}
                      placeholder={"Hồ bơi tràn bờ\nCông viên ven sông\nPhòng gym & spa"}
                      className={FIELD_TEXTAREA_CLASS}
                    />
                  </div>
                </div>

                <CommuteTimesEditor
                  commuteTimes={commuteTimes}
                  setCommuteTimes={setCommuteTimes}
                />
              </div>
            )}

            {activeTab === "floorplans" && (
              <FloorplansTimelineEditor
                floorplans={floorplans}
                setFloorplans={setFloorplans}
                timeline={timeline}
                setTimeline={setTimeline}
              />
            )}

            {activeTab === "media" && (
              <div className="space-y-5">
                <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4">
                  <div className="flex items-start gap-2">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--navy-900)]"
                      aria-hidden="true"
                    />
                    <div>
                      <h4 className="text-sm font-semibold text-[var(--navy-900)]">
                        Vị trí & Tọa độ bản đồ
                      </h4>
                      <p className="text-xs text-[var(--ink-600)]">
                        Dán nhanh cặp tọa độ hoặc liên kết Google Maps để tự tách vĩ độ và kinh độ.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="proj-coord-paste"
                      className="mb-1 block text-xs font-medium text-[var(--ink-700)]"
                    >
                      Dán tọa độ Google Maps
                    </label>
                    <input
                      id="proj-coord-paste"
                      type="text"
                      value={coordPaste}
                      onChange={(e) => handleCoordPasteChange(e.target.value)}
                      placeholder="VD: 10.776889, 106.700806 hoặc dán URL Google Maps"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="proj-map-query"
                        className="mb-1 block text-xs font-medium text-[var(--ink-700)]"
                      >
                        Từ khóa tìm bản đồ
                      </label>
                      <input
                        id="proj-map-query"
                        type="text"
                        value={mapQuery}
                        onChange={(e) => setMapQuery(e.target.value)}
                        placeholder="VD: River City An Phú Thủ Đức"
                        className={FIELD_INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="proj-lat"
                        className="mb-1 block text-xs font-medium text-[var(--ink-700)]"
                      >
                        Vĩ độ (Latitude)
                      </label>
                      <input
                        id="proj-lat"
                        type="text"
                        inputMode="decimal"
                        value={latitude}
                        onChange={(e) => {
                          setLatitude(e.target.value);
                          clearFormError();
                        }}
                        placeholder="10.7769"
                        className={FIELD_INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="proj-lng"
                        className="mb-1 block text-xs font-medium text-[var(--ink-700)]"
                      >
                        Kinh độ (Longitude)
                      </label>
                      <input
                        id="proj-lng"
                        type="text"
                        inputMode="decimal"
                        value={longitude}
                        onChange={(e) => {
                          setLongitude(e.target.value);
                          clearFormError();
                        }}
                        placeholder="106.7008"
                        className={FIELD_INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>

                <ImageUploader
                  mode="public"
                  values={images}
                  maxFiles={10}
                  label="Bộ ảnh dự án (tối đa 10 ảnh)"
                  onChange={setImages}
                />

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-4 py-3">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--navy-900)]">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="h-4 w-4 rounded border-[var(--border-subtle)]"
                    />
                    <span>Hiển thị ở mục Dự án nổi bật</span>
                  </label>
                  <div className="flex items-center gap-2 text-xs">
                    <label
                      htmlFor="proj-sort"
                      className="font-semibold text-[var(--ink-700)]"
                    >
                      Thứ tự ưu tiên
                    </label>
                    <input
                      id="proj-sort"
                      type="number"
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                      className="h-9 w-20 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2 text-center text-sm text-[var(--ink-900)] outline-none transition-colors focus:border-[var(--navy-900)]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sticky Modal Footer */}
          <div className="flex shrink-0 flex-col gap-2 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center justify-between gap-2 sm:justify-start">
              <button
                type="button"
                disabled={!canPrev}
                onClick={() => canPrev && setActiveTab(MODAL_TABS[activeIdx - 1].id)}
                className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-2 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--surface-muted)] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Bước trước</span>
              </button>
              <button
                type="button"
                disabled={!canNext}
                onClick={() => canNext && setActiveTab(MODAL_TABS[activeIdx + 1].id)}
                className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-2 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--surface-muted)] disabled:opacity-40"
              >
                <span>Tiếp theo</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="shrink-0 whitespace-nowrap rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm font-semibold text-[var(--ink-700)] hover:bg-[var(--surface-muted)]"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="shrink-0 whitespace-nowrap rounded-xl bg-[var(--navy-900)] px-5 py-2 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60"
              >
                {saving ? "Đang lưu…" : "Lưu dự án"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
