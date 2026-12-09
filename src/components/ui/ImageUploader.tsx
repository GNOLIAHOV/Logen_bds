"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface ImageUploaderProps {
  mode: "public" | "private";
  values: string[];
  maxFiles?: number;
  label?: string;
  helperText?: string;
  previewBaseUrl?: string;
  onChange: (next: string[]) => void;
}

async function compressImageIfNeeded(file: File): Promise<File> {
  // Compress client-side only if > 3.5MB and not already small
  if (file.size <= 3.5 * 1024 * 1024) return file;
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1920;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          resolve(new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.85,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

export function ImageUploader({
  mode,
  values,
  maxFiles = 8,
  label,
  helperText,
  previewBaseUrl,
  onChange,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const endpoint = mode === "public" ? "/api/uploads" : "/api/uploads/private";

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remaining = maxFiles - values.length;
    if (remaining <= 0) {
      toast.warning(`Tối đa ${maxFiles} ảnh.`);
      return;
    }

    const selected = Array.from(files).slice(0, remaining);
    setUploading(true);
    const uploadedItems: string[] = [];

    try {
      for (const rawFile of selected) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(rawFile.type)) {
          toast.error(`"${rawFile.name}" không phải ảnh JPEG, PNG hoặc WebP.`);
          continue;
        }
        const prepared = await compressImageIfNeeded(rawFile);
        if (prepared.size > 5 * 1024 * 1024) {
          toast.error(`"${rawFile.name}" vượt quá 5 MB ngay cả sau khi nén.`);
          continue;
        }
        const formData = new FormData();
        formData.append("file", prepared);
        const res = await fetch(endpoint, { method: "POST", body: formData });
        const json = await res.json();
        if (!res.ok) {
          toast.error(json.error || `Không thể tải lên "${rawFile.name}".`);
          continue;
        }
        const value = mode === "public" ? json.url : json.key;
        if (value) uploadedItems.push(value);
      }

      if (uploadedItems.length > 0) {
        onChange([...values, ...uploadedItems]);
        toast.success(`Đã tải lên ${uploadedItems.length} ảnh.`);
      }
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const setAsCover = (index: number) => {
    if (index === 0) return;
    const next = [...values];
    const [picked] = next.splice(index, 1);
    next.unshift(picked);
    onChange(next);
  };

  const removeAt = (index: number) => {
    onChange(values.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      {label && <p className="text-sm font-semibold text-[var(--ink-900)]">{label}</p>}
      {helperText && <p className="text-xs text-[var(--ink-600)]">{helperText}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(e) => handleFilesSelected(e.target.files)}
          className="sr-only"
          id={`uploader-${mode}-${label || "files"}`}
        />
        <label
          htmlFor={`uploader-${mode}-${label || "files"}`}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[var(--navy-700)] bg-[var(--surface-bg)] px-4 py-2.5 text-sm font-medium text-[var(--navy-900)] transition-colors hover:bg-[var(--gold-100)]"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
          )}
          <span>
            {uploading ? "Đang tải ảnh…" : `Chọn ảnh (${values.length}/${maxFiles})`}
          </span>
        </label>
      </div>

      {values.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {values.map((val, idx) => {
            const imgSrc =
              mode === "public"
                ? val
                : previewBaseUrl
                  ? `${previewBaseUrl}/${val}`
                  : null;

            return (
              <div
                key={`${val}-${idx}`}
                className="group relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)]"
              >
                {imgSrc ? (
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--surface-muted)]">
                    <img
                      src={imgSrc}
                      alt={`Ảnh ${idx + 1}`}
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[4/3] flex-col items-center justify-center bg-[var(--navy-900)]/5 p-3 text-center">
                    <span className="text-xs font-semibold text-[var(--navy-900)]">
                      Hồ sơ riêng tư #{idx + 1}
                    </span>
                    <span className="mt-1 break-all text-[11px] text-[var(--ink-600)]">
                      Đã lưu bảo mật
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-1 border-t border-[var(--border-subtle)] px-2 py-1.5 text-xs">
                  {mode === "public" ? (
                    <button
                      type="button"
                      onClick={() => setAsCover(idx)}
                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium ${
                        idx === 0
                          ? "bg-[var(--gold-100)] text-[var(--navy-900)]"
                          : "text-[var(--ink-600)] hover:text-[var(--navy-900)]"
                      }`}
                    >
                      <Star className="h-3 w-3" aria-hidden="true" />
                      <span>{idx === 0 ? "Ảnh bìa" : "Đặt bìa"}</span>
                    </button>
                  ) : (
                    <span className="whitespace-nowrap text-[11px] font-medium text-[var(--ink-600)]">Nội bộ</span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeAt(idx)}
                    aria-label={`Xóa ảnh ${idx + 1}`}
                    className="rounded p-1 text-[var(--danger-700)] hover:bg-[var(--danger-100)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
