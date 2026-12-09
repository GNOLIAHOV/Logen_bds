"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

const FIELD_INPUT_CLASS =
  "h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm text-[var(--ink-900)] outline-none transition-colors focus:border-[var(--navy-900)]";
const FIELD_TEXTAREA_CLASS =
  "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-sm text-[var(--ink-900)] outline-none transition-colors focus:border-[var(--navy-900)]";

export interface CommuteItem {
  destination: string;
  duration: string;
}

export interface FloorplanItem {
  id: string;
  label: string;
  bedrooms: number;
  areaSqm: number;
  priceHint: string;
  image: string;
  notes: string;
}

export interface FloorplanDraft extends FloorplanItem {
  bedroomsInput: string;
  areaSqmInput: string;
}

export interface TimelineItem {
  phase: string;
  title: string;
  status: "DONE" | "IN_PROGRESS" | "UPCOMING";
  detail: string;
}

export function toFloorplanDraft(fp: Partial<FloorplanItem>, idx = 0): FloorplanDraft {
  const bedrooms = Number.isFinite(fp.bedrooms) ? Math.max(0, Number(fp.bedrooms)) : 2;
  const areaSqm = Number.isFinite(fp.areaSqm) ? Math.max(0, Number(fp.areaSqm)) : 70;
  return {
    id: fp.id || `fp-${idx + 1}`,
    label: fp.label || "",
    bedrooms,
    areaSqm,
    bedroomsInput: fp.bedrooms !== undefined ? String(bedrooms) : "",
    areaSqmInput: fp.areaSqm !== undefined ? String(areaSqm) : "",
    priceHint: fp.priceHint || "",
    image: fp.image || "",
    notes: fp.notes || "",
  };
}

export function fromFloorplanDraft(draft: FloorplanDraft, idx = 0): FloorplanItem {
  const parsedBeds = Number.parseInt(draft.bedroomsInput.trim(), 10);
  const parsedArea = Number.parseFloat(draft.areaSqmInput.replace(",", ".").trim());
  return {
    id: draft.id || `fp-${idx + 1}`,
    label: draft.label.trim(),
    bedrooms: Number.isFinite(parsedBeds) && parsedBeds >= 0 ? parsedBeds : 0,
    areaSqm: Number.isFinite(parsedArea) && parsedArea > 0 ? parsedArea : 0,
    priceHint: draft.priceHint.trim(),
    image: draft.image.trim(),
    notes: draft.notes.trim(),
  };
}

interface CommuteTimesEditorProps {
  commuteTimes: CommuteItem[];
  setCommuteTimes: React.Dispatch<React.SetStateAction<CommuteItem[]>>;
}

