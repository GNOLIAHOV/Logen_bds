import { VN_PHONE_REGEX } from "./validation";

export interface SubmissionDocItem {
  title: string;
  note: string;
}

export interface SubmissionDocTab {
  id: string;
  label: string;
  legalStatusValue: string;
  docs: SubmissionDocItem[];
}

export interface PhotoAngleGuide {
  id: string;
  title: string;
  note: string;
  image: string;
}

export interface SubmissionChecklistInput {
  district: string;
  address: string;
  areaSqm: string;
  legalStatus: string;
  imagesCount: number;
  ownerName: string;
  ownerPhone: string;
  consent: boolean;
}

export interface SubmissionChecklistRow {
  id: "cum-tai-san" | "cum-giay-to" | "cum-lien-he";
  title: string;
  ready: boolean;
  summary: string;
}

export const SUBMISSION_WORKFLOW_STEPS = [
  {
    num: "01",
    title: "1. Bạn gửi thông tin",
    desc: "Tài sản, giấy tờ hiện có, ảnh và số liên hệ.",
    isUserStep: true,
  },
  {
    num: "02",
    title: "2. Gọi xác minh",
    desc: "Quyền đăng tài sản, giá mong muốn và hiện trạng.",
    isUserStep: false,
  },
  {
    num: "03",
    title: "3. Đối chiếu hồ sơ",
    desc: "Giấy tờ, diện tích và địa chỉ có khớp nhau không.",
    isUserStep: false,
  },
  {
    num: "04",
    title: "4. Tin hiển thị",
    desc: "Chỉ khi đạt chuẩn. Thiếu gì bộ phận duyệt báo bổ sung.",
    isUserStep: false,
  },
];

export const SUBMISSION_DOC_TABS: SubmissionDocTab[] = [
  {
    id: "so-hong",
    label: "Sổ hồng hoặc sổ đỏ",
    legalStatusValue: "Sổ hồng riêng",
    docs: [
      {
        title: "Giấy chứng nhận (sổ hồng, sổ đỏ)",
        note: "Đối chiếu người đứng tên, số thửa, địa chỉ và diện tích thực.",
      },
      {
        title: "Căn cước của chủ sở hữu",
        note: "Xác minh người gửi đúng chủ tài sản hoặc đồng sở hữu.",
      },
      {
        title: "Giấy ủy quyền, nếu bạn đăng thay",
        note: "Cần có công chứng ủy quyền hợp lệ khi ký giao dịch.",
      },
      {
        title: "Bản vẽ hoàn công hoặc phép xây dựng",
        note: "Giúp người mua kiểm tra hiện trạng nhà phố riêng lẻ.",
      },
    ],
  },
  {
    id: "hdmb",
    label: "Hợp đồng với chủ đầu tư",
    legalStatusValue: "Hợp đồng mua bán",
    docs: [
      {
        title: "Hợp đồng mua bán và phụ lục",
        note: "Kiểm tra mã căn, diện tích thông thủy và tên bên mua.",
      },
      {
        title: "Hóa đơn VAT các đợt đã đóng",
        note: "Xác nhận tỷ lệ đã thanh toán với chủ đầu tư.",
      },
      {
        title: "Biên bản bàn giao (nếu đã nhận nhà)",
        note: "Làm rõ tình trạng nhận nhà và phí quản lý.",
      },
      {
        title: "Căn cước người đứng tên hợp đồng",
        note: "Đối chiếu khớp thông tin trước khi hẹn xem nhà.",
      },
    ],
  },
  {
    id: "cho-cap-so",
    label: "Đang chờ cấp sổ",
    legalStatusValue: "Đang chờ cấp sổ",
    docs: [
      {
        title: "Hợp đồng mua bán hoặc chuyển nhượng",
        note: "Thể hiện rõ nguồn gốc giao dịch và nghĩa vụ các bên.",
      },
      {
        title: "Giấy biên nhận nộp hồ sơ cấp sổ",
        note: "Ghi rõ ngày hẹn trả kết quả tại cơ quan tiếp nhận.",
      },
      {
        title: "Chứng từ thuế, lệ phí đã nộp",
        note: "Giúp xác định tài sản đã hoàn thành nghĩa vụ tài chính.",
      },
      {
        title: "Căn cước người đứng tên hồ sơ",
        note: "Xác nhận chủ thể khi khách mua muốn xem bản đối chiếu.",
      },
    ],
  },
  {
    id: "khac",
    label: "Khác hoặc chưa rõ",
    legalStatusValue: "Giấy tờ khác",
    docs: [
      {
        title: "Giấy mua bán, tặng cho, thừa kế đang có",
        note: "Chụp rõ các trang để bộ phận pháp lý xem trước.",
      },
      {
        title: "Biên lai thuế đất hoặc hóa đơn điện nước",
        note: "Bổ sung thông tin xác nhận quá trình sử dụng ổn định.",
      },
      {
        title: "Căn cước của người gửi tin",
        note: "Liên hệ xác minh trực tiếp trước khi đưa tin lên hệ thống.",
      },
    ],
  },
];

