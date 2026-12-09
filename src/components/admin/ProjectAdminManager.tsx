"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  ProjectFormModal,
  type ProjectModalTab,
} from "@/components/admin/ProjectFormModal";
import {
  fromFloorplanDraft,
  toFloorplanDraft,
  type CommuteItem,
  type FloorplanDraft,
  type FloorplanItem,
  type TimelineItem,
} from "@/components/admin/ProjectSubEditors";
import {
  buildProjectPriceLabel,
  mergeRegionOptions,
  syncProjectPriceLabel,
} from "@/lib/constants";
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
  const [floorplans, setFloorplans] = useState<FloorplanDraft[]>([]);
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [mapQuery, setMapQuery] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [featured, setFeatured] = useState(false);
  const [sortOrder, setSortOrder] = useState("0");
  const [activeTab, setActiveTab] = useState<ProjectModalTab>("general");
  const [formError, setFormError] = useState<{
    message: string;
    tab?: ProjectModalTab;
  } | null>(null);

  const handlePriceMillionChange = (nextMillion: number | null) => {
    setPriceLabel((prevLabel) =>
      syncProjectPriceLabel(nextMillion, priceFromMillion, prevLabel),
    );
    setPriceFromMillion(nextMillion);
  };

  const handleSyncPriceLabel = () => {
    setPriceLabel(buildProjectPriceLabel(priceFromMillion));
  };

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
    setActiveTab("general");
    setFormError(null);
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
      safeParseJsonArray<FloorplanItem>(p.floorplansJson).map((fp, idx) =>
        toFloorplanDraft(fp, idx),
      ),
    );
    setTimeline(safeParseJsonArray<TimelineItem>(p.timelineJson));
    setMapQuery(p.mapQuery || "");
    setLatitude(p.latitude !== null ? String(p.latitude) : "");
    setLongitude(p.longitude !== null ? String(p.longitude) : "");
    setImages(safeParseJsonArray<string>(p.imagesJson));
    setFeatured(p.featured);
    setSortOrder(String(p.sortOrder));
    setActiveTab("general");
    setFormError(null);
    setModalOpen(true);
  };

  const validateBeforeSubmit = (): { message: string; tab: ProjectModalTab } | null => {
    if (name.trim().length < 2) {
      return { tab: "general", message: "Tên dự án tối thiểu 2 ký tự." };
    }
    if (region.trim().length < 2) {
      return { tab: "general", message: "Vui lòng chọn khu vực." };
    }
    if (district.trim().length < 2) {
      return { tab: "general", message: "Quận / Huyện tối thiểu 2 ký tự." };
    }
    if (propertyType.trim().length < 2) {
      return { tab: "general", message: "Loại hình dự án tối thiểu 2 ký tự." };
    }
    if (address.trim().length < 2) {
      return { tab: "general", message: "Địa chỉ dự án tối thiểu 2 ký tự." };
    }
    if (areaScale.trim().length < 2) {
      return { tab: "general", message: "Quy mô dự án tối thiểu 2 ký tự." };
    }
    if (legalStatus.trim().length < 2) {
      return { tab: "general", message: "Thông tin pháp lý tối thiểu 2 ký tự." };
    }
    if (handoverTime.trim().length < 2) {
      return { tab: "general", message: "Thời gian bàn giao tối thiểu 2 ký tự." };
    }
    if (priceLabel.trim().length < 2) {
      return { tab: "general", message: "Nhãn giá hiển thị tối thiểu 2 ký tự." };
    }
    if (summary.trim().length < 5) {
      return { tab: "details", message: "Tóm tắt ngắn tối thiểu 5 ký tự." };
    }
    if (description.trim().length < 5) {
      return { tab: "details", message: "Mô tả tổng quan tối thiểu 5 ký tự." };
    }
    if (latitude.trim()) {
      const latNum = Number(latitude);
      if (!Number.isFinite(latNum) || latNum < -90 || latNum > 90) {
        return { tab: "media", message: "Vĩ độ bản đồ phải nằm trong khoảng -90 đến 90." };
      }
    }
    if (longitude.trim()) {
      const lngNum = Number(longitude);
      if (!Number.isFinite(lngNum) || lngNum < -180 || lngNum > 180) {
        return { tab: "media", message: "Kinh độ bản đồ phải nằm trong khoảng -180 đến 180." };
      }
    }
    return null;
  };

  const resolveErrorTab = (fieldKey: string): ProjectModalTab => {
    if (["summary", "description", "highlights", "amenities", "commuteTimes"].includes(fieldKey)) {
      return "details";
    }
    if (["floorplans", "timeline"].includes(fieldKey)) {
      return "floorplans";
    }
    if (["mapQuery", "latitude", "longitude", "images", "featured", "sortOrder"].includes(fieldKey)) {
      return "media";
    }
    return "general";
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateBeforeSubmit();
    if (validationError) {
      setActiveTab(validationError.tab);
      setFormError(validationError);
      toast.error(validationError.message);
      return;
    }

    setFormError(null);
    setSaving(true);
    const normalizedFloorplans = floorplans
      .map((fp, idx) => fromFloorplanDraft(fp, idx))
      .filter((fp) => fp.label && fp.areaSqm > 0);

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
      floorplans: normalizedFloorplans,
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
        const fieldErrors = (data?.fieldErrors || {}) as Record<string, string[] | undefined>;
        const firstFieldKey = Object.keys(fieldErrors).find((k) => fieldErrors[k]?.length);
        const targetTab = firstFieldKey ? resolveErrorTab(firstFieldKey) : undefined;
        const firstMsg =
          (firstFieldKey && fieldErrors[firstFieldKey]?.[0]) ||
          data.error ||
          "Không thể lưu dự án.";
        if (targetTab) {
          setActiveTab(targetTab);
        }
        setFormError({ message: firstMsg, tab: targetTab });
        toast.error(firstMsg);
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
    } catch {
      toast.error("Lỗi kết nối khi lưu dự án.");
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
            Dự án ({items.length})
          </h1>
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
                  rel="noopener noreferrer"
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
                      rel="noopener noreferrer"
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

      <ProjectFormModal
        open={modalOpen}
        editingId={editingId}
        saving={saving}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        formError={formError}
        clearFormError={() => setFormError(null)}
        regionOptions={regionOptions}
        name={name}
        setName={setName}
        status={status}
        setStatus={setStatus}
        region={region}
        setRegion={setRegion}
        district={district}
        setDistrict={setDistrict}
        address={address}
        setAddress={setAddress}
        propertyType={propertyType}
        setPropertyType={setPropertyType}
        priceFromMillion={priceFromMillion}
        onPriceMillionChange={handlePriceMillionChange}
        priceLabel={priceLabel}
        setPriceLabel={setPriceLabel}
        onSyncPriceLabel={handleSyncPriceLabel}
        areaScale={areaScale}
        setAreaScale={setAreaScale}
        legalStatus={legalStatus}
        setLegalStatus={setLegalStatus}
        handoverTime={handoverTime}
        setHandoverTime={setHandoverTime}
        summary={summary}
        setSummary={setSummary}
        description={description}
        setDescription={setDescription}
        highlightsText={highlightsText}
        setHighlightsText={setHighlightsText}
        amenitiesText={amenitiesText}
        setAmenitiesText={setAmenitiesText}
        commuteTimes={commuteTimes}
        setCommuteTimes={setCommuteTimes}
        floorplans={floorplans}
        setFloorplans={setFloorplans}
        timeline={timeline}
        setTimeline={setTimeline}
        mapQuery={mapQuery}
        setMapQuery={setMapQuery}
        latitude={latitude}
        setLatitude={setLatitude}
        longitude={longitude}
        setLongitude={setLongitude}
        images={images}
        setImages={setImages}
        featured={featured}
        setFeatured={setFeatured}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
        onClose={() => {
          setModalOpen(false);
          setFormError(null);
        }}
        onSubmit={handleSave}
      />
    </div>
  );
}
