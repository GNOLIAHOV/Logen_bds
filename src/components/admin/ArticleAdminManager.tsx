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
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, artTitle: string) => {
    if (!window.confirm(`Xóa bài viết "${artTitle}"?`)) return;
    const res = await fetch(`/api/admin/articles/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      toast.success("Đã xóa bài viết.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[var(--navy-900)]">
            Tin tức ({items.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--navy-900)] px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
          <span>Viết bài mới</span>
        </button>
      </div>

      {/* Mobile Cards (<768px) */}
      <div className="space-y-3 md:hidden">
        {items.map((art) => (
          <article
            key={art.id}
            className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
          >
            <div>
              <p className="font-semibold text-[var(--navy-900)]">{art.title}</p>
              <p className="mt-1 flex flex-wrap gap-x-2.5 text-xs text-[var(--ink-600)]">
                <span>{ARTICLE_CATEGORY_LABELS[art.category] || art.category}</span>
                <span>{art.readingMinutes} phút đọc</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
              <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)]">
                {art.status === "PUBLISHED" ? "Đã xuất bản" : "Bản nháp"}
              </span>

              <div className="flex items-center gap-2">
                <Link
                  href={`/tin-tuc/${art.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="whitespace-nowrap text-xs font-medium text-[var(--ink-600)] hover:text-[var(--navy-900)]"
                >
                  Xem
                </Link>
                <button
                  type="button"
                  onClick={() => openEdit(art)}
                  className="whitespace-nowrap rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)]"
                >
                  Sửa
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(art.id, art.title)}
                  aria-label={`Xóa ${art.title}`}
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
              <tr key={art.id}>
                <td className="p-3.5">
                  <p className="font-semibold text-[var(--navy-900)]">{art.title}</p>
                  <p className="text-xs text-[var(--ink-600)]">{art.readingMinutes} phút đọc</p>
                </td>
                <td className="whitespace-nowrap p-3.5 text-xs">
                  {ARTICLE_CATEGORY_LABELS[art.category] || art.category}
                </td>
                <td className="whitespace-nowrap p-3.5 text-xs font-semibold">
                  {art.status === "PUBLISHED" ? "Đã xuất bản" : "Bản nháp"}
                </td>
                <td className="whitespace-nowrap p-3.5 text-right">
                  <div className="inline-flex items-center gap-2 whitespace-nowrap">
                    <Link
                      href={`/tin-tuc/${art.slug}`}
                      target="_blank"
                  rel="noopener noreferrer"
                      className="whitespace-nowrap text-xs font-medium text-[var(--ink-600)] hover:text-[var(--navy-900)]"
                    >
                      Xem
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEdit(art)}
                      className="whitespace-nowrap rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)]"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(art.id, art.title)}
                      aria-label={`Xóa ${art.title}`}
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

      {modalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[var(--surface-card)] p-6 shadow-lg">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
                {editingId ? "Chỉnh sửa bài viết" : "Thêm bài viết mới"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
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
                  <label className="block text-xs font-semibold">Chuyên mục</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
                  >
                    <option value="THI_TRUONG">Thị trường</option>
                    <option value="PHAP_LY">Pháp lý và thủ tục</option>
                    <option value="KINH_NGHIEM">Kinh nghiệm mua thuê</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold">Trạng thái</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
                  >
                    <option value="PUBLISHED">Xuất bản</option>
                    <option value="DRAFT">Bản nháp</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold">Thời gian đọc (phút)</label>
                  <input
                    type="number"
                    min={1}
                    value={readingMinutes}
                    onChange={(e) => setReadingMinutes(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">Tóm tắt *</label>
                <textarea
                  required
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold">
                    Nội dung bài viết (dùng ## cho tiêu đề mục, dấu - cho danh sách) *
                  </label>
                  <button
                    type="button"
                    onClick={() => setPreviewTab((v) => !v)}
                    className="text-xs font-semibold text-[var(--navy-800)] underline"
                  >
                    {previewTab ? "Quay lại soạn thảo" : "Xem trước bài viết"}
                  </button>
                </div>
                {previewTab ? (
                  <div className="mt-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4">
                    <MarkdownContent content={content} />
                  </div>
                ) : (
                  <textarea
                    required
                    rows={8}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 font-mono text-xs"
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

              <label className="inline-flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                <span>Đặt làm bài nổi bật</span>
              </label>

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
                  {saving ? "Đang lưu…" : "Lưu bài viết"}
                </button>
              </div>
            </form>
          </div>
        </div>,
          document.body,
        )}
    </div>
  );
}
