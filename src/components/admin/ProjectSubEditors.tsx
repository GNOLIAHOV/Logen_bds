"use client";

import { Trash2 } from "lucide-react";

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

export interface TimelineItem {
  phase: string;
  title: string;
  status: "DONE" | "IN_PROGRESS" | "UPCOMING";
  detail: string;
}

interface ProjectSubEditorsProps {
  commuteTimes: CommuteItem[];
  onChangeCommuteTimes: React.Dispatch<React.SetStateAction<CommuteItem[]>>;
  floorplans: FloorplanItem[];
  onChangeFloorplans: React.Dispatch<React.SetStateAction<FloorplanItem[]>>;
  timeline: TimelineItem[];
  onChangeTimeline: React.Dispatch<React.SetStateAction<TimelineItem[]>>;
}

export function ProjectSubEditors({
  commuteTimes,
  onChangeCommuteTimes,
  floorplans,
  onChangeFloorplans,
  timeline,
  onChangeTimeline,
}: ProjectSubEditorsProps) {
  return (
    <>
      {/* Commute Times Editor */}
      <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-[var(--navy-900)]">
            Thời gian di chuyển tới các điểm trọng yếu
          </p>
          <button
            type="button"
            onClick={() =>
              onChangeCommuteTimes((prev) => [...prev, { destination: "", duration: "" }])
            }
            className="rounded-lg border border-[var(--navy-900)] bg-[var(--surface-card)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)]"
          >
            + Thêm điểm đến
          </button>
        </div>
        {commuteTimes.map((c, idx) => (
          <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_140px_36px]">
            <input
              value={c.destination}
              onChange={(e) =>
                onChangeCommuteTimes((prev) =>
                  prev.map((row, i) =>
                    i === idx ? { ...row, destination: e.target.value } : row,
                  ),
                )
              }
              placeholder="VD: Trung tâm Quận 1"
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 text-xs"
            />
            <input
              value={c.duration}
              onChange={(e) =>
                onChangeCommuteTimes((prev) =>
                  prev.map((row, i) =>
                    i === idx ? { ...row, duration: e.target.value } : row,
                  ),
                )
              }
              placeholder="VD: 12 phút"
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 text-xs"
            />
            <button
              type="button"
              onClick={() =>
                onChangeCommuteTimes((prev) => prev.filter((_, i) => i !== idx))
              }
              aria-label="Xóa điểm đến"
              className="flex h-9 items-center justify-center rounded-lg text-[var(--danger-700)] hover:bg-[var(--danger-100)]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Floorplans Editor */}
      <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-[var(--navy-900)]">
            Mặt bằng các loại căn ({floorplans.length})
          </p>
          <button
            type="button"
            onClick={() =>
              onChangeFloorplans((prev) => [
                ...prev,
                {
                  id: `fp-${Date.now()}`,
                  label: "Căn 2 phòng ngủ",
                  bedrooms: 2,
                  areaSqm: 78,
                  priceHint: "Từ 5 tỷ",
                  image: "/images/seed/floorplan-2pn.svg",
                  notes: "",
                },
              ])
            }
            className="rounded-lg border border-[var(--navy-900)] bg-[var(--surface-card)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)]"
          >
            + Thêm mặt bằng
          </button>
        </div>
        {floorplans.map((fp, idx) => (
          <div
            key={fp.id}
            className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3"
          >
            <div className="grid gap-2 sm:grid-cols-4">
              <input
                value={fp.label}
                onChange={(e) =>
                  onChangeFloorplans((prev) =>
                    prev.map((r, i) => (i === idx ? { ...r, label: e.target.value } : r)),
                  )
                }
                placeholder="Tên loại căn"
                className="h-9 rounded-lg border border-[var(--border-subtle)] px-2.5 text-xs sm:col-span-2"
              />
              <input
                type="number"
                value={fp.areaSqm}
                onChange={(e) =>
                  onChangeFloorplans((prev) =>
                    prev.map((r, i) =>
                      i === idx ? { ...r, areaSqm: Number(e.target.value) || 0 } : r,
                    ),
                  )
                }
                placeholder="Diện tích m²"
                className="h-9 rounded-lg border border-[var(--border-subtle)] px-2.5 text-xs"
              />
              <input
                value={fp.priceHint}
                onChange={(e) =>
                  onChangeFloorplans((prev) =>
                    prev.map((r, i) =>
                      i === idx ? { ...r, priceHint: e.target.value } : r,
                    ),
                  )
                }
                placeholder="Giá tham chiếu"
                className="h-9 rounded-lg border border-[var(--border-subtle)] px-2.5 text-xs"
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-[100px_1fr_1fr_36px]">
              <input
                type="number"
                value={fp.bedrooms}
                onChange={(e) =>
                  onChangeFloorplans((prev) =>
                    prev.map((r, i) =>
                      i === idx ? { ...r, bedrooms: Number(e.target.value) || 0 } : r,
                    ),
                  )
                }
                placeholder="Số PN"
                className="h-9 rounded-lg border border-[var(--border-subtle)] px-2.5 text-xs"
              />
              <input
                value={fp.image}
                onChange={(e) =>
                  onChangeFloorplans((prev) =>
                    prev.map((r, i) => (i === idx ? { ...r, image: e.target.value } : r)),
                  )
                }
                placeholder="Đường dẫn ảnh sơ đồ"
                className="h-9 rounded-lg border border-[var(--border-subtle)] px-2.5 text-xs"
              />
              <input
                value={fp.notes}
                onChange={(e) =>
                  onChangeFloorplans((prev) =>
                    prev.map((r, i) => (i === idx ? { ...r, notes: e.target.value } : r)),
                  )
                }
                placeholder="Ghi chú thiết kế"
                className="h-9 rounded-lg border border-[var(--border-subtle)] px-2.5 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  onChangeFloorplans((prev) => prev.filter((_, i) => i !== idx))
                }
                aria-label="Xóa mặt bằng"
                className="flex h-9 items-center justify-center rounded-lg text-[var(--danger-700)] hover:bg-[var(--danger-100)]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Timeline Editor */}
      <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-[var(--navy-900)]">
            Các mốc tiến độ xây dựng & pháp lý ({timeline.length})
          </p>
          <button
            type="button"
            onClick={() =>
              onChangeTimeline((prev) => [
                ...prev,
                { phase: "Quý 1/2027", title: "", status: "UPCOMING", detail: "" },
              ])
            }
            className="rounded-lg border border-[var(--navy-900)] bg-[var(--surface-card)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)]"
          >
            + Thêm mốc tiến độ
          </button>
        </div>
        {timeline.map((tl, idx) => (
          <div
            key={idx}
            className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3"
          >
            <div className="grid gap-2 sm:grid-cols-[120px_1fr_140px_36px]">
              <input
                value={tl.phase}
                onChange={(e) =>
                  onChangeTimeline((prev) =>
                    prev.map((r, i) => (i === idx ? { ...r, phase: e.target.value } : r)),
                  )
                }
                placeholder="Thời điểm"
                className="h-9 rounded-lg border border-[var(--border-subtle)] px-2.5 text-xs"
              />
              <input
                value={tl.title}
                onChange={(e) =>
                  onChangeTimeline((prev) =>
                    prev.map((r, i) => (i === idx ? { ...r, title: e.target.value } : r)),
                  )
                }
                placeholder="Tên mốc tiến độ"
                className="h-9 rounded-lg border border-[var(--border-subtle)] px-2.5 text-xs"
              />
              <select
                value={tl.status}
                onChange={(e) =>
                  onChangeTimeline((prev) =>
                    prev.map((r, i) =>
                      i === idx
                        ? { ...r, status: e.target.value as TimelineItem["status"] }
                        : r,
                    ),
                  )
                }
                className="rounded-lg border border-[var(--border-subtle)] px-2 py-1.5 text-xs leading-4"
              >
                <option value="DONE">Đã xong</option>
                <option value="IN_PROGRESS">Đang làm</option>
                <option value="UPCOMING">Dự kiến</option>
              </select>
              <button
                type="button"
                onClick={() =>
                  onChangeTimeline((prev) => prev.filter((_, i) => i !== idx))
                }
                aria-label="Xóa mốc tiến độ"
                className="flex h-9 items-center justify-center rounded-lg text-[var(--danger-700)] hover:bg-[var(--danger-100)]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <input
              value={tl.detail}
              onChange={(e) =>
                onChangeTimeline((prev) =>
                  prev.map((r, i) => (i === idx ? { ...r, detail: e.target.value } : r)),
                )
              }
              placeholder="Mô tả chi tiết hạng mục"
              className="h-9 w-full rounded-lg border border-[var(--border-subtle)] px-2.5 text-xs"
            />
          </div>
        ))}
      </div>
    </>
  );
}