export const PHOTO_ANGLE_GUIDES: PhotoAngleGuide[] = [
  {
    id: "front",
    title: "Mặt tiền, lối vào",
    note: "Đứng thẳng góc, lấy đủ cổng và mặt đường.",
    image: "/images/seed/listing-townhouse.webp",
  },
  {
    id: "living",
    title: "Phòng khách",
    note: "Chụp từ góc phòng, thấy hai bức tường và sàn.",
    image: "/images/seed/listing-apt-living.webp",
  },
  {
    id: "bedroom",
    title: "Phòng ngủ",
    note: "Mở rèm lấy sáng tự nhiên, tránh ngược sáng.",
    image: "/images/seed/project-garden-villas.webp",
  },
  {
    id: "view",
    title: "Ban công, hướng nhìn",
    note: "Chụp đúng hướng nhìn từ cửa chính hoặc ban công.",
    image: "/images/seed/project-river-city.webp",
  },
];

/**
 * Evaluates live submission completeness across the 3 form sections for the sticky sidebar.
 */
export function getSubmissionChecklistStatus(
  input: SubmissionChecklistInput,
): SubmissionChecklistRow[] {
  const missingProperty: string[] = [];
  if (input.district.trim().length < 2) missingProperty.push("quận/huyện");
  if (input.address.trim().length < 4) missingProperty.push("địa chỉ");
  const areaNum = Number(input.areaSqm);
  if (!Number.isFinite(areaNum) || areaNum <= 0) missingProperty.push("diện tích");

  const missingContact: string[] = [];
  if (input.ownerName.trim().length < 2) missingContact.push("họ tên");
  if (!VN_PHONE_REGEX.test(input.ownerPhone.replace(/[\s.-]/g, ""))) {
    missingContact.push("số điện thoại");
  }
  if (!input.consent) missingContact.push("xác nhận quyền đăng");

  const legalReady = input.legalStatus.trim().length >= 2;

  return [
    {
      id: "cum-tai-san",
      title: "Tài sản",
      ready: missingProperty.length === 0,
      summary:
        missingProperty.length === 0
          ? "Đã đủ thông số bắt buộc"
          : `Còn thiếu: ${missingProperty.join(", ")}`,
    },
    {
      id: "cum-giay-to",
      title: "Giấy tờ và ảnh",
      ready: legalReady,
      summary:
        input.imagesCount > 0
          ? `${input.legalStatus} · ${input.imagesCount} ảnh thực tế`
          : `${input.legalStatus} · ảnh chụp tùy chọn`,
    },
    {
      id: "cum-lien-he",
      title: "Liên hệ",
      ready: missingContact.length === 0,
      summary:
        missingContact.length === 0
          ? "Đã đủ thông tin xác minh"
          : `Còn thiếu: ${missingContact.join(", ")}`,
    },
  ];
}
