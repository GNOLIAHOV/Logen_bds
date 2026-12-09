import type { Metadata } from "next";
import Link from "next/link";
import { ListingSubmissionForm } from "@/components/public/ListingSubmissionForm";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Đăng tin bất động sản",
  description:
    "Gửi thông tin và hình ảnh bất động sản để bộ phận kiểm duyệt đối chiếu pháp lý và đăng bán.",
};

const SUBMISSION_STEPS = [
  {
    num: "01",
    title: "Bạn gửi thông tin",
    desc: "Điền thông số nhà đất, ảnh thực tế và giấy tờ liên quan.",
  },
  {
    num: "02",
    title: "Gọi xác minh",
    desc: "Chuyên viên gọi xác nhận quyền đăng bán và giá kỳ vọng.",
  },
  {
    num: "03",
    title: "Đối chiếu hồ sơ",
    desc: "Kiểm tra sổ, diện tích và địa chỉ trước khi mở tin.",
  },
  {
    num: "04",
    title: "Tin hiển thị",
    desc: "Hồ sơ đạt chuẩn được mở trên chuyên mục mua bán / cho thuê.",
  },
];

export default async function SubmitListingPage() {
  const settings = await getSiteSettings();

  return (
    <div className="py-8 sm:py-12">
      <div className="container-logen space-y-8">
        {/* Dark Architectural Hero with Integrated 4-Step Strip */}
        <section className="relative overflow-hidden rounded-3xl bg-[var(--navy-950)] text-white">
          <img
            src="/images/seed/listing-townhouse.webp"
            alt="Gửi tin bán và cho thuê bất động sản"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[var(--navy-950)] via-[var(--navy-950)]/90 to-[var(--navy-950)]/55"
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-6 p-6 sm:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
                  Đăng tin bán, cho thuê{" "}
                  <span className="text-[var(--gold-400)]">kiểm duyệt minh bạch</span>
                </h1>
                <p className="mt-2.5 text-sm leading-relaxed text-white/80 sm:text-base">
                  Hồ sơ được đối chiếu pháp lý và giữ kín số điện thoại chính chủ.
                </p>
              </div>

              <Link
                href="/tra-cuu-tin"
                className="whitespace-nowrap rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-xs font-bold text-[var(--navy-950)] hover:bg-[var(--gold-400)]"
              >
                Tra cứu & bổ sung hồ sơ
              </Link>
            </div>

            <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-4">
              {SUBMISSION_STEPS.map((s) => (
                <div
                  key={s.num}
                  className="rounded-2xl border border-white/10 bg-[var(--navy-950)]/75 p-4 backdrop-blur-md"
                >
                  <span className="font-display text-xs font-bold text-[var(--gold-400)]">
                    Bước {s.num}
                  </span>
                  <h2 className="mt-1 font-display text-sm font-bold text-white">{s.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-white/75">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <ListingSubmissionForm
          brandName={settings.brandName}
          regions={settings.regions}
          hotline={settings.hotline}
          zaloUrl={settings.zaloUrl}
        />
      </div>
    </div>
  );
}
