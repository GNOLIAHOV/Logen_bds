import type { Metadata } from "next";
import { ListingSubmissionForm } from "@/components/public/ListingSubmissionForm";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Đăng tin bất động sản",
  description: "Chủ nhà gửi thông tin và hình ảnh trực tiếp không cần tài khoản để được rà soát pháp lý và đăng bán.",
};

const SUBMISSION_STEPS = [
  {
    num: "01",
    title: "Bạn gửi thông tin",
    desc: "Điền phiếu hồ sơ, tải lên ảnh thực tế và ảnh giấy tờ (được che số) ngay trên web, không cần tạo tài khoản.",
  },
  {
    num: "02",
    title: "Admin gọi xác minh",
    desc: "Bộ phận phụ trách liên hệ qua số điện thoại bạn cung cấp để xác nhận quyền đăng bán và giá kỳ vọng.",
  },
  {
    num: "03",
    title: "Đối chiếu hồ sơ",
    desc: "Kiểm tra tính khớp nhau của diện tích, địa chỉ và hiện trạng giấy tờ trước khi chuẩn hóa tiêu đề.",
  },
  {
    num: "04",
    title: "Tin hiển thị công khai",
    desc: "Chỉ khi đạt thẩm định mới mở hiển thị lên giỏ hàng; nếu thiếu thông tin, Admin sẽ báo để bổ sung giúp bạn.",
  },
];

export default async function SubmitListingPage() {
  const settings = await getSiteSettings();

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen space-y-10">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[var(--gold-600)]">Dành cho chủ sở hữu</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[var(--navy-900)] sm:text-4xl">
            Gửi tin bất động sản kiểm duyệt
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
            Không cần đăng ký tài khoản. Toàn bộ thông tin và hình ảnh được lưu trực tiếp về bộ phận kiểm duyệt để xử lý nhanh và bảo mật số điện thoại cá nhân của bạn.
          </p>
        </div>

        {/* 4-stage journey */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--navy-950)] p-6 text-white">
          <p className="text-xs font-bold text-[var(--gold-400)]">ĐƯỜNG ĐI CỦA MỘT TIN</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SUBMISSION_STEPS.map((s) => (
              <div key={s.num} className="rounded-xl border border-white/10 bg-white/5 p-4">
                <span className="font-display text-sm font-bold text-[var(--gold-400)]">
                  Bước {s.num}
                </span>
                <h2 className="mt-1 font-display text-base font-bold">{s.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-white/75">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <ListingSubmissionForm
          regions={settings.regions}
          hotline={settings.hotline}
          zaloUrl={settings.zaloUrl}
        />
      </div>
    </div>
  );
}
