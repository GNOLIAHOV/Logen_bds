import type { Metadata } from "next";
import Link from "next/link";
import { ListingSubmissionForm } from "@/components/public/ListingSubmissionForm";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Đăng tin bất động sản",
  description:
    "Gửi thông tin và hình ảnh bất động sản để bộ phận kiểm duyệt rà soát pháp lý và đăng bán.",
};

const SUBMISSION_STEPS = [
  {
    num: "01",
    title: "Bạn gửi thông tin",
    desc: "Điền thông tin tài sản, tải ảnh thực tế và giấy tờ pháp lý liên quan.",
  },
  {
    num: "02",
    title: "Chuyên viên gọi xác minh",
    desc: "Chuyên viên liên hệ qua điện thoại để xác nhận quyền sở hữu và mức giá kỳ vọng.",
  },
  {
    num: "03",
    title: "Kiểm tra điều kiện đăng tin",
    desc: "Đối chiếu diện tích, địa chỉ, ảnh thực tế và pháp lý; thông báo nếu cần bổ sung.",
  },
  {
    num: "04",
    title: "Tin hiển thị công khai",
    desc: "Hồ sơ đạt chuẩn được hiển thị lên danh sách mua bán hoặc cho thuê chính thức.",
  },
];

export default async function SubmitListingPage() {
  const settings = await getSiteSettings();

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <h1 className="font-display text-3xl font-extrabold text-[var(--navy-900)] sm:text-4xl">
              Gửi tin bất động sản kiểm duyệt
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
              Thông tin và hình ảnh được chuyển thẳng tới bộ phận kiểm duyệt để đối chiếu pháp lý và bảo mật số điện thoại chính chủ.
            </p>
          </div>

          <Link
            href="/tra-cuu-tin"
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--gold-100)]"
          >
            Tra cứu & bổ sung hồ sơ
          </Link>
        </div>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--navy-950)] p-6 text-white">
          <h2 className="font-display text-lg font-bold text-[var(--gold-400)]">
            Đường đi của một tin đăng
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SUBMISSION_STEPS.map((s) => (
              <div key={s.num} className="rounded-xl border border-white/10 bg-white/5 p-4">
                <span className="font-display text-sm font-bold text-[var(--gold-400)]">
                  Bước {s.num}
                </span>
                <h3 className="mt-1 font-display text-base font-bold">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/75">{s.desc}</p>
              </div>
            ))}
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
