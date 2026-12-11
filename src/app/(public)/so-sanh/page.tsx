import type { Metadata } from "next";
import Link from "next/link";
import { CompareClient } from "@/components/public/CompareClient";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Tin đã lưu & So sánh",
  description: "Xem lại danh sách bất động sản yêu thích và đối chiếu tối đa 3 căn cạnh nhau.",
};

export default function ComparePage() {
  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[var(--navy-900)] sm:text-4xl">
              Tin đã lưu và so sánh
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
              Xem lại các bất động sản đã lưu và đối chiếu tối đa 3 căn.
            </p>
          </div>
          <Link
            href="/san-pham"
            className="whitespace-nowrap rounded-full bg-[var(--surface-card)] px-5 py-2.5 text-sm font-semibold text-[var(--navy-900)] shadow-sm transition-colors hover:bg-[var(--gold-100)]"
          >
            Xem tất cả sản phẩm
          </Link>
        </div>

        <CompareClient />
      </div>
    </div>
  );
}
