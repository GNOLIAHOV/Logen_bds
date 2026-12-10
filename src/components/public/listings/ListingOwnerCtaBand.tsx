import Link from "next/link";
import { BadgeDollarSign, ChevronRight, FileText, Home, PhoneCall } from "lucide-react";

interface ListingOwnerCtaBandProps {
  brandName: string;
}

const OWNER_REQUIREMENTS = [
  {
    icon: FileText,
    text: "Giấy tờ hiện có: sổ, hợp đồng mua bán hoặc giấy đang chờ cấp",
  },
  {
    icon: Home,
    text: "Ảnh mặt tiền và các phòng chính, chụp ban ngày rõ nét",
  },
  {
    icon: BadgeDollarSign,
    text: "Giá bán hoặc giá thuê mỗi tháng bạn mong muốn",
  },
];

/**
 * Dark navy owner consignment callout banner on /san-pham linking to /dang-tin.
 */
export function ListingOwnerCtaBand({ brandName }: ListingOwnerCtaBandProps) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-[var(--navy-950)] text-white shadow-lg">
      <div className="grid items-stretch lg:grid-cols-[1.15fr_0.85fr]">
        <div className="relative z-10 flex flex-col justify-center space-y-5 p-6 sm:p-10">
          <div>
            <h2 className="font-display text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl">
              Ký gửi nhà đất bán và cho thuê
            </h2>
            <p className="mt-2 text-sm text-white/80 sm:text-base">
              Tin hiển thị công khai sau khi {brandName} xác minh thông tin cùng chủ nhà.
            </p>
          </div>

          <ul className="space-y-2.5 text-xs text-white/90 sm:text-sm">
            {OWNER_REQUIREMENTS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.text} className="flex items-start gap-2.5">
                  <Icon
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]"
                    aria-hidden="true"
                  />
                  <span>{item.text}</span>
                </li>
              );
            })}
          </ul>

          <div className="pt-1">
            <Link
              href="/dang-tin"
              className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--gold-500)] px-6 py-3 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
            >
              <span>Đăng tin ký gửi</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="relative min-h-[240px] lg:min-h-[340px]">
          <img
            src="/images/services/keys-banner.webp"
            alt={`Ký gửi bất động sản tại ${brandName}`}
            decoding="async"
            className="h-full w-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--navy-950)] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[var(--navy-950)] lg:via-[var(--navy-950)]/55 lg:to-transparent"
            aria-hidden="true"
          />
          <div className="absolute bottom-4 left-4 right-4 sm:left-6 lg:right-auto">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--navy-950)]/85 px-4 py-2 text-xs font-semibold text-white shadow-sm">
              <PhoneCall className="h-3.5 w-3.5 text-[var(--gold-400)]" aria-hidden="true" />
              <span>{brandName} gọi lại xác minh trước khi đăng</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
