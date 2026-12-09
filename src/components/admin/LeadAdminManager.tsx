"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Phone, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { LEAD_STATUS_LABELS, LEAD_TYPE_LABELS } from "@/lib/format";

export interface AdminLeadRecord {
  id: string;
  code: string;
  type: string;
  topic: string;
  fullName: string;
  phone: string;
  email: string;
  message: string;
  preferredDate: string;
  sourcePath: string;
  status: string;
  adminNote: string;
  createdAt: string;
  project: { id: string; name: string; slug: string } | null;
  listing: { id: string; title: string; slug: string; code: string } | null;
}

interface LeadAdminManagerProps {
  initialItems: AdminLeadRecord[];
}

export function LeadAdminManager({ initialItems }: LeadAdminManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    Object.fromEntries(initialItems.map((i) => [i.id, i.adminNote || ""])),
  );

  useEffect(() => {
    setItems(initialItems);
    setNotes(Object.fromEntries(initialItems.map((i) => [i.id, i.adminNote || ""])));
  }, [initialItems]);

  const updateLead = async (
    id: string,
    patch: { status?: string; adminNote?: string },
    msg: string,
  ) => {
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Lỗi cập nhật yêu cầu.");
      return;
    }
    setItems((prev) =>
      prev.map((x) => (x.id === id ? { ...x, ...data.item, createdAt: x.createdAt } : x)),
    );
    toast.success(msg);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Xóa yêu cầu khách hàng này?")) return;
    const res = await fetch(`/api/admin/leads/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      toast.success("Đã xóa yêu cầu.");
      router.refresh();
    }
  };

  const filtered = items.filter((l) => {
    if (statusFilter !== "ALL" && l.status !== statusFilter) return false;
    if (typeFilter !== "ALL" && l.type !== typeFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[var(--navy-900)]">
            Khách liên hệ & Lịch xem nhà ({filtered.length})
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-600)]">
            Theo dõi toàn bộ yêu cầu tư vấn, đặt lịch xem nhà và câu hỏi pháp lý từ khách hàng.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-sm leading-5"
          >
            <option value="ALL">Tất cả loại yêu cầu</option>
            {Object.entries(LEAD_TYPE_LABELS).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-sm leading-5"
          >
            <option value="ALL">Tất cả trạng thái</option>
            {Object.entries(LEAD_STATUS_LABELS).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-10 text-center text-sm text-[var(--ink-600)]">
          Chưa có yêu cầu nào khớp bộ lọc.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((lead) => (
            <article
              key={lead.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-[var(--navy-900)] px-2.5 py-0.5 font-semibold text-white">
                      {LEAD_TYPE_LABELS[lead.type] || lead.type}
                    </span>
                    <span className="rounded-full bg-[var(--gold-100)] px-2.5 py-0.5 font-semibold text-[var(--navy-900)]">
                      {lead.topic}
                    </span>
                    <span className="text-[var(--ink-600)]">{lead.code}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
                      {lead.fullName}
                    </h2>
                    <a
                      href={`tel:${lead.phone}`}
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--navy-900)] px-3 py-1 text-xs font-semibold text-white"
                    >
                      <Phone className="h-3 w-3 text-[var(--gold-400)]" aria-hidden="true" />
                      <span>{lead.phone}</span>
                    </a>
                    {lead.email && (
                      <span className="text-xs text-[var(--ink-600)]">{lead.email}</span>
                    )}
                  </div>

                  {lead.preferredDate && (
                    <p className="text-xs font-semibold text-[var(--gold-600)]">
                      Lịch hẹn mong muốn: {lead.preferredDate}
                    </p>
                  )}

                  {lead.message && (
                    <p className="rounded-xl bg-[var(--surface-bg)] px-3.5 py-2.5 text-sm text-[var(--ink-700)]">
                      {lead.message}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3 text-xs text-[var(--ink-600)]">
                    {lead.project && (
                      <Link
                        href={`/du-an/${lead.project.slug}`}
                        target="_blank"
                        className="font-medium text-[var(--navy-800)] hover:underline"
                      >
                        Dự án: {lead.project.name}
                      </Link>
                    )}
                    {lead.listing && (
                      <Link
                        href={`/san-pham/${lead.listing.slug}`}
                        target="_blank"
                        className="font-medium text-[var(--navy-800)] hover:underline"
                      >
                        Sản phẩm: {lead.listing.code} ({lead.listing.title})
                      </Link>
                    )}
                  </div>
                </div>

                <div className="w-full space-y-2.5 lg:w-80">
                  <div className="flex items-center gap-2">
                    <select
                      value={lead.status}
                      onChange={(e) =>
                        updateLead(lead.id, { status: e.target.value }, "Đã đổi trạng thái.")
                      }
                      className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-semibold leading-4"
                    >
                      {Object.entries(LEAD_STATUS_LABELS).map(([k, l]) => (
                        <option key={k} value={k}>
                          {l}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDelete(lead.id)}
                      aria-label={`Xóa yêu cầu ${lead.code}`}
                      className="rounded-xl p-2 text-[var(--danger-700)] hover:bg-[var(--danger-100)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={notes[lead.id] ?? ""}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [lead.id]: e.target.value }))
                      }
                      placeholder="Ghi chú chăm sóc…"
                      className="h-9 flex-1 rounded-xl border border-[var(--border-subtle)] px-3 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateLead(
                          lead.id,
                          { adminNote: notes[lead.id] ?? "" },
                          "Đã lưu ghi chú.",
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-[var(--navy-900)] px-3 text-xs font-semibold text-white"
                    >
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Lưu</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