export function CommuteTimesEditor({
  commuteTimes,
  setCommuteTimes,
}: CommuteTimesEditorProps) {
  return (
    <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-[var(--navy-900)]">
            Kết nối giao thông & Điểm đến lân cận
          </h4>
          <p className="text-xs text-[var(--ink-600)]">
            Giúp khách hàng ước lượng nhanh thời gian di chuyển từ dự án.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setCommuteTimes((prev) => [...prev, { destination: "", duration: "" }])
          }
          className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--surface-muted)]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Thêm điểm đến</span>
        </button>
      </div>

      {commuteTimes.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-5 text-center text-xs text-[var(--ink-600)]">
          Chưa có điểm đến nào. Bấm nút Thêm điểm đến để bổ sung thông tin kết nối.
        </div>
      ) : (
        <div className="space-y-3">
          {commuteTimes.map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5"
            >
              <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
                <span className="text-xs font-semibold text-[var(--navy-900)]">
                  Điểm đến #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCommuteTimes((prev) => prev.filter((_, i) => i !== idx))
                  }
                  aria-label={`Xóa điểm đến ${idx + 1}`}
                  className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[var(--danger-700)] hover:bg-[var(--danger-100)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Xóa</span>
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--ink-700)]">
                    Tên địa điểm / Tuyến đường
                  </label>
                  <input
                    type="text"
                    value={item.destination}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCommuteTimes((prev) =>
                        prev.map((c, i) => (i === idx ? { ...c, destination: val } : c)),
                      );
                    }}
                    placeholder="VD: Trung tâm Quận 1"
                    className={FIELD_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--ink-700)]">
                    Thời gian di chuyển
                  </label>
                  <input
                    type="text"
                    value={item.duration}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCommuteTimes((prev) =>
                        prev.map((c, i) => (i === idx ? { ...c, duration: val } : c)),
                      );
                    }}
                    placeholder="VD: 15 phút"
                    className={FIELD_INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface FloorplansTimelineEditorProps {
  floorplans: FloorplanDraft[];
  setFloorplans: React.Dispatch<React.SetStateAction<FloorplanDraft[]>>;
  timeline: TimelineItem[];
  setTimeline: React.Dispatch<React.SetStateAction<TimelineItem[]>>;
}

export function FloorplansTimelineEditor({
  floorplans,
  setFloorplans,
  timeline,
  setTimeline,
}: FloorplansTimelineEditorProps) {
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const fileInputsRef = useRef<Record<number, HTMLInputElement | null>>({});

  async function handleFloorplanImageUpload(idx: number, file: File | null) {
    if (!file) return;
    setUploadingIdx(idx);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data?.url) {
        toast.error(data?.error || "Không thể tải ảnh mặt bằng.");
        return;
      }
      setFloorplans((prev) =>
        prev.map((fp, i) => (i === idx ? { ...fp, image: String(data.url) } : fp)),
      );
      toast.success("Đã tải ảnh mặt bằng.");
    } catch {
      toast.error("Lỗi kết nối khi tải ảnh mặt bằng.");
    } finally {
      setUploadingIdx(null);
      const inputEl = fileInputsRef.current[idx];
      if (inputEl) inputEl.value = "";
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold text-[var(--navy-900)]">
              Mặt bằng căn hộ & Bố trí sản phẩm
            </h4>
            <p className="text-xs text-[var(--ink-600)]">
              Thêm từng loại căn hoặc phân khu để khách xem thông số và ảnh sơ đồ.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setFloorplans((prev) => [
                ...prev,
                {
                  id: `fp-${Date.now()}`,
                  label: "",
                  bedrooms: 2,
                  areaSqm: 70,
                  bedroomsInput: "2",
                  areaSqmInput: "70",
                  priceHint: "",
                  image: "",
                  notes: "",
                },
              ])
            }
            className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--surface-muted)]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Thêm mặt bằng</span>
          </button>
        </div>

        {floorplans.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-5 text-center text-xs text-[var(--ink-600)]">
            Chưa có mặt bằng nào. Bấm nút Thêm mặt bằng để tạo mới.
          </div>
        ) : (
          <div className="space-y-3">
            {floorplans.map((fp, idx) => (
              <div
                key={fp.id || idx}
                className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
                  <span className="text-xs font-semibold text-[var(--navy-900)]">
                    Mặt bằng #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setFloorplans((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label={`Xóa mặt bằng ${idx + 1}`}
                    className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[var(--danger-700)] hover:bg-[var(--danger-100)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Xóa</span>
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--ink-700)]">
                      Tên mặt bằng *
                    </label>
                    <input
                      type="text"
                      value={fp.label}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFloorplans((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, label: val } : item)),
                        );
                      }}
                      placeholder="VD: Căn 2PN - 72m²"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--ink-700)]">
                      Số phòng ngủ
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={fp.bedroomsInput}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^\d]/g, "");
                        setFloorplans((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  bedroomsInput: val,
                                  bedrooms: val ? Number.parseInt(val, 10) : 0,
                                }
                              : item,
                          ),
                        );
                      }}
                      placeholder="2"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--ink-700)]">
                      Diện tích (m²) *
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={fp.areaSqmInput}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^\d.,]/g, "");
                        const num = Number.parseFloat(val.replace(",", "."));
                        setFloorplans((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  areaSqmInput: val,
                                  areaSqm: Number.isFinite(num) ? num : 0,
                                }
                              : item,
                          ),
                        );
                      }}
                      placeholder="72"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--ink-700)]">
                      Khoảng giá tham khảo
                    </label>
                    <input
                      type="text"
                      value={fp.priceHint}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFloorplans((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, priceHint: val } : item,
                          ),
                        );
                      }}
                      placeholder="VD: 4,2 - 4,6 tỷ"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--ink-700)]">
                    Ghi chú mặt bằng
                  </label>
                  <textarea
                    rows={2}
                    value={fp.notes}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFloorplans((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, notes: val } : item)),
                      );
                    }}
                    placeholder="Mô tả hướng ban công, công năng hoặc điểm nổi bật của mặt bằng…"
                    className={FIELD_TEXTAREA_CLASS}
                  />
                </div>

                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-3">
                  <label className="mb-2 block text-xs font-medium text-[var(--ink-700)]">
                    Ảnh sơ đồ mặt bằng
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    {fp.image ? (
                      <div className="h-[60px] w-20 shrink-0 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)]">
                        <img
                          src={fp.image}
                          alt={fp.label || `Mặt bằng ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-[60px] w-20 shrink-0 items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--surface-card)] text-[11px] text-[var(--ink-600)]">
                        Chưa có ảnh
                      </div>
                    )}

                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={(el) => {
                            fileInputsRef.current[idx] = el;
                          }}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) =>
                            handleFloorplanImageUpload(idx, e.target.files?.[0] || null)
                          }
                        />
                        <button
                          type="button"
                          disabled={uploadingIdx === idx}
                          onClick={() => fileInputsRef.current[idx]?.click()}
                          className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--surface-muted)] disabled:opacity-60"
                        >
                          {uploadingIdx === idx ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>Tải ảnh mặt bằng</span>
                        </button>
                        {fp.image && (
                          <button
                            type="button"
                            onClick={() =>
                              setFloorplans((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, image: "" } : item,
                                ),
                              )
                            }
                            className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--danger-700)] hover:bg-[var(--danger-100)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Xóa ảnh</span>
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={fp.image}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFloorplans((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, image: val } : item,
                            ),
                          );
                        }}
                        placeholder="Hoặc dán đường dẫn ảnh (/uploads/…)"
                        className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 text-xs text-[var(--ink-900)] outline-none transition-colors focus:border-[var(--navy-900)]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold text-[var(--navy-900)]">
              Tiến độ triển khai dự án
            </h4>
            <p className="text-xs text-[var(--ink-600)]">
              Cập nhật từng mốc xây dựng và pháp lý theo thời gian.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setTimeline((prev) => [
                ...prev,
                { phase: "", title: "", status: "UPCOMING", detail: "" },
              ])
            }
            className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--surface-muted)]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Thêm mốc tiến độ</span>
          </button>
        </div>

        {timeline.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-5 text-center text-xs text-[var(--ink-600)]">
            Chưa có mốc tiến độ nào. Bấm nút Thêm mốc tiến độ để bổ sung lộ trình.
          </div>
        ) : (
          <div className="space-y-3">
            {timeline.map((step, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
                  <span className="text-xs font-semibold text-[var(--navy-900)]">
                    Mốc #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setTimeline((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label={`Xóa mốc tiến độ ${idx + 1}`}
                    className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[var(--danger-700)] hover:bg-[var(--danger-100)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Xóa</span>
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--ink-700)]">
                      Thời gian / Giai đoạn *
                    </label>
                    <input
                      type="text"
                      value={step.phase}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTimeline((prev) =>
                          prev.map((t, i) => (i === idx ? { ...t, phase: val } : t)),
                        );
                      }}
                      placeholder="VD: Quý 4/2026"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--ink-700)]">
                      Tên hạng mục *
                    </label>
                    <input
                      type="text"
                      value={step.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTimeline((prev) =>
                          prev.map((t, i) => (i === idx ? { ...t, title: val } : t)),
                        );
                      }}
                      placeholder="VD: Hoàn thiện phần thân"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--ink-700)]">
                      Trạng thái
                    </label>
                    <select
                      value={step.status}
                      onChange={(e) => {
                        const val = e.target.value as TimelineItem["status"];
                        setTimeline((prev) =>
                          prev.map((t, i) => (i === idx ? { ...t, status: val } : t)),
                        );
                      }}
                      className={FIELD_INPUT_CLASS}
                    >
                      <option value="DONE">Hoàn thành</option>
                      <option value="IN_PROGRESS">Đang thi công</option>
                      <option value="UPCOMING">Sắp tới</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--ink-700)]">
                    Chi tiết hạng mục
                  </label>
                  <textarea
                    rows={2}
                    value={step.detail}
                    onChange={(e) => {
                      const val = e.target.value;
                      setTimeline((prev) =>
                        prev.map((t, i) => (i === idx ? { ...t, detail: val } : t)),
                      );
                    }}
                    placeholder="Ghi chú nghiệm thu, tiến độ thi công hoặc thủ tục pháp lý kèm theo…"
                    className={FIELD_TEXTAREA_CLASS}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
