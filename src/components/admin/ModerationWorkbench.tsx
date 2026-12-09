"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Loader2,
  Phone,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { PriceMillionInput } from "@/components/admin/PriceMillionInput";
import { mergeRegionOptions } from "@/lib/constants";
import {
  formatPriceMillion,
  LISTING_STATUS_LABELS,
  safeParseJsonArray,
} from "@/lib/format";

export interface AdminListingRecord {
  id: string;
  slug: string;
  code: string;
  title: string;
  transactionType: string;
  propertyType: string;
  region: string;
  district: string;
  address: string;
  priceMillion: number | null;
  areaSqm: number;
  bedrooms: number | null;
  bathrooms: number | null;
  orientation: string;
  legalStatus: string;
  description: string;
  imagesJson: string;
  privateDocImagesJson: string;
  status: string;
  source: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  submissionCode: string | null;
  moderationNote: string;
  featured: boolean;
  projectId: string | null;
  createdAt: string;
}

interface ModerationWorkbenchProps {
  initialItems: AdminListingRecord[];
  projects: { id: string; name: string }[];
  regions: string[];
  initialSelectedId?: string;
}

const FILTER_TABS = [
  { id: "PENDING", label: "Chờ duyệt" },
  { id: "NEEDS_INFO", label: "Cần bổ sung" },
  { id: "PUBLISHED", label: "Đã duyệt" },
  { id: "REJECTED", label: "Từ chối" },
];

