import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface ListingVettingSectionProps {
  brandName: string;
}

const VETTING_STEPS = [
  {
    step: "1",
    title: "Nhận thông tin từ chủ nhà",
    detail: "Ghi rõ quyền đăng tài sản, địa chỉ, diện tích, giá mong muốn và giấy tờ hiện có.",
  },
  {
    step: "2",
    title: "Đối chiếu giấy tờ",
    detail: "So tên người đứng tên, số thửa, diện tích trên sổ hoặc hợp đồng với nội dung tin.",
  },
  {
    step: "3",
    title: "Xem hiện trạng và ảnh",
    detail: "Kiểm tra căn nhà hoặc lô đất thực tế, xác nhận thông số chính và ảnh chụp ban ngày.",
  },
  {
    step: "4",
    title: "Duyệt và hiển thị tin",
    detail: "Chỉ đưa lên trang khi dữ liệu khớp nhau; mục còn thiếu được ghi rõ để người xem biết.",
  },
];

/**
 * Four-step listing verification section displayed below the /san-pham catalog.
 */
export function ListingVettingSection({ brandName }: ListingVettingSectionProps) {
  return (
    <section className="grid items-center gap-8 py-4 lg:grid-cols-12 lg:gap-12">
      <div className="relative lg:col-span-5">
        <div className="overflow-hidden rounded-3xl bg-[var(--surface-muted)] shadow-md">
          <img
            src="/images/services/legal-review.webp"
            alt={`Đối chiếu giấy tờ nhà đất tại ${brandName}`}
            decoding="async"
            className="aspect-[4/4] w-full object-cover sm:aspect-[4/4.2]"
          />
        </div>

        <div className="relative z-10 mt-4 sm:-mt-20 sm:ml-auto sm:w-[72%]">
          <div className="overflow-hidden rounded-2xl bg-[var(--surface-card)] p-2 shadow-md">
            <img
              src="/images/seed/listing-townhouse.webp"
              alt="Kiểm tra hiện trạng trước khi duyệt tin"
              decoding="async"
              className="aspect-[16/10] w-full rounded-xl object-cover"
            />
          </div>
          <p className="mt-2 px-1 text-xs text-[var(--ink-600)]">
            Kiểm tra hiện trạng và giấy tờ trước khi mở hiển thị công khai.
          </p>
        </div>
      </div>

      <div className="space-y-5 lg:col-span-7">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
            Bốn bước kiểm duyệt trước khi đăng
          </h2>
          <p className="mt-2 text-sm text-[var(--ink-600)] sm:text-base">
            Chủ nhà gửi tin, {brandName} đối chiếu thông tin rồi mới hiển thị công khai.
          </p>
        </div>

        <div className="space-y-3">
          {VETTING_STEPS.map((item) => (
            <div
              key={item.step}
              className="flex items-start gap-4 rounded-2xl bg-[var(--surface-card)] p-4 shadow-sm"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--gold-100)] font-display text-sm font-bold text-[var(--navy-900)]">
                {item.step}
              </span>
              <div>
                <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-600)] sm:text-sm">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[var(--ink-600)]">
            Người mua vẫn nên đối chiếu bản gốc trước khi đặt cọc.
          </p>
          <Link
            href="/dich-vu"
            className="inline-flex whitespace-nowrap items-center gap-1.5 text-sm font-semibold text-[var(--navy-900)] hover:text-[var(--gold-600)]"
          >
            <span>Xem dịch vụ pháp lý</span>
            <ChevronRight className="h-4 w-4 text-[var(--gold-600)]" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
