import type { Metadata } from "next";
import { CompareClient } from "@/components/public/CompareClient";

export const metadata: Metadata = {
  title: "Tin đã lưu & So sánh",
  description: "Xem lại danh sách bất động sản yêu thích và đối chiếu tối đa 3 căn cạnh nhau.",
};

export default function ComparePage() {
  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold text-[var(--gold-600)]">Công cụ chọn căn</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[var(--navy-900)] sm:text-4xl">
            Tin đã lưu & so sánh bất động sản
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
            Danh sách của bạn được lưu bền vững ngay trên trình duyệt và tự động cập nhật giá, trạng thái giao dịch mới nhất.
          </p>
        </div>

        <CompareClient />
      </div>
    </div>
  );
}
