export interface LegalStep {
  stepNumber: number;
  title: string;
  youDo: string;
  logenDoes: string;
}

export interface LegalChecklistDoc {
  id: string;
  name: string;
  note: string;
  stepNumbers: number[];
}

export interface LegalScenario {
  id: string;
  label: string;
  summary: string;
  estimatedDuration: string;
  steps: LegalStep[];
  documents: LegalChecklistDoc[];
}

export const LEGAL_SCENARIOS: LegalScenario[] = [
  {
    id: "buy-titled",
    label: "Mua nhà đất đã có sổ",
    summary:
      "Quy trình chuẩn cho nhà phố, đất nền hoặc căn hộ đã có Giấy chứng nhận (Sổ hồng / Sổ đỏ) đứng tên bên bán.",
    estimatedDuration: "15 đến 25 ngày làm việc (tính cả thời gian đăng bộ)",
    steps: [
      {
        stepNumber: 1,
        title: "Kiểm tra pháp lý & quy hoạch trước khi cọc",
        youDo: "Cung cấp nhu cầu, kiểm tra hiện trạng căn nhà khi đi xem thực tế.",
        logenDoes:
          "Đối chiếu bản chính sổ, kiểm tra thông tin quy hoạch, tình trạng thế chấp hoặc ngăn chặn giao dịch.",
      },
      {
        stepNumber: 2,
        title: "Ký hợp đồng đặt cọc minh bạch",
        youDo: "Chuẩn bị CCCD, thống nhất giá, tiến độ thanh toán và ngày công chứng.",
        logenDoes:
          "Soạn điều khoản cọc bảo vệ hai bên, quy định rõ trách nhiệm thuế phí và điều kiện hoàn cọc.",
      },
      {
        stepNumber: 3,
        title: "Công chứng hợp đồng chuyển nhượng",
        youDo: "Có mặt cùng bên bán tại văn phòng công chứng, thanh toán theo thỏa thuận.",
        logenDoes:
          "Đặt lịch công chứng viên, kiểm tra trước dự thảo hợp đồng và giải chấp ngân hàng (nếu có).",
      },
      {
        stepNumber: 4,
        title: "Kê khai thuế & lệ phí trước bạ",
        youDo: "Ký tờ khai thuế TNCN và lệ phí trước bạ theo hướng dẫn.",
        logenDoes:
          "Nộp hồ sơ tại chi cục thuế / bộ phận một cửa và nhận thông báo nghĩa vụ tài chính.",
      },
      {
        stepNumber: 5,
        title: "Đăng bộ sang tên & bàn giao sổ mới",
        youDo: "Nhận bàn giao nhà thực tế, biên bản điện nước và bản chính sổ đã sang tên.",
        logenDoes:
          "Theo dõi biên nhận tại Văn phòng đăng ký đất đai đến khi ra trang bổ sung hoặc cấp đổi sổ.",
      },
    ],
    documents: [
      {
        id: "bt-1",
        name: "Bản chính Sổ hồng / Sổ đỏ",
        note: "Đối chiếu số thửa, diện tích, tài sản gắn liền trên đất.",
        stepNumbers: [1, 3, 5],
      },
      {
        id: "bt-2",
        name: "CCCD / Thẻ Căn cước của bên mua & bên bán",
        note: "Còn hiệu lực, khớp thông tin trên giấy chứng nhận.",
        stepNumbers: [2, 3, 4],
      },
      {
        id: "bt-3",
        name: "Giấy xác nhận tình trạng hôn nhân / Đăng ký kết hôn",
        note: "Xác định tài sản chung hay riêng để ký đủ chủ thể tại phòng công chứng.",
        stepNumbers: [3],
      },
      {
        id: "bt-4",
        name: "Thông báo nộp lệ phí trước bạ cũ & biên lai",
        note: "Giúp kiểm tra lịch sử miễn/giảm thuế nếu có.",
        stepNumbers: [4],
      },
      {
        id: "bt-5",
        name: "Văn bản giải chấp ngân hàng (nếu đang thế chấp)",
        note: "Cần thực hiện xóa đăng ký thế chấp trước hoặc song song khi công chứng.",
        stepNumbers: [1, 3, 5],
      },
    ],
  },
  {
    id: "buy-spa",
    label: "Mua lại căn hộ chưa có sổ",
    summary:
      "Áp dụng cho căn hộ đang ở giai đoạn Hợp đồng mua bán (HĐMB) với chủ đầu tư, chưa ra sổ hồng riêng.",
    estimatedDuration: "10 đến 18 ngày làm việc",
    steps: [
      {
        stepNumber: 1,
        title: "Xin xác nhận chưa nộp hồ sơ cấp sổ từ Chủ đầu tư",
        youDo: "Kiểm tra căn hộ thực tế và lịch sử thanh toán của chủ cũ.",
        logenDoes:
          "Liên hệ chủ đầu tư kiểm tra điều kiện chuyển nhượng HĐMB và số tiền còn phải đóng.",
      },
      {
        stepNumber: 2,
        title: "Đặt cọc & kiểm tra phụ lục chuyển nhượng",
        youDo: "Thống nhất mức giá chuyển nhượng và phần giữ lại chờ bàn giao/ra sổ.",
        logenDoes:
          "Rà soát các phụ lục HĐMB, hóa đơn VAT các đợt đã đóng của chủ cũ.",
      },
      {
        stepNumber: 3,
        title: "Công chứng Văn bản chuyển nhượng HĐMB",
        youDo: "Ký văn bản chuyển nhượng tại phòng công chứng cùng bên bán.",
        logenDoes:
          "Chuẩn bị bộ HĐMB gốc, biên bản bàn giao và hóa đơn VAT để công chứng viên kiểm tra.",
      },
      {
        stepNumber: 4,
        title: "Nộp thuế TNCN chuyển nhượng HĐMB",
        youDo: "Đóng thuế đúng hạn theo thông báo của cơ quan thuế.",
        logenDoes:
          "Kê khai hồ sơ thuế và lấy xác nhận hoàn thành nghĩa vụ tài chính.",
      },
      {
        stepNumber: 5,
        title: "Nộp Chủ đầu tư xác nhận sang tên HĐMB",
        youDo: "Nhận lại Văn bản xác nhận chuyển nhượng có dấu của Chủ đầu tư.",
        logenDoes:
          "Bàn giao đủ bộ hồ sơ cho phòng pháp lý Chủ đầu tư cập nhật chủ sở hữu mới.",
      },
    ],
    documents: [
      {
        id: "bs-1",
        name: "Bản chính Hợp đồng mua bán căn hộ & phụ lục",
        note: "Đầy đủ các trang có dấu giáp lai của Chủ đầu tư.",
        stepNumbers: [1, 3, 5],
      },
      {
        id: "bs-2",
        name: "Hóa đơn GTGT các đợt đã thanh toán",
        note: "Căn cứ chứng minh tỷ lệ đã đóng (thường 95% trước nhận sổ).",
        stepNumbers: [2, 3, 5],
      },
      {
        id: "bs-3",
        name: "Giấy xác nhận của Chủ đầu tư đủ điều kiện chuyển nhượng",
        note: "Xác nhận căn hộ chưa nộp hồ sơ xin cấp GCN.",
        stepNumbers: [1, 3],
      },
      {
        id: "bs-4",
        name: "CCCD & giấy tờ hôn nhân hai bên",
        note: "Bắt buộc khi công chứng văn bản chuyển nhượng.",
        stepNumbers: [3, 4],
      },
    ],
  },
  {
    id: "sell-property",
    label: "Bán tài sản của bạn",
    summary:
      "Quy trình giúp chủ nhà chuẩn bị sẵn hồ sơ sạch để giao dịch nhanh, tránh mất cọc hoặc trễ hẹn công chứng.",
    estimatedDuration: "3 đến 5 ngày chuẩn bị hồ sơ trước khi mở bán",
    steps: [
      {
        stepNumber: 1,
        title: "Rà soát hồ sơ pháp lý & hiện trạng tài sản",
        youDo: "Chụp ảnh thực tế & gửi bản chụp giấy tờ cho Logen.",
        logenDoes:
          "Kiểm tra tính đầy đủ của sổ, tình trạng đồng sở hữu, thế chấp hoặc hoàn công.",
      },
      {
        stepNumber: 2,
        title: "Định giá tham chiếu & kế hoạch chào bán",
        youDo: "Chốt mức giá kỳ vọng và lịch thuận tiện cho khách xem nhà.",
        logenDoes:
          "Cung cấp dữ liệu giao dịch tương đồng trong khu vực và chuẩn hóa tin đăng.",
      },
      {
        stepNumber: 3,
        title: "Sàng lọc khách & dẫn xem thực tế",
        youDo: "Mở cửa hoặc ủy quyền lịch hẹn theo khung giờ cố định.",
        logenDoes:
          "Sàng lọc nhu cầu thật, bảo mật thông tin liên hệ cá nhân của chủ nhà.",
      },
      {
        stepNumber: 4,
        title: "Đàm phán đặt cọc & lịch thanh toán",
        youDo: "Chốt giá cuối và thời hạn nhận tiền.",
        logenDoes:
          "Dự thảo hợp đồng cọc chặt chẽ, tính trước phần thuế TNCN 2% và phí công chứng.",
      },
      {
        stepNumber: 5,
        title: "Công chứng, nhận tiền & bàn giao",
        youDo: "Ký công chứng và nhận thanh toán an toàn qua chuyển khoản ngân hàng.",
        logenDoes:
          "Hỗ trợ thủ tục xóa thế chấp (nếu có), kê khai thuế và bàn giao biên bản.",
      },
    ],
    documents: [
      {
        id: "sp-1",
        name: "Giấy chứng nhận (Sổ hồng/Sổ đỏ) hoặc HĐMB",
        note: "Bản chụp rõ trang thông tin tài sản để Logen kiểm tra trước.",
        stepNumbers: [1, 4, 5],
      },
      {
        id: "sp-2",
        name: "CCCD chủ sở hữu & đồng sở hữu",
        note: "Nếu đứng tên hộ gia đình cần xác định đủ thành viên ký bán.",
        stepNumbers: [1, 5],
      },
      {
        id: "sp-3",
        name: "Giấy phép xây dựng / Bản vẽ hoàn công (với nhà phố)",
        note: "Giúp người mua an tâm về hiện trạng xây dựng đúng phép.",
        stepNumbers: [1, 2],
      },
      {
        id: "sp-4",
        name: "Hợp đồng ủy quyền (nếu người đăng bán không đứng tên)",
        note: "Cần có công chứng ủy quyền hợp lệ.",
        stepNumbers: [1, 5],
      },
    ],
  },
  {
    id: "rent-property",
    label: "Thuê nhà, căn hộ",
    summary:
      "Bảo vệ quyền lợi tiền cọc, điều khoản nội thất và thủ tục đăng ký tạm trú cho người thuê dài hạn.",
    estimatedDuration: "1 đến 3 ngày từ lúc xem nhà đến khi nhận bàn giao",
    steps: [
      {
        stepNumber: 1,
        title: "Xác thực quyền cho thuê của chủ nhà",
        youDo: "Chọn căn phù hợp ngân sách, thời hạn thuê (6 tháng / 1 năm / 2 năm).",
        logenDoes: "Kiểm tra giấy tờ sở hữu hoặc quyền cho thuê lại hợp pháp.",
      },
      {
        stepNumber: 2,
        title: "Xem nhà & kiểm tra thiết bị, chi phí vận hành",
        youDo: "Kiểm tra điều hòa, nước nóng, phí quản lý, gửi xe, điện nước.",
        logenDoes: "Minh bạch các khoản phí cố định hằng tháng trước khi đặt cọc.",
      },
      {
        stepNumber: 3,
        title: "Ký hợp đồng thuê chi tiết",
        youDo: "Đọc kỹ điều khoản gia hạn, báo trước khi trả nhà và xử lý tiền cọc.",
        logenDoes: "Soạn hợp đồng thuê song ngữ (nếu cần) bảo vệ công bằng hai bên.",
      },
      {
        stepNumber: 4,
        title: "Lập biên bản bàn giao hiện trạng & nội thất",
        youDo: "Chụp ảnh đồng hồ điện nước và tình trạng nội thất ngày nhận nhà.",
        logenDoes: "Lập phụ lục danh mục nội thất ký xác nhận giữa chủ nhà và khách thuê.",
      },
      {
        stepNumber: 5,
        title: "Hỗ trợ đăng ký tạm trú",
        youDo: "Cung cấp CCCD/Hộ chiếu theo quy định cư trú.",
        logenDoes: "Nhắc và hướng dẫn chủ nhà khai báo tạm trú online trên Cổng dịch vụ công.",
      },
    ],
    documents: [
      {
        id: "rt-1",
        name: "CCCD / Hộ chiếu của người thuê",
        note: "Dùng để ghi thông tin hợp đồng và khai báo tạm trú.",
        stepNumbers: [3, 5],
      },
      {
        id: "rt-2",
        name: "Giấy tờ chứng minh quyền sở hữu / cho thuê của chủ nhà",
        note: "Bản sao sổ hồng hoặc hợp đồng thuê gốc cho phép cho thuê lại.",
        stepNumbers: [1, 3],
      },
      {
        id: "rt-3",
        name: "Phụ lục danh mục nội thất & chỉ số điện nước",
        note: "Tránh tranh chấp khấu trừ tiền cọc khi kết thúc hợp đồng.",
        stepNumbers: [4],
      },
    ],
  },
];

/**
 * Formats a concise consultation note summarizing the selected legal scenario,
 * checked documents, and remaining missing items to prefill `LeadForm`.
 */
export function buildLegalConsultationNote(
  scenario: LegalScenario,
  checkedIds: string[],
): string {
  const checkedSet = new Set(checkedIds);
  const checkedDocs = scenario.documents.filter((d) => checkedSet.has(d.id));
  const missingDocs = scenario.documents.filter((d) => !checkedSet.has(d.id));

  const lines = [`Tình huống: ${scenario.label}`];
  if (missingDocs.length === 0) {
    lines.push(
      `Đã chuẩn bị đủ ${scenario.documents.length}/${scenario.documents.length} giấy tờ cơ bản, cần tư vấn bước tiếp theo.`,
    );
    return lines.join("\n");
  }

  if (checkedDocs.length > 0) {
    lines.push(
      `Giấy tờ đã có (${checkedDocs.length}/${scenario.documents.length}): ${checkedDocs
        .map((d) => d.name)
        .join("; ")}.`,
    );
  }
  lines.push(
    `Giấy tờ còn thiếu / cần tư vấn thêm: ${missingDocs
      .map((d) => d.name)
      .join("; ")}.`,
  );
  return lines.join("\n");
}
