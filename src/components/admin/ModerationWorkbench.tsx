"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  ExternalLink,
  ImageOff,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import type { CustomerEmailResult } from "@/lib/customer-email";
import {
  formatPriceMillion,
  LISTING_STATUS_LABELS,
  safeParseJsonArray,
  TRANSACTION_LABELS,
} from "@/lib/format";
import {
  buildCustomerNotificationMessage,
  buildCustomerZaloLink,
  buildTrackingPath,
  MODERATION_ISSUES,
} from "@/lib/moderation";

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
  moderationIssuesJson?: string;
  customerNotifiedAt?: string | null;
  customerNotifyChannel?: string;
  trackingToken?: string;
  featured: boolean;
  projectId: string | null;
  project?: { name: string } | null;
  createdAt: string;
}

interface ModerationWorkbenchProps {
  initialItems: AdminListingRecord[];
  brandName: string;
  hotline: string;
  initialSelectedId?: string;
}

const FILTER_TABS = [
  { id: "PENDING", label: "Chờ duyệt" },
  { id: "NEEDS_INFO", label: "Cần bổ sung" },
  { id: "PUBLISHED", label: "Đã duyệt" },
  { id: "REJECTED", label: "Từ chối" },
];

const TRANSACTION_FILTERS = [
  { id: "ALL", label: "Tất cả" },
  { id: "RENT", label: "Cho thuê" },
  { id: "BUY", label: "Mua bán" },
];

