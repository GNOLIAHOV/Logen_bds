export interface ContactNeedConfig {
  id: string;
  label: string;
  leadType: "CONSULTATION" | "LEGAL";
  prepHeading: string;
  prepItems: string[];
}

export interface ContactProcessStep {
  step: string;
  title: string;
  image: string;
  imageAlt: string;
  brandDoes: string;
  youPrepare: string;
}

export const DEFAULT_CONTACT_PREP = {
  heading: "Thông tin nên chuẩn bị trước cuộc gọi",
  items: [
    "Việc bạn cần làm, kể ngắn là đủ",
    "Khu vực hoặc dự án bạn quan tâm",
    "Giấy tờ liên quan nếu đang có",
  ],
};

export const CONTACT_NEEDS: ContactNeedConfig[] = [
  {
    id: "mua",
    label: "Mua bất động sản",
    leadType: "CONSULTATION",
    prepHeading: "Trước cuộc gọi về việc mua",
    prepItems: [
      "Khu vực ưu tiên và loại hình muốn tìm",
      "Ngân sách dự kiến hoặc tỷ lệ vay ngân hàng",
      "Thời gian mong muốn nhận nhà hoặc công chứng",
    ],
  },
  {
    id: "thue",
    label: "Thuê bất động sản",
    leadType: "CONSULTATION",
    prepHeading: "Trước cuộc gọi về việc thuê",
    prepItems: [
      "Khu vực thuận tiện đi lại và số phòng ngủ",
      "Mức thuê mỗi tháng phù hợp ngân sách",
      "Ngày dự kiến dọn vào và thời hạn thuê",
    ],
  },
  {
    id: "du-an",
    label: "Dự án",
    leadType: "CONSULTATION",
    prepHeading: "Trước cuộc gọi về dự án",
    prepItems: [
      "Tên dự án hoặc khu vực bạn đang cân nhắc",
      "Loại căn, diện tích và tầm tài chính",
      "Mục tiêu mua ở thực hay đầu tư trung hạn",
    ],
  },
  {
    id: "tu-van-phap-ly",
    label: "Tư vấn pháp lý",
    leadType: "LEGAL",
    prepHeading: "Trước cuộc trao đổi pháp lý",
    prepItems: [
      "Ảnh chụp sổ hồng, sổ đỏ hoặc hợp đồng hiện có",
      "Bản thảo hợp đồng đặt cọc hoặc chuyển nhượng (nếu có)",
      "Điểm bạn đang băn khoăn trước khi xuống tiền",
    ],
  },
  {
    id: "ho-tro-cong-chung",
    label: "Hỗ trợ công chứng",
    leadType: "LEGAL",
    prepHeading: "Trước buổi hẹn công chứng",
    prepItems: [
      "Ảnh giấy tờ tài sản cần chuyển nhượng",
      "Số người đứng tên mỗi bên và tình trạng hôn nhân",
      "Ngày dự kiến ký công chứng để sắp lịch trước",
    ],
  },
  {
    id: "thu-tuc-giay-to",
    label: "Thủ tục giấy tờ bất động sản",
    leadType: "LEGAL",
    prepHeading: "Trước khi làm thủ tục",
    prepItems: [
      "Hợp đồng đã công chứng hoặc giấy tờ vừa nhận",
      "Giấy chứng nhận hiện tại của tài sản",
      "Thông báo thuế hoặc giấy hẹn bổ sung nếu đã nộp",
    ],
  },
];

export const CONTACT_PROCESS_STEPS: ContactProcessStep[] = [
  {
    step: "Bước 1",
    title: "Logen gọi lại để hiểu rõ việc",
    image: "/images/services/workbench-consult.webp",
    imageAlt: "Chuyên viên gọi lại xác nhận nhu cầu khách hàng",
    brandDoes:
      "Hỏi nhu cầu, khu vực, ngân sách hoặc giấy tờ đang vướng rồi chọn người phụ trách phù hợp.",
    youPrepare: "Một số điện thoại nghe được và vài dòng về việc đang cần.",
  },
  {
    step: "Bước 2",
    title: "Hẹn xem nhà hoặc xem hồ sơ",
    image: "/images/services/couple-process.webp",
    imageAlt: "Hẹn xem thực tế tài sản hoặc đối chiếu hồ sơ",
    brandDoes:
      "Sắp lịch xem tài sản thực tế hoặc buổi đọc hợp đồng và giấy tờ cùng bạn.",
    youPrepare: "Khung giờ rảnh và bản chụp giấy tờ liên quan nếu có.",
  },
  {
    step: "Bước 3",
    title: "Thống nhất bước tiếp theo",
    image: "/images/services/hero-signing.webp",
    imageAlt: "Thống nhất đầu việc, lộ trình và chi phí minh bạch",
    brandDoes:
      "Ghi rõ việc cần làm, người phụ trách và chi phí để bạn cân nhắc trước khi tiến hành.",
    youPrepare: "Câu hỏi còn lại và quyết định tiếp tục hay dừng lại.",
  },
];

/**
 * Resolves a query param such as ?need=tu-van-phap-ly or a topic label to a ContactNeedConfig.
 */
export function resolveContactNeed(raw?: string | null): ContactNeedConfig | null {
  const clean = (raw || "").trim().toLowerCase();
  if (!clean) return null;

  return (
    CONTACT_NEEDS.find(
      (item) =>
        item.id.toLowerCase() === clean ||
        item.label.toLowerCase() === clean,
    ) || null
  );
}

/**
 * Combines the optional project/listing interest input with the freeform message
 * so LeadForm submissions carry structured context cleanly into Admin.
 */
export function composeContactLeadMessage(
  interest: string,
  message: string,
): string {
  const cleanInterest = interest.trim();
  const cleanMessage = message.trim();

  if (cleanInterest && cleanMessage) {
    return `Quan tâm: ${cleanInterest}\n${cleanMessage}`;
  }
  if (cleanInterest) {
    return `Quan tâm: ${cleanInterest}`;
  }
  return cleanMessage;
}
