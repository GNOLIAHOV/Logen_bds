import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, FileCheck2, Handshake, ShieldCheck } from "lucide-react";
import { ProjectCard } from "@/components/public/ProjectCard";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Giới thiệu",
  description: "Cách LOGEN làm việc, thẩm định hồ sơ pháp lý và đồng hành trong từng giao dịch bất động sản.",
};

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Hiểu nhu cầu và ngân sách thực tế",
    desc: "Lắng nghe mục đích mua ở, đầu tư dài hạn hay thuê sử dụng, khoanh vùng khu vực di chuyển thuận tiện và cân đối phương án tài chính.",
  },
  {
    step: "02",
    title: "Rà soát hồ sơ pháp lý trước khi xem nhà",
    desc: "Đối chiếu tình trạng sổ hồng, hợp đồng mua bán, tiến độ đóng tiền và các ràng buộc thế chấp để loại bỏ sản phẩm mập mờ.",
  },
  {
    step: "03",
    title: "Khảo sát thực tế & so sánh minh bạch",
    desc: "Sắp xếp lịch xem thực tế, cung cấp bảng so sánh các lựa chọn tương đương về đơn giá/m², phí vận hành và tiện ích xung quanh.",
  },
  {
    step: "04",
    title: "Soạn thảo đặt cọc, công chứng & đăng bộ",
    desc: "Đồng hành từ hợp đồng đặt cọc, kiểm tra dự thảo công chứng, kê khai thuế phí cho đến khi bàn giao nhà và giấy tờ sang tên hoàn chỉnh.",
  },
];

export default async function AboutPage() {
  const [settings, featuredProjects] = await Promise.all([
    getSiteSettings(),
    prisma.project.findMany({
      where: { featured: true },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
  ]);

  return (
    <div>
      <section className="bg-[var(--navy-950)] py-14 text-white sm:py-20">
        <div className="container-logen grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-xs font-semibold text-[var(--gold-400)]">Về {settings.brandName}</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              Môi giới bất động sản đặt pháp lý và sự rõ ràng lên hàng đầu
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/80">
              {settings.brandName} tập trung phục vụ khách hàng tại{" "}
              <strong className="text-white">{settings.regions.join(" và ")}</strong> với triết lý đơn giản: thông tin rao bán phải khớp thực tế, hồ sơ phải kiểm tra trước khi xuống tiền và người mua lẫn chủ nhà đều được bảo vệ công bằng.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/san-pham"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] hover:bg-[var(--gold-400)]"
              >
                <span>Xem sản phẩm đang mở</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/lien-he"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                <span>Trao đổi với tư vấn viên</span>
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/15 bg-[var(--navy-900)]">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src="/images/seed/project-river-city.png"
                alt="Không gian dự án bất động sản do LOGEN tư vấn"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3 Core Services */}
      <section className="py-14 sm:py-16">
        <div className="container-logen">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[var(--gold-600)]">Ba mảng hoạt động chính</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[var(--navy-900)] sm:text-3xl">
              Đồng hành trọn vòng đời một giao dịch
            </h2>
          </div>

          <div className="grid-cards-3 mt-8">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6">
              <Building2 className="h-7 w-7 text-[var(--gold-600)]" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-bold text-[var(--navy-900)]">
                Giới thiệu dự án chọn lọc
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-600)]">
                Tổng hợp đầy đủ thông số pháp lý, mặt bằng từng loại căn, tiến độ thi công và bảng ước tính tài chính tại các dự án minh bạch.
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6">
              <Handshake className="h-7 w-7 text-[var(--gold-600)]" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-bold text-[var(--navy-900)]">
                Mua bán & cho thuê kiểm duyệt
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-600)]">
                Chủ nhà gửi thông tin không cần tài khoản; chúng tôi gọi xác minh, đối chiếu giấy tờ rồi mới hiển thị và giữ kín số điện thoại cá nhân chủ nhà.
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6">
              <FileCheck2 className="h-7 w-7 text-[var(--gold-600)]" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-bold text-[var(--navy-900)]">
                Pháp lý & thủ tục công chứng
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-600)]">
                Hướng dẫn chi tiết qua Bàn hồ sơ giao dịch và trực tiếp hỗ trợ công chứng, khai thuế, sang tên sổ hồng hoặc chuyển nhượng HĐMB.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Clean 4-step workflow — NO clipped headings or overlapping parallax */}
      <section className="border-y border-[var(--border-subtle)] bg-white py-14 sm:py-16">
        <div className="container-logen">
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.4fr]">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-[var(--gold-600)]">Cách {settings.brandName} làm việc</p>
              <h2 className="font-display text-2xl font-bold leading-snug text-[var(--navy-900)] sm:text-3xl">
                Quy trình một giao dịch tại {settings.brandName}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--ink-600)]">
                Mỗi bước đều có người phụ trách giải thích rõ bằng ngôn ngữ dễ hiểu để bạn chủ động kiểm soát rủi ro và thời gian.
              </p>
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--surface-muted)]">
                <img
                  src="/images/seed/listing-apt-living.png"
                  alt="Không gian căn hộ thực tế"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-4">
              {PROCESS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-5"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--navy-900)] font-display text-sm font-bold text-[var(--gold-400)]">
                      {item.step}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[var(--navy-900)]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-600)]">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured projects */}
      <section className="py-14 sm:py-16">
        <div className="container-logen">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-6 w-6 text-[var(--gold-600)]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-[var(--navy-900)]">
                Dự án đang giới thiệu
              </h2>
            </div>
            <Link
              href="/du-an"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--navy-900)] hover:text-[var(--gold-600)]"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid-cards-3 mt-8">
            {featuredProjects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