export function ModerationWorkbench({
  initialItems,
  brandName,
  hotline,
  initialSelectedId,
}: ModerationWorkbenchProps) {
  const router = useRouter();
  const [items, setItems] = useState<AdminListingRecord[]>(initialItems);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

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
  const [txFilter, setTxFilter] = useState<string>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(initialPick?.id || null);

  const visibleList = useMemo(() => {
    return items.filter((i) => {
      if (i.status !== statusTab) return false;
      if (txFilter !== "ALL" && i.transactionType !== txFilter) return false;
      return true;
    });
  }, [items, statusTab, txFilter]);

  const selected = useMemo(() => {
    const byId = items.find((i) => i.id === selectedId);
    if (byId && visibleList.some((x) => x.id === byId.id)) {
      return byId;
    }
    return visibleList[0] || byId || null;
  }, [items, selectedId, visibleList]);

  const [selectedIssues, setSelectedIssues] = useState<string[]>(
    selected ? safeParseJsonArray<string>(selected.moderationIssuesJson) : [],
  );
  const [moderationNote, setModerationNote] = useState<string>(
    selected?.moderationNote || "",
  );
  const [saving, setSaving] = useState(false);
  const [lastNotification, setLastNotification] = useState<{
    listingId: string;
    emailResult: CustomerEmailResult;
    trackingUrl: string;
    zaloLink: string;
    message: string;
  } | null>(null);

  const [lightboxImages, setLightboxImages] = useState<string[]>([]);
  const [lightboxAltPrefix, setLightboxAltPrefix] = useState("Hình ảnh");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const selectRow = (row: AdminListingRecord) => {
    setSelectedId(row.id);
    setSelectedIssues(safeParseJsonArray<string>(row.moderationIssuesJson));
    setModerationNote(row.moderationNote || "");
  };

  const toggleIssue = (issueId: string) => {
    setSelectedIssues((prev) =>
      prev.includes(issueId) ? prev.filter((x) => x !== issueId) : [...prev, issueId],
    );
  };

  const handleDecision = async (nextStatus: "PUBLISHED" | "NEEDS_INFO" | "REJECTED") => {
    if (!selected) return;

    if (
      (nextStatus === "NEEDS_INFO" || nextStatus === "REJECTED") &&
      selectedIssues.length === 0 &&
      !moderationNote.trim()
    ) {
      toast.warning("Vui lòng tick ít nhất 1 mục chưa đạt hoặc nhập lời nhắn cho chủ nhà.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/listings/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          moderationIssues: nextStatus === "PUBLISHED" ? [] : selectedIssues,
          moderationNote: moderationNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể cập nhật trạng thái duyệt.");
        return;
      }

      const updated: AdminListingRecord = {
        ...selected,
        ...data.item,
        createdAt: selected.createdAt,
        trackingToken: selected.trackingToken,
        project: selected.project,
      };
      const nextList = items.map((x) => (x.id === updated.id ? updated : x));
      setItems(nextList);

      if (data.notification) {
        setLastNotification({
          listingId: updated.id,
          emailResult: data.notification.emailResult,
          trackingUrl: data.notification.trackingUrl,
          zaloLink: data.notification.zaloLink,
          message: data.notification.message,
        });
      }

      if (nextStatus === "PUBLISHED") {
        toast.success("Đã duyệt và đăng tin công khai lên website.");
      } else if (nextStatus === "NEEDS_INFO") {
        const emailDelivered = data.notification?.emailResult?.delivered;
        toast.success(
          emailDelivered
            ? "Đã lưu yêu cầu bổ sung và gửi email cho chủ nhà."
            : "Đã lưu yêu cầu bổ sung. Bấm nút gửi Zalo bên dưới để báo chủ nhà.",
        );
      } else {
        toast.success("Đã cập nhật trạng thái Từ chối tin.");
      }

      setStatusTab(nextStatus);
      setSelectedId(updated.id);
      if (nextStatus === "PUBLISHED") {
        setSelectedIssues([]);
      }
      router.refresh();
    } catch {
      toast.error("Lỗi kết nối khi lưu quyết định kiểm duyệt.");
    } finally {
      setSaving(false);
    }
  };

  const publicImages = selected ? safeParseJsonArray<string>(selected.imagesJson) : [];
  const privateDocs = selected
    ? safeParseJsonArray<string>(selected.privateDocImagesJson)
    : [];

  const liveTrackingPath =
    selected?.submissionCode && selected?.trackingToken
      ? buildTrackingPath(selected.submissionCode, selected.trackingToken)
      : "/tra-cuu-tin";
  const liveTrackingUrl = `${origin}${liveTrackingPath}`;
  const livePublicUrl = selected ? `${origin}/san-pham/${selected.slug}` : "";
  const zaloLink = selected ? buildCustomerZaloLink(selected.ownerPhone) : "https://zalo.me/";

  const previewStatus: "NEEDS_INFO" | "REJECTED" | "PUBLISHED" =
    selected?.status === "REJECTED"
      ? "REJECTED"
      : selected?.status === "PUBLISHED"
        ? "PUBLISHED"
        : "NEEDS_INFO";

  const activeNotification =
    lastNotification && selected && lastNotification.listingId === selected.id
      ? lastNotification
      : null;

  const composedMessage = selected
    ? activeNotification?.message ||
      buildCustomerNotificationMessage({
        brandName,
        ownerName: selected.ownerName,
        submissionCode: selected.submissionCode || selected.code,
        title: selected.title,
        status: previewStatus,
        issueIds: previewStatus === "PUBLISHED" ? [] : selectedIssues,
        moderationNote,
        trackingUrl: liveTrackingUrl,
        publicUrl: livePublicUrl,
        hotline,
      })
    : "";

  const shouldShowNotificationBox = Boolean(
    selected &&
      (selectedIssues.length > 0 ||
        moderationNote.trim().length > 0 ||
        selected.status === "NEEDS_INFO" ||
        selected.status === "REJECTED" ||
        selected.status === "PUBLISHED" ||
        activeNotification),
  );

  const copyText = async (text: string, okMsg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(okMsg);
    } catch {
      toast.error("Trình duyệt không cho phép copy tự động.");
    }
  };

  const handleCopyAndOpenZalo = async () => {
    await copyText(composedMessage, "Đã copy nội dung phản hồi và mở Zalo khách.");
    window.open(activeNotification?.zaloLink || zaloLink, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[var(--navy-900)]">
            Bàn duyệt tin chủ nhà gửi
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-600)]">
            Xem hồ sơ khách gửi ở chế độ chỉ đọc. Nếu thiếu hoặc chưa khớp, tick lỗi để gửi link cho khách tự bổ sung.
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <div className="flex flex-wrap gap-2">
            {FILTER_TABS.map((t) => {
              const count = items.filter((i) => i.status === t.id).length;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setStatusTab(t.id);
                    const first = items.find(
                      (i) =>
                        i.status === t.id &&
                        (txFilter === "ALL" || i.transactionType === txFilter),
                    );
                    if (first) selectRow(first);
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

          <div className="flex flex-wrap gap-1.5">
            {TRANSACTION_FILTERS.map((tf) => (
              <button
                key={tf.id}
                type="button"
                onClick={() => {
                  setTxFilter(tf.id);
                  const first = items.find(
                    (i) =>
                      i.status === statusTab &&
                      (tf.id === "ALL" || i.transactionType === tf.id),
                  );
                  if (first) selectRow(first);
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                  txFilter === tf.id
                    ? "bg-[var(--gold-500)] font-semibold text-[var(--navy-950)]"
                    : "border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-600)]"
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Queue strip */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {visibleList.length === 0 ? (
          <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 text-sm text-[var(--ink-600)]">
            Không có hồ sơ nào ở trạng thái &ldquo;{LISTING_STATUS_LABELS[statusTab]}&rdquo;.
          </p>
        ) : (
          visibleList.map((row) => {
            const isSelected = selected?.id === row.id;
            const wasResubmitted = row.status === "PENDING" && Boolean(row.customerNotifiedAt);
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => selectRow(row)}
                className={`w-[250px] shrink-0 rounded-xl border p-3 text-left transition-colors ${
                  isSelected
                    ? "border-[var(--navy-900)] bg-[var(--navy-900)] text-white"
                    : "border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--gold-100)]/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-bold">
                    {row.submissionCode || row.code}
                  </span>
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      isSelected
                        ? "bg-white/15 text-white"
                        : "bg-[var(--surface-muted)] text-[var(--navy-900)]"
                    }`}
                  >
                    {TRANSACTION_LABELS[row.transactionType] || row.transactionType}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm font-semibold">{row.title}</p>
                <p
                  className={`mt-1 flex flex-wrap gap-x-2 text-xs ${
                    isSelected ? "text-white/75" : "text-[var(--ink-600)]"
                  }`}
                >
                  <span>{row.ownerName || "Khách gửi"}</span>
                  <span>{formatPriceMillion(row.priceMillion, row.transactionType)}</span>
                </p>
                {wasResubmitted && (
                  <span className="mt-1.5 inline-block rounded-full bg-[var(--gold-500)] px-2 py-0.5 text-[10px] font-bold text-[var(--navy-950)]">
                    Chủ nhà đã bổ sung
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>

      {selected && (
        <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
          {/* Left Column: 100% Read-Only Customer Dossier */}
          <div className="space-y-5 min-w-0">
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--navy-900)] px-3 py-1 text-xs font-semibold text-white">
                    {TRANSACTION_LABELS[selected.transactionType] || selected.transactionType}
                  </span>
                  <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-semibold text-[var(--ink-700)]">
                    {LISTING_STATUS_LABELS[selected.status] || selected.status}
                  </span>
                  <span className="text-xs font-semibold text-[var(--ink-600)]">
                    {selected.submissionCode || selected.code}
                  </span>
                </div>

                {selected.status === "PUBLISHED" && (
                  <Link
                    href={`/san-pham/${selected.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--navy-900)] hover:underline"
                  >
                    <span>Xem trên web</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>

              <h2 className="mt-3 font-display text-xl font-bold leading-snug text-[var(--navy-900)]">
                {selected.title}
              </h2>

              <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[var(--surface-bg)] p-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-[var(--ink-600)]">Mức giá</dt>
                  <dd className="mt-0.5 font-bold text-[var(--navy-900)]">
                    {formatPriceMillion(selected.priceMillion, selected.transactionType)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--ink-600)]">Diện tích</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--ink-900)]">
                    {selected.areaSqm} m²
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--ink-600)]">Loại hình</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--ink-900)]">
                    {selected.propertyType}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--ink-600)]">Pháp lý</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--ink-900)]">
                    {selected.legalStatus}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--ink-600)]">Khu vực</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--ink-900)]">
                    {selected.district}, {selected.region}
                  </dd>
                </div>
                {selected.propertyType !== "Đất nền" && (
                  <div>
                    <dt className="text-xs text-[var(--ink-600)]">Phòng ngủ / WC</dt>
                    <dd className="mt-0.5 font-semibold text-[var(--ink-900)]">
                      {selected.bedrooms ?? "Chưa rõ"} PN · {selected.bathrooms ?? "Chưa rõ"} WC
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs text-[var(--ink-600)]">Hướng</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--ink-900)]">
                    {selected.orientation || "Chưa rõ"}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-[var(--ink-600)]">Địa chỉ tài sản</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--ink-900)]">
                    {selected.address}
                  </dd>
                </div>
                {selected.project?.name && (
                  <div className="col-span-2 sm:col-span-3">
                    <dt className="text-xs text-[var(--ink-600)]">Thuộc dự án</dt>
                    <dd className="mt-0.5 font-semibold text-[var(--ink-900)]">
                      {selected.project.name}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-5">
                <h3 className="text-xs font-bold text-[var(--ink-600)]">
                  Mô tả của chủ nhà
                </h3>
                {selected.description.trim() ? (
                  <p className="mt-2 whitespace-pre-line rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-3.5 text-sm leading-relaxed text-[var(--ink-700)]">
                    {selected.description}
                  </p>
                ) : (
                  <p className="mt-2 rounded-xl border border-dashed border-[var(--warning-700)]/40 bg-[var(--warning-100)]/50 p-3 text-xs text-[var(--warning-700)]">
                    Chủ nhà chưa nhập mô tả chi tiết.
                  </p>
                )}
              </div>

              <div className="mt-5">
                <h3 className="text-xs font-bold text-[var(--ink-600)]">
                  Ảnh thực tế chủ nhà gửi ({publicImages.length})
                </h3>
                {publicImages.length > 0 ? (
                  <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {publicImages.map((src, idx) => (
                      <button
                        key={`${src}-${idx}`}
                        type="button"
                        onClick={() => {
                          setLightboxImages(publicImages);
                          setLightboxAltPrefix("Ảnh bất động sản");
                          setLightboxIndex(idx);
                        }}
                        className="group overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] transition-colors hover:border-[var(--gold-500)]"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden">
                          <img
                            src={src}
                            alt={`Ảnh tài sản ${idx + 1}`}
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <span className="block border-t border-[var(--border-subtle)] bg-[var(--surface-card)] py-1 text-[11px] font-medium text-[var(--ink-600)]">
                          {idx === 0 ? "Ảnh bìa" : `Ảnh ${idx + 1}`}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="mt-2 flex items-center gap-2 rounded-xl border border-dashed border-[var(--warning-700)]/40 bg-[var(--warning-100)]/50 p-3 text-xs text-[var(--warning-700)]">
                    <ImageOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Chưa có ảnh thực tế nào được đính kèm.</span>
                  </div>
                )}
              </div>
            </section>

            {/* Private Legal Docs Viewer (Read-only) */}
            <section className="rounded-2xl border border-[var(--gold-500)]/40 bg-[var(--surface-card)] p-5">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-[var(--gold-600)]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
                  Ảnh giấy tờ pháp lý (Riêng tư) ({privateDocs.length})
                </h3>
              </div>
              <p className="mt-1 text-xs text-[var(--ink-600)]">
                Chỉ hiển thị trong cổng quản trị để đối chiếu trước khi duyệt. Nếu còn thiếu, yêu cầu chủ nhà bổ sung qua link tra cứu.
              </p>

              {privateDocs.length > 0 ? (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {privateDocs.map((key, idx) => {
                    const url = `/api/admin/private-files/${key}`;
                    return (
                      <button
                        key={`${key}-${idx}`}
                        type="button"
                        onClick={() => {
                          setLightboxImages(privateDocs.map((k) => `/api/admin/private-files/${k}`));
                          setLightboxAltPrefix("Giấy tờ nội bộ");
                          setLightboxIndex(idx);
                        }}
                        className="group overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-left transition-colors hover:border-[var(--gold-500)]"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--surface-muted)]">
                          <img
                            src={url}
                            alt={`Giấy tờ nội bộ ${idx + 1}`}
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <span className="block whitespace-nowrap border-t border-[var(--border-subtle)] px-2 py-1 text-[11px] font-medium text-[var(--ink-600)]">
                          Nội bộ
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-dashed border-[var(--warning-700)]/40 bg-[var(--warning-100)]/50 p-3 text-xs text-[var(--warning-700)]">
                  Chủ nhà chưa đính kèm ảnh giấy tờ pháp lý.
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Contact + Checklist + Decision + Notify */}
          <div className="space-y-5 min-w-0">
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
              <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
                Thông tin chủ nhà (Nội bộ)
              </h3>

              <div className="mt-3 space-y-2.5 text-sm">
                <p>
                  <span className="text-[var(--ink-600)]">Người gửi: </span>
                  <strong className="text-[var(--ink-900)]">
                    {selected.ownerName || "Chưa rõ"}
                  </strong>
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[var(--ink-600)]">SĐT: </span>
                  <strong className="text-[var(--navy-900)]">
                    {selected.ownerPhone || "Chưa có"}
                  </strong>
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
                        onClick={() => copyText(selected.ownerPhone, "Đã copy số điện thoại.")}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-2.5 py-1 text-xs"
                      >
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Copy</span>
                      </button>
                    </>
                  )}
                </div>
                <p className="text-xs">
                  <span className="text-[var(--ink-600)]">Email: </span>
                  <span className="font-medium text-[var(--ink-900)]">
                    {selected.ownerEmail || "Khách không nhập email"}
                  </span>
                </p>
              </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
              <div>
                <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
                  Kiểm tra & Gửi phản hồi cho chủ nhà
                </h3>
                <p className="mt-1 text-xs text-[var(--ink-600)]">
                  Tick các điểm chưa đạt hoặc còn thiếu để hệ thống báo lại cho chủ nhà tự sửa.
                </p>
              </div>

              <div className="space-y-2">
                {MODERATION_ISSUES.map((opt) => {
                  const checked = selectedIssues.includes(opt.id);
                  return (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition-colors ${
                        checked
                          ? "border-[var(--warning-700)]/50 bg-[var(--warning-100)]/50 text-[var(--ink-900)]"
                          : "border-[var(--border-subtle)] bg-[var(--surface-bg)] text-[var(--ink-700)]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleIssue(opt.id)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--navy-900)]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>

              <div>
                <label
                  htmlFor="mod-note"
                  className="block text-xs font-semibold text-[var(--navy-900)]"
                >
                  Lời nhắn gửi chủ nhà (chi tiết cần sửa hoặc lý do)
                </label>
                <textarea
                  id="mod-note"
                  rows={3}
                  value={moderationNote}
                  onChange={(e) => setModerationNote(e.target.value)}
                  placeholder="VD: Nhờ anh/chị bổ sung ảnh phòng bếp, đường trước nhà và ghi rõ tiền cọc…"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--border-subtle)] pt-4">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleDecision("PUBLISHED")}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--success-700)] px-4 py-2.5 text-sm font-bold text-white hover:opacity-90 disabled:opacity-60"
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
                  onClick={() => handleDecision("NEEDS_INFO")}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--warning-100)] px-4 py-2.5 text-sm font-bold text-[var(--warning-700)] hover:opacity-90 disabled:opacity-60"
                >
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Yêu cầu bổ sung</span>
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleDecision("REJECTED")}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--danger-100)] px-4 py-2.5 text-sm font-bold text-[var(--danger-700)] hover:opacity-90 disabled:opacity-60"
                >
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Từ chối tin</span>
                </button>
              </div>
            </section>

            {shouldShowNotificationBox && (
              <section className="space-y-3 rounded-2xl border border-[var(--navy-900)]/20 bg-[var(--surface-card)] p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-[var(--navy-900)]">
                    Gửi thông báo về cho khách hàng
                  </h3>
                  {selected.customerNotifiedAt && (
                    <span className="rounded-full bg-[var(--gold-100)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--navy-900)]">
                      Đã lưu phản hồi
                    </span>
                  )}
                </div>

                {activeNotification ? (
                  <div
                    className={`flex items-start gap-2 rounded-xl p-3 text-xs ${
                      activeNotification.emailResult.delivered
                        ? "bg-[var(--success-100)] text-[var(--success-700)]"
                        : "bg-[var(--gold-100)]/60 text-[var(--ink-700)]"
                    }`}
                  >
                    <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{activeNotification.emailResult.detail}</span>
                  </div>
                ) : (
                  selected.customerNotifyChannel && (
                    <div className="flex items-start gap-2 rounded-xl bg-[var(--surface-bg)] p-3 text-xs text-[var(--ink-600)]">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {selected.customerNotifyChannel === "EMAIL_SENT" ||
                        selected.customerNotifyChannel === "EMAIL_WEBHOOK_SENT"
                          ? "Đã gửi email thông báo tự động cho khách hàng."
                          : "Thông báo qua Zalo hoặc link tra cứu trực tiếp bên dưới."}
                      </span>
                    </div>
                  )
                )}

                <pre className="max-h-52 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-3 font-sans text-xs leading-relaxed text-[var(--ink-700)]">
                  {composedMessage}
                </pre>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopyAndOpenZalo}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--gold-500)] px-3.5 py-2 text-xs font-bold text-[var(--navy-950)] hover:bg-[var(--gold-400)]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="whitespace-nowrap">Copy & mở Zalo khách</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => copyText(composedMessage, "Đã copy nội dung tin nhắn.")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--navy-900)]"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy tin nhắn</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        activeNotification?.trackingUrl || liveTrackingUrl,
                        "Đã copy link tra cứu & tự bổ sung.",
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--navy-900)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy link bổ sung</span>
                  </button>
                </div>
              </section>
            )}
          </div>
        </div>
      )}

      <ImageLightbox
        images={lightboxImages}
        activeIndex={lightboxIndex}
        altPrefix={lightboxAltPrefix}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(nextIdx) => setLightboxIndex(nextIdx)}
      />
    </div>
  );
}
