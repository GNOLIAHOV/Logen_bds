import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings } from "@/lib/site-settings";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description:
    "Quy định tiếp nhận, bảo vệ thông tin liên hệ và hồ sơ giấy tờ bất động sản của khách hàng.",
};

export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();

  const sections = [
    {
      title: "1. Thông tin chúng tôi tiếp nhận",
      body: `Khi bạn gửi yêu cầu tư vấn, đặt lịch xem nhà hoặc ký gửi bất động sản trên ${settings.brandName}, hệ thống chỉ thu thập các thông tin cần thiết gồm: họ tên, số điện thoại, địa chỉ email (nếu bạn cung cấp), nội dung nhu cầu và thông số bất động sản liên quan. Với hồ sơ ký gửi chính chủ, bạn có thể đính kèm ảnh chụp thực tế và ảnh giấy tờ pháp lý để bộ phận kiểm duyệt đối chiếu trước khi công khai.`,
    },
    {
      title: "2. Bảo mật hồ sơ pháp lý và thông tin chủ nhà",
      body: `Toàn bộ ảnh chụp Sổ hồng, Sổ đỏ, Hợp đồng mua bán và số điện thoại chủ sở hữu được lưu trong kho lưu trữ riêng tư tách biệt hoàn toàn khỏi trang công khai. Chỉ quản trị viên được xác thực mới có quyền xem để rà soát tính xác thực của bất động sản. Trang danh mục công khai tuyệt đối không hiển thị số điện thoại riêng, email cá nhân hoặc bản chụp giấy tờ gốc của khách hàng.`,
    },
    {
      title: "3. Mục đích sử dụng và chia sẻ thông tin",
      body: `${settings.brandName} chỉ sử dụng thông tin bạn gửi để gọi lại xác nhận nhu cầu, hẹn lịch xem thực tế, kiểm tra hiện trạng pháp lý theo yêu cầu hoặc gửi thông báo tiến độ duyệt tin. Chúng tôi không bán, không cho thuê và không chuyển giao dữ liệu cá nhân của khách hàng cho bên quảng cáo hay tổ chức bên thứ ba ngoài phạm vi hỗ trợ công chứng, sang tên khi có sự đồng ý trực tiếp của bạn.`,
    },
    {
      title: "4. Lưu trữ, cập nhật và xóa dữ liệu",
      body: `Thông tin tư vấn và hồ sơ ký gửi được lưu trữ an toàn trên hệ thống cơ sở dữ liệu có phân quyền kiểm soát truy cập. Với tin ký gửi cần bổ sung, bạn có thể tự cập nhật thông tin hoặc ảnh qua đường dẫn tra cứu riêng. Khi bạn muốn chỉnh sửa, ẩn tin hoặc xóa toàn bộ hồ sơ và số điện thoại khỏi hệ thống, vui lòng liên hệ trực tiếp qua hotline ${settings.hotline} hoặc email ${settings.contactEmail} để được xử lý ngay.`,
    },
  ];

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen max-w-4xl space-y-8">
        <header className="space-y-3 border-b border-[var(--border-subtle)] pb-6">
          <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[var(--navy-900)] sm:text-4xl">
            Chính sách bảo mật
          </h1>
          <p className="text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
            Nguyên tắc bảo vệ thông tin và hồ sơ tại {settings.brandName}.
          </p>
        </header>

        <div className="space-y-5">
          {sections.map((section) => (
            <section
              key={section.title}
              className="rounded-3xl bg-[var(--surface-card)] p-6 shadow-sm sm:p-7"
            >
              <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
                {section.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-700)]">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[var(--surface-slate)] p-6">
          <div className="text-sm text-[var(--ink-700)]">
            <p className="font-semibold text-[var(--navy-900)]">
              Đầu mối tiếp nhận yêu cầu bảo mật dữ liệu
            </p>
            <p className="mt-1">
              {settings.officeAddress} | Hotline: {settings.hotline} | Email: {settings.contactEmail}
            </p>
          </div>
          <Link
            href="/lien-he"
            className="whitespace-nowrap rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
          >
            Liên hệ trực tiếp
          </Link>
        </div>
      </div>
    </div>
  );
}
