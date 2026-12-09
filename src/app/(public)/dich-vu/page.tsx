import type { Metadata } from "next";
import { FileCheck2, Landmark, Scale } from "lucide-react";
import { LeadForm } from "@/components/public/LeadForm";
import { LegalDossierWorkbench } from "@/components/public/LegalDossierWorkbench";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dịch vụ pháp lý & Bàn hồ sơ giao dịch",
  description: "Hướng dẫn hồ sơ 5 bước cho mua bán, chuyển nhượng HĐMB, cho thuê và hỗ trợ công chứng đăng bộ.",
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, settings] = await Promise.all([searchParams, getSiteSettings()]);
  const initialScenarioId =
    typeof sp.tinh_huong === "string" ? sp.tinh_huong : undefined;

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen space-y-12">
        <div className="max-w-3xl">
          <h1 className="font-display text-3xl font-extrabold text-[var(--navy-900)] sm:text-4xl">
            Kiểm tra hồ sơ và công chứng
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
            Sử dụng bàn hồ sơ giao dịch bên dưới để xem từng loại giấy tờ cần chuẩn bị, phần việc bạn tự làm và phần việc {settings.brandName} hỗ trợ.
          </p>
        </div>

        <div className="grid-cards-3">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
            <Scale className="h-7 w-7 text-[var(--gold-600)]" aria-hidden="true" />
            <h2 className="mt-4 font-display text-lg font-bold text-[var(--navy-900)]">
              Rà soát trước đặt cọc
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-600)]">
              Đối chiếu sổ gốc, thông tin quy hoạch, lịch sử thế chấp hoặc xác nhận đủ điều kiện chuyển nhượng HĐMB.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
            <FileCheck2 className="h-7 w-7 text-[var(--gold-600)]" aria-hidden="true" />
            <h2 className="mt-4 font-display text-lg font-bold text-[var(--navy-900)]">
              Soạn thảo & công chứng
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-600)]">
              Soạn điều khoản cọc chặt chẽ, sắp xếp lịch công chứng viên và hỗ trợ thủ tục giải chấp song song (nếu có).
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
            <Landmark className="h-7 w-7 text-[var(--gold-600)]" aria-hidden="true" />
            <h2 className="mt-4 font-display text-lg font-bold text-[var(--navy-900)]">
              Kê khai thuế & sang tên
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-600)]">
              Thay mặt nộp hồ sơ thuế TNCN, lệ phí trước bạ và theo dõi biên nhận đăng bộ đến khi ra sổ mới.
            </p>
          </div>
        </div>

        <LegalDossierWorkbench
          initialScenarioId={initialScenarioId}
          brandName={settings.brandName}
        />

        <div className="mx-auto max-w-3xl">
          <LeadForm
            defaultType="LEGAL"
            defaultTopic="Tư vấn pháp lý"
            topics={[
              "Tư vấn pháp lý",
              "Hỗ trợ công chứng",
              "Thủ tục giấy tờ bất động sản",
            ]}
            sourcePath="/dich-vu"
            heading="Đặt câu hỏi trực tiếp cho bộ phận pháp lý"
            subtitle="Mô tả ngắn gọn tình huống giấy tờ của bạn để được tư vấn bước xử lý phù hợp."
            showPreferredDate={false}
          />
        </div>
      </div>
    </div>
  );
}