export function ModerationWorkbench({
  initialItems,
  projects,
  regions,
  initialSelectedId,
}: ModerationWorkbenchProps) {
  const router = useRouter();
  const [items, setItems] = useState<AdminListingRecord[]>(initialItems);

  const initialPick =
    initialItems.find((x) => x.id === initialSelectedId) ||
    initialItems.find((x) => x.status === "PENDING") ||
    initialItems[0] ||
    null;

  const initialTab =
    initialPick && FILTER_TABS.some((t) => t.id === initialPick.status)
      ? initialPick.status
      : "PENDING";

  const [statusTab, setStatusTab] = useState<string>(initialTab);
  const [selectedId, setSelectedId] = useState<string | null>(initialPick?.id || null);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const regionOptions = useMemo(() => {
    return mergeRegionOptions(
      regions,
      items.map((x) => x.region),
    );
  }, [regions, items]);

  const visibleList = items.filter((i) => i.status === statusTab);
  const selected =
    items.find((i) => i.id === selectedId) || visibleList[0] || null;

  const [saving, setSaving] = useState(false);

  // Editable state synced whenever user picks a row
  const [title, setTitle] = useState(selected?.title || "");
  const [transactionType, setTransactionType] = useState(selected?.transactionType || "BUY");
  const [propertyType, setPropertyType] = useState(selected?.propertyType || "Căn hộ");
  const [region, setRegion] = useState(selected?.region || regions[0] || "TP.HCM");
  const [district, setDistrict] = useState(selected?.district || "");
  const [address, setAddress] = useState(selected?.address || "");
  const [priceMillionValue, setPriceMillionValue] = useState<number | null>(
    selected?.priceMillion ?? null,
  );
  const [areaSqm, setAreaSqm] = useState(selected ? String(selected.areaSqm) : "");
  const [bedrooms, setBedrooms] = useState(
    selected?.bedrooms !== null && selected?.bedrooms !== undefined
      ? String(selected.bedrooms)
      : "",
  );
  const [bathrooms, setBathrooms] = useState(
    selected?.bathrooms !== null && selected?.bathrooms !== undefined
      ? String(selected.bathrooms)
      : "",
  );
  const [orientation, setOrientation] = useState(selected?.orientation || "");
  const [legalStatus, setLegalStatus] = useState(selected?.legalStatus || "Sổ hồng riêng");
  const [description, setDescription] = useState(selected?.description || "");
  const [images, setImages] = useState<string[]>(
    selected ? safeParseJsonArray<string>(selected.imagesJson) : [],
  );
  const [privateDocs, setPrivateDocs] = useState<string[]>(
    selected ? safeParseJsonArray<string>(selected.privateDocImagesJson) : [],
  );
  const [moderationNote, setModerationNote] = useState(selected?.moderationNote || "");
  const [projectId, setProjectId] = useState(selected?.projectId || "");

  const loadIntoEditor = (row: AdminListingRecord) => {
    setSelectedId(row.id);
    setTitle(row.title);
    setTransactionType(row.transactionType);
    setPropertyType(row.propertyType);
    setRegion(row.region);
    setDistrict(row.district);
    setAddress(row.address);
    setPriceMillionValue(row.priceMillion ?? null);
    setAreaSqm(String(row.areaSqm));
    setBedrooms(
      row.bedrooms !== null && row.bedrooms !== undefined ? String(row.bedrooms) : "",
    );
    setBathrooms(
      row.bathrooms !== null && row.bathrooms !== undefined ? String(row.bathrooms) : "",
    );
    setOrientation(row.orientation || "");
    setLegalStatus(row.legalStatus);
    setDescription(row.description || "");
    setImages(safeParseJsonArray<string>(row.imagesJson));
    setPrivateDocs(safeParseJsonArray<string>(row.privateDocImagesJson));
    setModerationNote(row.moderationNote || "");
    setProjectId(row.projectId || "");
  };

  const handleAction = async (nextStatus: "PUBLISHED" | "NEEDS_INFO" | "REJECTED") => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/listings/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          transactionType,
          propertyType,
          region,
          district,
          address,
          priceMillion: priceMillionValue,
          areaSqm: Number(areaSqm),
          bedrooms: bedrooms.trim() ? Number(bedrooms) : null,
          bathrooms: bathrooms.trim() ? Number(bathrooms) : null,
          orientation,
          legalStatus,
          description,
          images,
          privateDocImages: privateDocs,
          moderationNote,
          projectId: projectId || null,
          status: nextStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể cập nhật hồ sơ.");
        return;
      }

      const updated: AdminListingRecord = {
        ...selected,
        ...data.item,
        createdAt: selected.createdAt,
      };
      const nextList = items.map((x) => (x.id === updated.id ? updated : x));
      setItems(nextList);

      toast.success(
        nextStatus === "PUBLISHED"
          ? "Đã duyệt và đăng tin công khai lên website!"
          : nextStatus === "NEEDS_INFO"
            ? "Đã lưu ghi chú và chuyển sang Cần bổ sung."
            : "Đã từ chối hồ sơ tin này.",
      );

      const nextSameTab = nextList.find((x) => x.status === statusTab && x.id !== updated.id);
      if (nextSameTab) {
        loadIntoEditor(nextSameTab);
      }
      router.refresh();
    } catch {
      toast.error("Lỗi kết nối khi lưu.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[var(--navy-900)]">
            Bàn duyệt tin chủ nhà gửi
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-600)]">
            Kiểm tra giấy tờ riêng tư bên trái, chuẩn hóa nội dung công khai bên phải rồi bấm duyệt.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((t) => {
            const count = items.filter((i) => i.status === t.id).length;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setStatusTab(t.id);
                  const first = items.find((i) => i.status === t.id);
                  if (first) loadIntoEditor(first);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  statusTab === t.id
                    ? "bg-[var(--navy-900)] text-white"
                    : "border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-700)]"
                }`}
              >
                {t.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Queue strip */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {visibleList.length === 0 ? (
          <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 text-sm text-[var(--ink-600)]">
            Không có hồ sơ nào ở trạng thái &ldquo;{LISTING_STATUS_LABELS[statusTab]}&rdquo;.
          </p>
        ) : (
          visibleList.map((row) => (
            <button
              key={row.id}
              type="button"
              onClick={() => loadIntoEditor(row)}
              className={`w-[250px] shrink-0 rounded-xl border p-3 text-left transition-colors ${
                selected?.id === row.id
                  ? "border-[var(--navy-900)] bg-[var(--navy-900)] text-white"
                  : "border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--gold-100)]/40"
              }`}
            >
              <p className="truncate text-xs font-bold">
                {row.submissionCode || row.code}
              </p>
              <p className="mt-0.5 truncate text-sm font-semibold">{row.title}</p>
              <p
                className={`mt-1 flex flex-wrap gap-x-2 text-xs ${
                  selected?.id === row.id ? "text-white/75" : "text-[var(--ink-600)]"
                }`}
              >
                <span>{row.ownerName || "Nội bộ đăng"}</span>
                <span>{formatPriceMillion(row.priceMillion, row.transactionType)}</span>
              </p>
            </button>
          ))
        )}
      </div>

      {selected && (
        <div className="grid gap-6 xl:grid-cols-[1fr_1.45fr]">
          {/* Left Column: Private Owner & Legal Docs */}
          <div className="space-y-5">
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[var(--navy-900)]">
                  Thông tin chủ nhà (Nội bộ)
                </h2>
                <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-xs font-semibold">
                  {LISTING_STATUS_LABELS[selected.status]}
                </span>
              </div>

              <div className="mt-4 space-y-2.5 text-sm">
                <p>
                  <span className="text-[var(--ink-600)]">Người gửi: </span>
                  <strong className="text-[var(--ink-900)]">{selected.ownerName || "Chưa rõ"}</strong>
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[var(--ink-600)]">Điện thoại: </span>
                  <strong className="text-[var(--navy-900)]">{selected.ownerPhone || "Chưa có"}</strong>
                  {selected.ownerPhone && (
                    <>
                      <a
                        href={`tel:${selected.ownerPhone}`}
                        className="inline-flex items-center gap-1 rounded-full bg-[var(--navy-900)] px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        <Phone className="h-3 w-3" aria-hidden="true" />
                        <span>Gọi xác minh</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(selected.ownerPhone);
                          toast.success("Đã copy số điện thoại.");
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-2.5 py-1 text-xs"
                      >
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Copy</span>
                      </button>
                    </>
                  )}
                </div>
                {selected.ownerEmail && (
                  <p>
                    <span className="text-[var(--ink-600)]">Email: </span>
                    <span>{selected.ownerEmail}</span>
                  </p>
                )}
                {selected.submissionCode && (
                  <p className="text-xs text-[var(--ink-600)]">
                    Mã hồ sơ: <strong>{selected.submissionCode}</strong>
                  </p>
                )}
              </div>
            </section>

            {/* Private Legal Doc Viewer + Admin Upload */}
            <section className="rounded-2xl border border-[var(--gold-500)]/40 bg-[var(--surface-card)] p-5">
              <div className="mb-3 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-[var(--gold-600)]" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-[var(--navy-900)]">
                  Ảnh giấy tờ pháp lý (Riêng tư)
                </h2>
              </div>
              <ImageUploader
                mode="private"
                values={privateDocs}
                maxFiles={8}
                previewBaseUrl="/api/admin/private-files"
                helperText="Ảnh tải qua cổng bảo mật nội bộ. Bạn có thể tải thêm giấy tờ sau khi chủ nhà gửi qua Zalo."
                onChange={setPrivateDocs}
              />
            </section>

            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
              <label
                htmlFor="mod-note"
                className="block font-display text-sm font-bold text-[var(--navy-900)]"
              >
                Ghi chú kiểm duyệt nội bộ
              </label>
              <textarea
                id="mod-note"
                rows={3}
                value={moderationNote}
                onChange={(e) => setModerationNote(e.target.value)}
                placeholder="Ghi lại kết quả gọi xác minh, những giấy tờ còn thiếu hoặc lý do từ chối…"
                className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </section>
          </div>

          {/* Right Column: Editable Public Fields */}
          <div className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
              Chuẩn hóa nội dung công khai
            </h2>

            <div>
              <label className="block text-xs font-semibold">Tiêu đề tin đăng</label>
              <input
                type="text"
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
                <label className="block text-xs font-semibold">Loại BĐS</label>
                <input
                  type="text"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Pháp lý</label>
                <input
                  type="text"
                  value={legalStatus}
                  onChange={(e) => setLegalStatus(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                />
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
                <label className="block text-xs font-semibold">Quận / Huyện</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Thuộc dự án (nếu có)</label>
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
              <label className="block text-xs font-semibold">Địa chỉ</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-5">
              <div className="sm:col-span-2">
                <PriceMillionInput
                  valueMillion={priceMillionValue}
                  transactionType={transactionType}
                  label="Mức giá"
                  onChange={setPriceMillionValue}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Diện tích (m²)</label>
                <input
                  type="number"
                  step="0.5"
                  value={areaSqm}
                  onChange={(e) => setAreaSqm(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">PN</label>
                <input
                  type="number"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">WC</label>
                <input
                  type="number"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold">Hướng</label>
              <input
                type="text"
                value={orientation}
                onChange={(e) => setOrientation(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold">Mô tả chi tiết</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </div>

            <ImageUploader
              mode="public"
              values={images}
              maxFiles={12}
              label="Ảnh công khai hiển thị trên web"
              helperText="Bạn có thể tải thêm ảnh mới, đặt ảnh bìa hoặc xóa ảnh kém chất lượng."
              onChange={setImages}
            />

            {/* Sticky Action Bar */}
            <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-5">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleAction("PUBLISHED")}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--success-700)] px-5 py-2.5 text-sm font-bold text-white hover:opacity-90 disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Duyệt & Đăng lên web</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleAction("NEEDS_INFO")}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--warning-100)] px-4 py-2.5 text-sm font-bold text-[var(--warning-700)] hover:opacity-90 disabled:opacity-60"
              >
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                <span>Lưu & Cần bổ sung</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleAction("REJECTED")}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--danger-100)] px-4 py-2.5 text-sm font-bold text-[var(--danger-700)] hover:opacity-90 disabled:opacity-60"
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
                <span>Từ chối</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
