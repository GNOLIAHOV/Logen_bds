"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { ARTICLE_CATEGORY_LABELS } from "@/lib/format";
import { AdminConfirmDialog } from "./AdminConfirmDialog";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_BTN_SECONDARY_SM,
  ADMIN_CARD,
  ADMIN_INPUT,
  ADMIN_SELECT,
  ADMIN_SURFACE,
  ADMIN_TEXTAREA,
  AdminPageHeader,
} from "./AdminPageHeader";

export interface AdminArticleRecord {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string;
  readingMinutes: number;
  featured: boolean;
  status: string;
}

export function ArticleAdminManager({ initialItems }: { initialItems: AdminArticleRecord[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewTab, setPreviewTab] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [modalOpen, saving]);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("THI_TRUONG");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverImages, setCoverImages] = useState<string[]>(["/images/seed/news-architecture.webp"]);
  const [readingMinutes, setReadingMinutes] = useState("4");
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState("PUBLISHED");

  const openCreate = () => {
    setEditingId(null);
    setTitle("");
    setCategory("THI_TRUONG");
    setExcerpt("");
    setContent("## Tiêu đề mục\n\nNội dung bài viết…");
    setCoverImages(["/images/seed/news-architecture.webp"]);
    setReadingMinutes("4");
    setFeatured(false);
    setStatus("PUBLISHED");
    setPreviewTab(false);
    setModalOpen(true);
  };

  const openEdit = (art: AdminArticleRecord) => {
    setEditingId(art.id);
    setTitle(art.title);
    setCategory(art.category);
    setExcerpt(art.excerpt);
    setContent(art.content);
    setCoverImages(art.coverImage ? [art.coverImage] : ["/images/seed/news-architecture.webp"]);
    setReadingMinutes(String(art.readingMinutes));
    setFeatured(art.featured);
    setStatus(art.status);
    setPreviewTab(false);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(
        editingId ? `/api/admin/articles/${editingId}` : "/api/admin/articles",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            category,
            excerpt,
            content,
            coverImage: coverImages[0] || "/images/seed/news-architecture.webp",
            readingMinutes: Number(readingMinutes) || 4,
            featured,
            status,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể lưu bài viết.");
        return;
      }

      if (editingId) {
        setItems((prev) => prev.map((x) => (x.id === editingId ? data.item : x)));
        toast.success("Đã cập nhật bài viết.");
      } else {
        setItems((prev) => [data.item, ...prev]);
        toast.success("Đã tạo bài viết mới.");
      }
      setModalOpen(false);
      router.refresh();
    } catch {
      toast.error("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/articles/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || "Không thể xóa bài viết.");
        return;
      }
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      toast.success("Đã xóa bài viết.");
      setDeleteTarget(null);
      router.refresh();
    } catch {
      toast.error("Không thể kết nối máy chủ.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={`Tin tức (${items.length})`}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className={ADMIN_BTN_PRIMARY}
          >
            <Plus className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
            <span>Viết bài mới</span>
          </button>
        }
      />

      {items.length === 0 ? (
        <div className={`${ADMIN_CARD} py-12 text-center`}>
          <p className="text-sm font-semibold text-[var(--navy-900)]">
            Chưa có bài viết nào.
          </p>
          <p className="mt-1 text-xs text-[var(--ink-600)]">
            Nhấn &ldquo;Viết bài mới&rdquo; để đăng bài viết đầu tiên.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Cards (<768px) */}
          <div className="space-y-3 md:hidden">
            {items.map((art) => (
              <article
                key={art.id}
                className={`${ADMIN_SURFACE} space-y-2.5 p-5`}
              >
                <div>
                  <p className="font-semibold text-[var(--navy-900)]">{art.title}</p>
                  <p className="mt-1 flex flex-wrap gap-x-2.5 text-xs text-[var(--ink-600)]">
                    <span>{ARTICLE_CATEGORY_LABELS[art.category] || art.category}</span>
                    <span>{art.readingMinutes} phút đọc</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      art.status === "PUBLISHED"
                        ? "bg-[var(--success-100)] text-[var(--success-700)]"
                        : "bg-[var(--surface-muted)] text-[var(--navy-900)]"
                    }`}
                  >
                    {art.status === "PUBLISHED" ? "Đã xuất bản" : "Bản nháp"}
                  </span>

                  <div className="flex items-center gap-2">
                    {art.status === "PUBLISHED" && (
                      <Link
                        href={`/tin-tuc/${art.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="whitespace-nowrap text-xs font-medium text-[var(--ink-600)] hover:text-[var(--navy-900)]"
                      >
                        Xem
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(art)}
                      className={ADMIN_BTN_SECONDARY_SM}
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ id: art.id, title: art.title })}
                      aria-label={`Xóa ${art.title}`}
                      className="rounded-full p-2 text-[var(--danger-700)] hover:bg-[var(--danger-100)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Desktop Table (>=768px) */}
          <div className={`hidden overflow-x-auto ${ADMIN_SURFACE} md:block`}>
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-bg)] text-xs text-[var(--ink-600)]">
                  <th className="p-3.5">Tiêu đề</th>
                  <th className="whitespace-nowrap p-3.5">Chuyên mục</th>
                  <th className="whitespace-nowrap p-3.5">Trạng thái</th>
                  <th className="whitespace-nowrap p-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {items.map((art) => (
                  <tr key={art.id} className="hover:bg-[var(--surface-bg)]/50">
                    <td className="p-3.5">
                      <p className="font-semibold text-[var(--navy-900)]">{art.title}</p>
                      <p className="text-xs text-[var(--ink-600)]">{art.readingMinutes} phút đọc</p>
                    </td>
                    <td className="whitespace-nowrap p-3.5 text-xs">
                      {ARTICLE_CATEGORY_LABELS[art.category] || art.category}
                    </td>
                    <td className="whitespace-nowrap p-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          art.status === "PUBLISHED"
                            ? "bg-[var(--success-100)] text-[var(--success-700)]"
                            : "bg-[var(--surface-muted)] text-[var(--navy-900)]"
                        }`}
                      >
                        {art.status === "PUBLISHED" ? "Đã xuất bản" : "Bản nháp"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap p-3.5 text-right">
                      <div className="inline-flex items-center gap-2 whitespace-nowrap">
                        {art.status === "PUBLISHED" && (
                          <Link
                            href={`/tin-tuc/${art.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="whitespace-nowrap text-xs font-medium text-[var(--ink-600)] hover:text-[var(--navy-900)]"
                          >
                            Xem
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(art)}
                          className={ADMIN_BTN_SECONDARY_SM}
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ id: art.id, title: art.title })}
                          aria-label={`Xóa ${art.title}`}
                          className="rounded-full p-2 text-[var(--danger-700)] hover:bg-[var(--danger-100)]"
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
        </>
      )}

      {modalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget && !saving) {
                setModalOpen(false);
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="article-modal-title"
              className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-[var(--surface-card)] shadow-lg sm:rounded-3xl"
            >
              <div className="shrink-0 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 py-4">
                <h2
                  id="article-modal-title"
                  className="font-display text-lg font-semibold text-[var(--navy-900)]"
                >
                  {editingId ? "Chỉnh sửa bài viết" : "Thêm bài viết mới"}
                </h2>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  aria-label="Đóng"
                  className="rounded-full p-2 text-[var(--ink-600)] transition-colors hover:bg-[var(--surface-bg)] hover:text-[var(--navy-900)]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <form onSubmit={handleSave} className="flex flex-1 flex-col overflow-hidden">
                <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
                  <div>
                    <label htmlFor="article-title" className="block text-xs font-semibold text-[var(--ink-900)]">
                      Tiêu đề *
                    </label>
                    <input
                      id="article-title"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className={ADMIN_INPUT}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label htmlFor="article-category" className="block text-xs font-semibold text-[var(--ink-900)]">
                        Chuyên mục
                      </label>
                      <select
                        id="article-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className={`${ADMIN_SELECT} mt-1.5 w-full`}
                      >
                        <option value="THI_TRUONG">Thị trường</option>
                        <option value="PHAP_LY">Pháp lý và thủ tục</option>
                        <option value="KINH_NGHIEM">Kinh nghiệm mua thuê</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="article-status" className="block text-xs font-semibold text-[var(--ink-900)]">
                        Trạng thái
                      </label>
                      <select
                        id="article-status"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className={`${ADMIN_SELECT} mt-1.5 w-full`}
                      >
                        <option value="PUBLISHED">Xuất bản</option>
                        <option value="DRAFT">Bản nháp</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="article-minutes" className="block text-xs font-semibold text-[var(--ink-900)]">
                        Thời gian đọc (phút)
                      </label>
                      <input
                        id="article-minutes"
                        type="number"
                        min={1}
                        max={60}
                        value={readingMinutes}
                        onChange={(e) => setReadingMinutes(e.target.value)}
                        className={ADMIN_INPUT}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="article-excerpt" className="block text-xs font-semibold text-[var(--ink-900)]">
                      Tóm tắt *
                    </label>
                    <textarea
                      id="article-excerpt"
                      required
                      rows={2}
                      value={excerpt}
                      onChange={(e) => setExcerpt(e.target.value)}
                      className={ADMIN_TEXTAREA}
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label htmlFor="article-content" className="text-xs font-semibold text-[var(--ink-900)]">
                        Nội dung bài viết (dùng ## cho tiêu đề mục, dấu - cho danh sách) *
                      </label>
                      <button
                        type="button"
                        onClick={() => setPreviewTab((v) => !v)}
                        className={ADMIN_BTN_SECONDARY_SM}
                      >
                        {previewTab ? "Soạn thảo" : "Xem trước"}
                      </button>
                    </div>
                    {previewTab ? (
                      <div className="mt-1.5 rounded-2xl bg-[var(--surface-bg)] p-4">
                        <MarkdownContent content={content} />
                      </div>
                    ) : (
                      <textarea
                        id="article-content"
                        required
                        rows={8}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className={`${ADMIN_TEXTAREA} font-mono text-xs`}
                      />
                    )}
                  </div>

                  <ImageUploader
                    mode="public"
                    values={coverImages}
                    maxFiles={1}
                    label="Ảnh bìa bài viết"
                    onChange={setCoverImages}
                  />

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--ink-900)]">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                    />
                    <span>Đặt làm bài nổi bật</span>
                  </label>
                </div>

                <div className="shrink-0 flex flex-wrap justify-end gap-2.5 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 py-3.5">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setModalOpen(false)}
                    className={ADMIN_BTN_SECONDARY}
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className={ADMIN_BTN_PRIMARY}
                  >
                    {saving ? "Đang lưu…" : "Lưu bài viết"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa bài viết"
        description={`Xóa bài viết "${deleteTarget?.title || ""}"? Thao tác này không thể hoàn tác.`}
        confirmLabel="Xóa bài viết"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
