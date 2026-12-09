"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { PriceMillionInput } from "@/components/admin/PriceMillionInput";
import {
  ProjectSubEditors,
  type CommuteItem,
  type FloorplanItem,
  type TimelineItem,
} from "@/components/admin/ProjectSubEditors";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { mergeRegionOptions } from "@/lib/constants";
import { PROJECT_STATUS_LABELS, safeParseJsonArray } from "@/lib/format";

export interface AdminProjectRecord {
  id: string;
  slug: string;
  code: string;
  name: string;
  status: string;
  region: string;
  district: string;
  address: string;
  propertyType: string;
  priceFromMillion: number | null;
  priceLabel: string;
  areaScale: string;
  legalStatus: string;
  handoverTime: string;
  summary: string;
  description: string;
  highlightsJson: string;
  amenitiesJson: string;
  commuteTimesJson: string;
  mapQuery: string;
  latitude: number | null;
  longitude: number | null;
  floorplansJson: string;
  timelineJson: string;
  imagesJson: string;
  featured: boolean;
  sortOrder: number;
}

interface ProjectAdminManagerProps {
  initialItems: AdminProjectRecord[];
  regions: string[];
}

export function ProjectAdminManager({ initialItems, regions }: ProjectAdminManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const regionOptions = useMemo(() => {
    return mergeRegionOptions(regions, items.map((p) => p.region));
  }, [regions, items]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [status, setStatus] = useState("OPENING");
  const [region, setRegion] = useState(regions[0] || "TP.HCM");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [propertyType, setPropertyType] = useState("Căn hộ cao tầng");
  const [priceFromMillion, setPriceFromMillion] = useState<number | null>(5000);
  const [priceLabel, setPriceLabel] = useState("Từ 5 tỷ");
  const [areaScale, setAreaScale] = useState("");
  const [legalStatus, setLegalStatus] = useState("Giấy phép xây dựng & HĐMB");
  const [handoverTime, setHandoverTime] = useState("Quý 4/2027");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [amenitiesText, setAmenitiesText] = useState("");
  const [commuteTimes, setCommuteTimes] = useState<CommuteItem[]>([]);
  const [floorplans, setFloorplans] = useState<FloorplanItem[]>([]);
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [mapQuery, setMapQuery] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [featured, setFeatured] = useState(false);
  const [sortOrder, setSortOrder] = useState("0");

  const openCreate = () => {
    setEditingId(null);
    setName("");
    setStatus("OPENING");
    setRegion(regions[0] || "TP.HCM");
    setDistrict("");
    setAddress("");
    setPropertyType("Căn hộ cao tầng");
    setPriceFromMillion(5000);
    setPriceLabel("Từ 5 tỷ");
    setAreaScale("");
    setLegalStatus("Giấy phép xây dựng & HĐMB");
    setHandoverTime("Quý 4/2027");
    setSummary("");
    setDescription("");
    setHighlightsText("");
    setAmenitiesText("");
    setCommuteTimes([]);
    setFloorplans([]);
    setTimeline([]);
    setMapQuery("");
    setLatitude("");
    setLongitude("");
    setImages([]);
    setFeatured(false);
    setSortOrder("0");
    setModalOpen(true);
  };

  const openEdit = (p: AdminProjectRecord) => {
    setEditingId(p.id);
    setName(p.name);
    setStatus(p.status);
    setRegion(p.region);
    setDistrict(p.district);
    setAddress(p.address);
    setPropertyType(p.propertyType);
    setPriceFromMillion(p.priceFromMillion ?? null);
    setPriceLabel(p.priceLabel);
    setAreaScale(p.areaScale);
    setLegalStatus(p.legalStatus);
    setHandoverTime(p.handoverTime);
    setSummary(p.summary);
    setDescription(p.description);
    setHighlightsText(safeParseJsonArray<string>(p.highlightsJson).join("\n"));
    setAmenitiesText(safeParseJsonArray<string>(p.amenitiesJson).join("\n"));
    setCommuteTimes(safeParseJsonArray<CommuteItem>(p.commuteTimesJson));
    setFloorplans(
      safeParseJsonArray<FloorplanItem>(p.floorplansJson).map((fp) => ({
        ...fp,
        notes: fp.notes || "",
      })),
    );
    setTimeline(safeParseJsonArray<TimelineItem>(p.timelineJson));
    setMapQuery(p.mapQuery || "");
    setLatitude(p.latitude !== null ? String(p.latitude) : "");
    setLongitude(p.longitude !== null ? String(p.longitude) : "");
    setImages(safeParseJsonArray<string>(p.imagesJson));
    setFeatured(p.featured);
    setSortOrder(String(p.sortOrder));
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name,
      status,
      region,
      district,
      address,
      propertyType,
      priceFromMillion,
      priceLabel,
      areaScale,
      legalStatus,
      handoverTime,
      summary,
      description,
      highlights: highlightsText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      amenities: amenitiesText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      commuteTimes: commuteTimes.filter(
        (c) => c.destination.trim() && c.duration.trim(),
      ),
      floorplans: floorplans.filter((fp) => fp.label.trim() && fp.areaSqm > 0),
      timeline: timeline.filter((t) => t.phase.trim() && t.title.trim()),
      mapQuery,
      latitude: latitude.trim() ? Number(latitude) : null,
      longitude: longitude.trim() ? Number(longitude) : null,
      images,
      featured,
      sortOrder: Number(sortOrder) || 0,
    };

    try {
      const res = await fetch(
        editingId ? `/api/admin/projects/${editingId}` : "/api/admin/projects",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể lưu dự án.");
        return;
      }

      if (editingId) {
        setItems((prev) => prev.map((x) => (x.id === editingId ? data.item : x)));
        toast.success("Đã cập nhật dự án.");
      } else {
        setItems((prev) => [data.item, ...prev]);
        toast.success("Đã tạo dự án mới.");
      }
      setModalOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, projectName: string) => {
    if (!window.confirm(`Xóa dự án "${projectName}"?`)) return;
    const res = await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      toast.success("Đã xóa dự án.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[var(--navy-900)]">
            Quản lý dự án ({items.length})
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-600)]">
            Cập nhật thông tin mở bán, pháp lý, mặt bằng, tiến độ và hình ảnh của từng dự án.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--navy-900)] px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
          <span>Thêm dự án</span>
        </button>
      </div>

      {/* Mobile Cards (<768px) */}
      <div className="space-y-3 md:hidden">
        {items.map((p) => (
          <article
            key={p.id}
            className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-[var(--navy-900)]">{p.name}</p>
                <p className="mt-1 flex flex-wrap gap-x-2 text-xs text-[var(--ink-600)]">
                  <span>{p.code}</span>
                  <span>{p.legalStatus}</span>
                </p>
              </div>
              <Star
                className={`h-4 w-4 shrink-0 ${
                  p.featured ? "fill-current text-[var(--gold-600)]" : "text-[var(--ink-400)]"
                }`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[var(--ink-700)]">
                {p.district}, {p.region}
              </span>
              <span className="font-bold text-[var(--navy-900)]">{p.priceLabel}</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
              <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)]">
                {PROJECT_STATUS_LABELS[p.status] || p.status}
              </span>

              <div className="flex items-center gap-2">
                <Link
                  href={`/du-an/${p.slug}`}
                  target="_blank"
                  className="whitespace-nowrap text-xs font-medium text-[var(--ink-600)] hover:text-[var(--navy-900)]"
                >
                  Xem
                </Link>
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="whitespace-nowrap rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)]"
                >
                  Sửa
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p.id, p.name)}
                  aria-label={`Xóa ${p.name}`}
                  className="rounded-lg p-1.5 text-[var(--danger-700)] hover:bg-[var(--danger-100)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Desktop Table (>=768px) */}
      <div className="hidden overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] md:block">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-bg)] text-xs text-[var(--ink-600)]">
              <th className="p-3.5">Dự án</th>
              <th className="whitespace-nowrap p-3.5">Khu vực</th>
              <th className="whitespace-nowrap p-3.5">Trạng thái</th>
              <th className="whitespace-nowrap p-3.5">Giá khởi điểm</th>
              <th className="whitespace-nowrap p-3.5">Nổi bật</th>
              <th className="whitespace-nowrap p-3.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {items.map((p) => (
              <tr key={p.id}>
                <td className="p-3.5">
                  <p className="font-semibold text-[var(--navy-900)]">{p.name}</p>
                  <p className="flex flex-wrap gap-x-2 text-xs text-[var(--ink-600)]">
                    <span>{p.code}</span>
                    <span>{p.legalStatus}</span>
                  </p>
                </td>
                <td className="whitespace-nowrap p-3.5 text-xs text-[var(--ink-700)]">
                  {p.district}, {p.region}
                </td>
                <td className="whitespace-nowrap p-3.5 text-xs font-semibold">
                  {PROJECT_STATUS_LABELS[p.status] || p.status}
                </td>
                <td className="whitespace-nowrap p-3.5 font-semibold text-[var(--navy-900)]">
                  {p.priceLabel}
                </td>
                <td className="p-3.5">
                  <Star
                    className={`h-4 w-4 ${
                      p.featured ? "fill-current text-[var(--gold-600)]" : "text-[var(--ink-400)]"
                    }`}
                  />
                </td>
                <td className="whitespace-nowrap p-3.5 text-right">
                  <div className="inline-flex items-center gap-2 whitespace-nowrap">
                    <Link
                      href={`/du-an/${p.slug}`}
                      target="_blank"
                      className="whitespace-nowrap text-xs font-medium text-[var(--ink-600)] hover:text-[var(--navy-900)]"
                    >
                      Xem
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="whitespace-nowrap rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)]"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, p.name)}
                      aria-label={`Xóa ${p.name}`}
                      className="rounded-lg p-1.5 text-[var(--danger-700)] hover:bg-[var(--danger-100)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-[var(--surface-card)] p-6 shadow-lg">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
                {editingId ? "Chỉnh sửa dự án" : "Thêm dự án mới"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold">Tên dự án *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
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
                    <option value="OPENING">Đang mở bán</option>
                    <option value="UPCOMING">Sắp mở bán</option>
                    <option value="HANDED_OVER">Đã bàn giao</option>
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
                  <label className="block text-xs font-semibold">Loại hình *</label>
                  <input
                    required
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                  />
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

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <PriceMillionInput
                    valueMillion={priceFromMillion}
                    transactionType="BUY"
                    label="Giá khởi điểm"
                    onChange={setPriceFromMillion}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Nhãn giá hiển thị *</label>
                  <input
                    required
                    value={priceLabel}
                    onChange={(e) => setPriceLabel(e.target.value)}
                    placeholder="VD: Từ 5,6 tỷ"
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Thời gian bàn giao *</label>
                  <input
                    required
                    value={handoverTime}
                    onChange={(e) => setHandoverTime(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold">Quy mô *</label>
                  <input
                    required
                    value={areaScale}
                    onChange={(e) => setAreaScale(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Pháp lý *</label>
                  <input
                    required
                    value={legalStatus}
                    onChange={(e) => setLegalStatus(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">Tóm tắt ngắn *</label>
                <textarea
                  required
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Mô tả chi tiết *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold">Điểm nổi bật (mỗi dòng 1 ý)</label>
                  <textarea
                    rows={3}
                    value={highlightsText}
                    onChange={(e) => setHighlightsText(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Tiện ích (mỗi dòng 1 mục)</label>
                  <textarea
                    rows={3}
                    value={amenitiesText}
                    onChange={(e) => setAmenitiesText(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <ProjectSubEditors
                commuteTimes={commuteTimes}
                onChangeCommuteTimes={setCommuteTimes}
                floorplans={floorplans}
                onChangeFloorplans={setFloorplans}
                timeline={timeline}
                onChangeTimeline={setTimeline}
              />

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold">Từ khóa tìm bản đồ</label>
                  <input
                    value={mapQuery}
                    onChange={(e) => setMapQuery(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Vĩ độ bản đồ (tùy chọn)</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Kinh độ bản đồ (tùy chọn)</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                  />
                </div>
              </div>

              <ImageUploader
                mode="public"
                values={images}
                maxFiles={10}
                label="Bộ ảnh dự án"
                onChange={setImages}
              />

              <div className="flex items-center gap-6">
                <label className="inline-flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                  />
                  <span>Dự án nổi bật</span>
                </label>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold">Thứ tự:</span>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="h-8 w-20 rounded-lg border border-[var(--border-subtle)] px-2"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[var(--navy-900)] px-5 py-2 text-sm font-semibold text-white"
                >
                  {saving ? "Đang lưu…" : "Lưu dự án"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
