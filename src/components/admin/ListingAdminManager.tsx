"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ListingFormModal } from "@/components/admin/ListingFormModal";
import { mergeRegionOptions } from "@/lib/constants";
import {
  formatPriceMillion,
  LISTING_STATUS_LABELS,
  safeParseJsonArray,
  TRANSACTION_LABELS,
} from "@/lib/format";
import type { AdminListingRecord } from "@/components/admin/ModerationWorkbench";

interface ListingAdminManagerProps {
  initialItems: AdminListingRecord[];
  projects: { id: string; name: string }[];
  regions: string[];
}

export function ListingAdminManager({
  initialItems,
  projects,
  regions,
}: ListingAdminManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const regionOptions = useMemo(() => {
    return mergeRegionOptions(regions, items.map((i) => i.region));
  }, [regions, items]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [transactionType, setTransactionType] = useState("BUY");
  const [propertyType, setPropertyType] = useState("Căn hộ");
  const [region, setRegion] = useState(regions[0] || "TP.HCM");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [priceMillionValue, setPriceMillionValue] = useState<number | null>(null);
  const [areaSqm, setAreaSqm] = useState("75");
  const [bedrooms, setBedrooms] = useState("2");
  const [bathrooms, setBathrooms] = useState("2");
  const [orientation, setOrientation] = useState("Đông Nam");
  const [legalStatus, setLegalStatus] = useState("Sổ hồng riêng");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [status, setStatus] = useState("PUBLISHED");
  const [featured, setFeatured] = useState(false);
  const [projectId, setProjectId] = useState("");

  const openCreate = () => {
    setEditingId(null);
    setTitle("");
    setTransactionType("BUY");
    setPropertyType("Căn hộ");
    setRegion(regions[0] || "TP.HCM");
    setDistrict("");
    setAddress("");
    setPriceMillionValue(null);
    setAreaSqm("75");
    setBedrooms("2");
    setBathrooms("2");
    setOrientation("Đông Nam");
    setLegalStatus("Sổ hồng riêng");
    setDescription("");
    setImages([]);
    setStatus("PUBLISHED");
    setFeatured(false);
    setProjectId("");
    setModalOpen(true);
  };

  const openEdit = (item: AdminListingRecord) => {
    setEditingId(item.id);
    setTitle(item.title);
    setTransactionType(item.transactionType);
    setPropertyType(item.propertyType);
    setRegion(item.region);
    setDistrict(item.district);
    setAddress(item.address);
    setPriceMillionValue(item.priceMillion ?? null);
    setAreaSqm(String(item.areaSqm));
    setBedrooms(item.bedrooms !== null ? String(item.bedrooms) : "");
    setBathrooms(item.bathrooms !== null ? String(item.bathrooms) : "");
    setOrientation(item.orientation || "");
    setLegalStatus(item.legalStatus);
    setDescription(item.description || "");
    setImages(safeParseJsonArray<string>(item.imagesJson));
    setStatus(item.status);
    setFeatured(item.featured);
    setProjectId(item.projectId || "");
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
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
      status,
      featured,
      projectId: projectId || null,
    };

    try {
      const res = await fetch(
        editingId ? `/api/admin/listings/${editingId}` : "/api/admin/listings",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể lưu sản phẩm.");
        return;
      }

      if (editingId) {
        setItems((prev) => prev.map((x) => (x.id === editingId ? { ...x, ...data.item } : x)));
        toast.success("Đã cập nhật sản phẩm.");
      } else {
        setItems((prev) => [data.item, ...prev]);
        toast.success("Đã tạo sản phẩm mới.");
      }
      setModalOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const quickPatch = async (id: string, patch: Record<string, unknown>, okText: string) => {
    const res = await fetch(`/api/admin/listings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Lỗi cập nhật.");
      return;
    }
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, ...data.item } : x)));
    toast.success(okText);
    router.refresh();
  };

  const handleDelete = async (id: string, itemTitle: string) => {
    if (!window.confirm(`Xóa vĩnh viễn tin "${itemTitle}"?`)) return;
    const res = await fetch(`/api/admin/listings/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      toast.success("Đã xóa sản phẩm.");
      router.refresh();
    }
  };

  const filtered = items.filter((i) => {
    if (statusFilter !== "ALL" && i.status !== statusFilter) return false;
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      return `${i.title} ${i.code} ${i.district}`.toLowerCase().includes(needle);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[var(--navy-900)]">
            Quản lý sản phẩm ({filtered.length})
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-600)]">
            Đổi nhanh trạng thái Đang mở / Đã bán / Đã cho thuê hoặc đăng sản phẩm mới.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--navy-900)] px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
          <span>Thêm sản phẩm</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--ink-400)]" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm theo tiêu đề, mã tin, quận…"
            className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-sm leading-5"
        >
          <option value="ALL">Tất cả trạng thái</option>
          {Object.entries(LISTING_STATUS_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* Mobile Cards (<768px) */}
      <div className="space-y-3 md:hidden">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-[var(--navy-900)]">{item.title}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--ink-600)]">
                  <span>{item.code}</span>
                  {item.source === "OWNER_SUBMISSION" && (
                    <span className="rounded bg-[var(--gold-100)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--navy-900)]">
                      Khách gửi
                    </span>
                  )}
                  <span>{TRANSACTION_LABELS[item.transactionType]}</span>
                  <span>{item.areaSqm} m²</span>
                </p>
              </div>
              <button
                type="button"
                aria-label={item.featured ? "Bỏ nổi bật" : "Đánh dấu nổi bật"}
                onClick={() =>
                  quickPatch(
                    item.id,
                    { featured: !item.featured },
                    item.featured ? "Đã bỏ nổi bật." : "Đã đánh dấu nổi bật.",
                  )
                }
                className={`shrink-0 rounded-full p-1.5 ${
                  item.featured
                    ? "bg-[var(--gold-100)] text-[var(--gold-600)]"
                    : "text-[var(--ink-400)] hover:bg-[var(--surface-muted)]"
                }`}
              >
                <Star className={`h-4 w-4 ${item.featured ? "fill-current" : ""}`} />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[var(--ink-700)]">
                {item.district}, {item.region}
              </span>
              <span className="font-bold text-[var(--navy-900)]">
                {formatPriceMillion(item.priceMillion, item.transactionType)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
              <select
                aria-label={`Trạng thái của ${item.code}`}
                value={item.status}
                onChange={(e) =>
                  quickPatch(item.id, { status: e.target.value }, "Đã cập nhật trạng thái.")
                }
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2.5 py-1.5 text-xs font-medium leading-4"
              >
                {Object.entries(LISTING_STATUS_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <Link
                  href={`/san-pham/${item.slug}`}
                  target="_blank"
                  className="whitespace-nowrap text-xs font-medium text-[var(--ink-600)] hover:text-[var(--navy-900)]"
                >
                  Xem
                </Link>
                {item.source === "OWNER_SUBMISSION" ? (
                  <Link
                    href={`/admin/duyet-tin?id=${item.id}`}
                    className="whitespace-nowrap rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--gold-100)]/60"
                  >
                    Xem & duyệt
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="whitespace-nowrap rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)]"
                  >
                    Sửa
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(item.id, item.title)}
                  aria-label={`Xóa ${item.title}`}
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
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-bg)] text-xs text-[var(--ink-600)]">
              <th className="p-3.5">Mã / Sản phẩm</th>
              <th className="whitespace-nowrap p-3.5">Khu vực</th>
              <th className="whitespace-nowrap p-3.5">Giá</th>
              <th className="whitespace-nowrap p-3.5">Trạng thái</th>
              <th className="whitespace-nowrap p-3.5">Nổi bật</th>
              <th className="whitespace-nowrap p-3.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-[var(--surface-bg)]/50">
                <td className="p-3.5">
                  <p className="font-semibold text-[var(--navy-900)]">{item.title}</p>
                  <p className="flex flex-wrap items-center gap-x-2.5 text-xs text-[var(--ink-600)]">
                    <span>{item.code}</span>
                    {item.source === "OWNER_SUBMISSION" && (
                      <span className="rounded bg-[var(--gold-100)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--navy-900)]">
                        Khách gửi
                      </span>
                    )}
                    <span>{TRANSACTION_LABELS[item.transactionType]}</span>
                    <span>{item.areaSqm} m²</span>
                  </p>
                </td>
                <td className="whitespace-nowrap p-3.5 text-xs text-[var(--ink-700)]">
                  {item.district}, {item.region}
                </td>
                <td className="whitespace-nowrap p-3.5 font-semibold text-[var(--navy-900)]">
                  {formatPriceMillion(item.priceMillion, item.transactionType)}
                </td>
                <td className="whitespace-nowrap p-3.5">
                  <select
                    aria-label={`Trạng thái của ${item.code}`}
                    value={item.status}
                    onChange={(e) =>
                      quickPatch(item.id, { status: e.target.value }, "Đã cập nhật trạng thái.")
                    }
                    className="whitespace-nowrap rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2 py-1.5 text-xs font-medium leading-4"
                  >
                    {Object.entries(LISTING_STATUS_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-3.5">
                  <button
                    type="button"
                    aria-label={item.featured ? "Bỏ nổi bật" : "Đánh dấu nổi bật"}
                    onClick={() =>
                      quickPatch(
                        item.id,
                        { featured: !item.featured },
                        item.featured ? "Đã bỏ nổi bật." : "Đã đánh dấu nổi bật.",
                      )
                    }
                    className={`rounded-full p-1.5 ${
                      item.featured
                        ? "bg-[var(--gold-100)] text-[var(--gold-600)]"
                        : "text-[var(--ink-400)] hover:bg-[var(--surface-muted)]"
                    }`}
                  >
                    <Star className={`h-4 w-4 ${item.featured ? "fill-current" : ""}`} />
                  </button>
                </td>
                <td className="whitespace-nowrap p-3.5 text-right">
                  <div className="inline-flex items-center gap-2 whitespace-nowrap">
                    <Link
                      href={`/san-pham/${item.slug}`}
                      target="_blank"
                      className="whitespace-nowrap text-xs font-medium text-[var(--ink-600)] hover:text-[var(--navy-900)]"
                    >
                      Xem
                    </Link>
                    {item.source === "OWNER_SUBMISSION" ? (
                      <Link
                        href={`/admin/duyet-tin?id=${item.id}`}
                        className="whitespace-nowrap rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--gold-100)]/60"
                      >
                        Xem & duyệt
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="whitespace-nowrap rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)]"
                      >
                        Sửa
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id, item.title)}
                      aria-label={`Xóa ${item.title}`}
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

      <ListingFormModal
        open={modalOpen}
        editingId={editingId}
        saving={saving}
        regionOptions={regionOptions}
        projects={projects}
        title={title}
        setTitle={setTitle}
        transactionType={transactionType}
        setTransactionType={setTransactionType}
        propertyType={propertyType}
        setPropertyType={setPropertyType}
        status={status}
        setStatus={setStatus}
        region={region}
        setRegion={setRegion}
        district={district}
        setDistrict={setDistrict}
        projectId={projectId}
        setProjectId={setProjectId}
        address={address}
        setAddress={setAddress}
        priceMillionValue={priceMillionValue}
        setPriceMillionValue={setPriceMillionValue}
        areaSqm={areaSqm}
        setAreaSqm={setAreaSqm}
        bedrooms={bedrooms}
        setBedrooms={setBedrooms}
        bathrooms={bathrooms}
        setBathrooms={setBathrooms}
        legalStatus={legalStatus}
        setLegalStatus={setLegalStatus}
        orientation={orientation}
        setOrientation={setOrientation}
        description={description}
        setDescription={setDescription}
        images={images}
        setImages={setImages}
        featured={featured}
        setFeatured={setFeatured}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
      />
    </div>
  );
}
