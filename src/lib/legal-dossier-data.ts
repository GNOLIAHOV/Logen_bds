export interface LegalStep {
  stepNumber: number;
  title: string;
  youDo: string;
  logenDoes: string;
  youDoPoints: string[];
  logenDoesPoints: string[];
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

export interface LegalServiceGroup {
  id: string;
  title: string;
  leadTopic: string;
  summary: string;
  whenNeeded: string[];
  brandDoes: string[];
  youPrepare: string[];
  youReceive: string;
  image: string;
  insetImage?: string;
}

export interface ConsultationProcessStep {
  stepNumber: number;
  title: string;
  description: string;
}

export const LEGAL_SCENARIOS: LegalScenario[] = [
  {
    id: "buy-titled",
    label: "Mua nhà đất đã có sổ",
    summary:
      "Tài sản đã có Giấy chứng nhận: kiểm sổ, đặt cọc đúng cách, công chứng rồi sang tên.",
    estimatedDuration: "15 đến 25 ngày làm việc (tính cả thời gian đăng bộ)",
    steps: [
      {
        stepNumber: 1,
        title: "Kiểm tra pháp lý & quy hoạch trước khi cọc",
        youDo: "Cung cấp nhu cầu, kiểm tra hiện trạng căn nhà khi đi xem thực tế.",
        logenDoes:
          "Đối chiếu bản chính sổ, kiểm tra thông tin quy hoạch, tình trạng thế chấp hoặc ngăn chặn giao dịch.",
        youDoPoints: [
          "Xin bản chụp sổ và giấy tờ tùy thân của người bán.",
          "Hỏi rõ ai đang ở, tài sản có đang thế chấp hay tranh chấp không.",
        ],
        logenDoesPoints: [
          "Đối chiếu thông tin trên sổ với hiện trạng nhà đất.",
          "Tra cứu quy hoạch, tình trạng thế chấp trong phạm vi tra cứu.",
        ],
      },
      {
        stepNumber: 2,
        title: "Ký hợp đồng đặt cọc minh bạch",
        youDo: "Chuẩn bị CCCD, thống nhất giá, tiến độ thanh toán và ngày công chứng.",
        logenDoes:
          "Soạn điều khoản cọc bảo vệ hai bên, quy định rõ trách nhiệm thuế phí và điều kiện hoàn cọc.",
        youDoPoints: [
          "Chuẩn bị CCCD / Thẻ Căn cước và thống nhất tiến độ thanh toán.",
          "Chốt mốc ngày ký công chứng và người chịu thuế, lệ phí.",
        ],
        logenDoesPoints: [
          "Soạn thảo điều khoản cọc chặt chẽ, bảo vệ quyền lợi hai bên.",
          "Ghi rõ điều kiện hoàn cọc, phạt cọc nếu phát sinh vướng mắc sổ.",
        ],
      },
      {
        stepNumber: 3,
        title: "Công chứng hợp đồng chuyển nhượng",
        youDo: "Có mặt cùng bên bán tại văn phòng công chứng, thanh toán theo thỏa thuận.",
        logenDoes:
          "Đặt lịch công chứng viên, kiểm tra trước dự thảo hợp đồng và giải chấp ngân hàng (nếu có).",
        youDoPoints: [
          "Có mặt đúng giờ cùng bản chính giấy tờ tùy thân và giấy hôn nhân.",
          "Thực hiện thanh toán qua ngân hàng đúng nội dung giao dịch.",
        ],
        logenDoesPoints: [
          "Đặt lịch công chứng viên và gửi trước dự thảo hợp đồng để bạn đọc kỹ.",
          "Hỗ trợ thủ tục xóa đăng ký thế chấp ngân hàng song song (nếu có).",
        ],
      },
      {
        stepNumber: 4,
        title: "Kê khai thuế & lệ phí trước bạ",
        youDo: "Ký tờ khai thuế TNCN và lệ phí trước bạ theo hướng dẫn.",
        logenDoes:
          "Nộp hồ sơ tại chi cục thuế / bộ phận một cửa và nhận thông báo nghĩa vụ tài chính.",
        youDoPoints: [
          "Ký tờ khai thuế thu nhập cá nhân và lệ phí trước bạ.",
          "Nộp tiền vào kho bạc khi có thông báo thuế chính thức.",
        ],
        logenDoesPoints: [
          "Chuẩn bị trọn bộ tờ khai đúng mẫu cơ quan thuế địa phương.",
          "Theo dõi hạn trả thông báo thuế và đối chiếu biên lai hoàn tất.",
        ],
      },
      {
        stepNumber: 5,
        title: "Đăng bộ sang tên & bàn giao sổ mới",
        youDo: "Nhận bàn giao nhà thực tế, biên bản điện nước và bản chính sổ đã sang tên.",
        logenDoes:
          "Theo dõi biên nhận tại Văn phòng đăng ký đất đai đến khi ra trang bổ sung hoặc cấp đổi sổ.",
        youDoPoints: [
          "Kiểm tra hiện trạng bàn giao, chốt chỉ số điện nước và chìa khóa.",
          "Nhận lại bản chính Sổ hồng đã cập nhật tên chủ mới.",
        ],
        logenDoesPoints: [
          "Nộp hồ sơ đăng bộ và theo dõi biên nhận tại Văn phòng đăng ký đất đai.",
          "Kiểm tra thông tin trang bổ sung hoặc cấp đổi phôi sổ mới.",
        ],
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
        youDoPoints: [
          "Xem căn hộ thực tế, đối chiếu mặt bằng và tiêu chuẩn bàn giao.",
          "Hỏi chủ cũ lịch sử đóng tiền theo tiến độ từng đợt.",
        ],
        logenDoesPoints: [
          "Kiểm tra với Chủ đầu tư xem căn hộ đủ điều kiện chuyển nhượng HĐMB chưa.",
          "Xác minh phần tiền còn lại phải nộp khi nhận nhà hoặc ra sổ.",
        ],
      },
      {
        stepNumber: 2,
        title: "Đặt cọc & kiểm tra phụ lục chuyển nhượng",
        youDo: "Thống nhất mức giá chuyển nhượng và phần giữ lại chờ bàn giao/ra sổ.",
        logenDoes:
          "Rà soát các phụ lục HĐMB, hóa đơn VAT các đợt đã đóng của chủ cũ.",
        youDoPoints: [
          "Chốt giá chuyển nhượng, số tiền giữ lại chờ xác nhận của Chủ đầu tư.",
          "Thỏa thuận rõ bên nào thanh toán phí bảo trì hoặc phí quản lý tồn đọng.",
        ],
        logenDoesPoints: [
          "Rà soát toàn bộ phụ lục HĐMB và biên bản bàn giao căn hộ.",
          "Kiểm tra khớp số tiền giữa hóa đơn GTGT từng đợt và phiếu thu.",
        ],
      },
      {
        stepNumber: 3,
        title: "Công chứng Văn bản chuyển nhượng HĐMB",
        youDo: "Ký văn bản chuyển nhượng tại phòng công chứng cùng bên bán.",
        logenDoes:
          "Chuẩn bị bộ HĐMB gốc, biên bản bàn giao và hóa đơn VAT để công chứng viên kiểm tra.",
        youDoPoints: [
          "Có mặt tại phòng công chứng ký Văn bản chuyển nhượng HĐMB.",
          "Thanh toán phần giá trị chuyển nhượng theo tiến độ thỏa thuận.",
        ],
        logenDoesPoints: [
          "Tập hợp đủ HĐMB gốc, các phụ lục và hóa đơn GTGT để công chứng viên duyệt trước.",
          "Chuẩn bị số lượng bản sao y cần thiết cho bước thuế và Chủ đầu tư.",
        ],
      },
      {
        stepNumber: 4,
        title: "Nộp thuế TNCN chuyển nhượng HĐMB",
        youDo: "Đóng thuế đúng hạn theo thông báo của cơ quan thuế.",
        logenDoes:
          "Kê khai hồ sơ thuế và lấy xác nhận hoàn thành nghĩa vụ tài chính.",
        youDoPoints: [
          "Ký bộ tờ khai thuế thu nhập cá nhân từ chuyển nhượng HĐMB.",
          "Giữ biên lai nộp tiền kho bạc nhà nước.",
        ],
        logenDoesPoints: [
          "Nộp bộ văn bản chuyển nhượng công chứng lên cơ quan thuế.",
          "Nhận thông báo thuế và giấy xác nhận hoàn thành nghĩa vụ tài chính.",
        ],
      },
      {
        stepNumber: 5,
        title: "Nộp Chủ đầu tư xác nhận sang tên HĐMB",
        youDo: "Nhận lại Văn bản xác nhận chuyển nhượng có dấu của Chủ đầu tư.",
        logenDoes:
          "Bàn giao đủ bộ hồ sơ cho phòng pháp lý Chủ đầu tư cập nhật chủ sở hữu mới.",
        youDoPoints: [
          "Nhận lại bộ HĐMB gốc kèm Văn bản xác nhận đã sang tên.",
          "Cập nhật thông tin chủ hộ mới với Ban quản lý tòa nhà.",
        ],
        logenDoesPoints: [
          "Nộp hồ sơ hoàn chỉnh cho phòng pháp lý Chủ đầu tư.",
          "Theo dõi lịch phát hành văn bản xác nhận mang tên bạn.",
        ],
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
        youDo: "Chụp ảnh thực tế & gửi bản chụp giấy tờ cho LOGEN.",
        logenDoes:
          "Kiểm tra tính đầy đủ của sổ, tình trạng đồng sở hữu, thế chấp hoặc hoàn công.",
        youDoPoints: [
          "Chụp rõ mặt trong sổ hồng/HĐMB và gửi hình ảnh nhà thực tế.",
          "Thông báo trước nếu nhà đang cho thuê hoặc thế chấp ngân hàng.",
        ],
        logenDoesPoints: [
          "Kiểm tra đủ điều kiện giao dịch, đồng sở hữu hay giấy ủy quyền.",
          "Rà soát hiện trạng xây dựng, hoàn công để tránh vướng khi khách vay ngân hàng.",
        ],
      },
      {
        stepNumber: 2,
        title: "Định giá tham chiếu & kế hoạch chào bán",
        youDo: "Chốt mức giá kỳ vọng và lịch thuận tiện cho khách xem nhà.",
        logenDoes:
          "Cung cấp dữ liệu giao dịch tương đồng trong khu vực và chuẩn hóa tin đăng.",
        youDoPoints: [
          "Chốt mức giá bán mong muốn và khoảng giá có thể thương lượng.",
          "Chọn khung giờ thuận tiện đón khách xem thực tế.",
        ],
        logenDoesPoints: [
          "Đối chiếu mặt bằng giá giao dịch gần nhất cùng phân khúc.",
          "Biên tập tin đăng rõ ràng, minh bạch thông số để tiếp cận đúng khách.",
        ],
      },
      {
        stepNumber: 3,
        title: "Sàng lọc khách & dẫn xem thực tế",
        youDo: "Mở cửa hoặc ủy quyền lịch hẹn theo khung giờ cố định.",
        logenDoes:
          "Sàng lọc nhu cầu thật, bảo mật thông tin liên hệ cá nhân của chủ nhà.",
        youDoPoints: [
          "Phối hợp mở cửa theo lịch hẹn đã xác nhận trước.",
          "Trao đổi trực tiếp về tài sản khi khách có thiện chí mua.",
        ],
        logenDoesPoints: [
          "Lọc trước ngân sách và nhu cầu thật của khách mua trước khi hẹn xem.",
          "Che chắn bảo mật số điện thoại cá nhân và giấy tờ gốc của chủ nhà.",
        ],
      },
      {
        stepNumber: 4,
        title: "Đàm phán đặt cọc & lịch thanh toán",
        youDo: "Chốt giá cuối và thời hạn nhận tiền.",
        logenDoes:
          "Dự thảo hợp đồng cọc chặt chẽ, tính trước phần thuế TNCN 2% và phí công chứng.",
        youDoPoints: [
          "Thống nhất mức cọc, thời gian công chứng và phương thức nhận tiền.",
          "Xem trước dự thảo hợp đồng cọc trước khi đặt bút ký.",
        ],
        logenDoesPoints: [
          "Tính trước chi tiết thuế TNCN 2%, lệ phí và chi phí giải chấp (nếu có).",
          "Soạn điều khoản cọc công bằng, hạn chế rủi ro kéo dài thời gian giao dịch.",
        ],
      },
      {
        stepNumber: 5,
        title: "Công chứng, nhận tiền & bàn giao",
        youDo: "Ký công chứng và nhận thanh toán an toàn qua chuyển khoản ngân hàng.",
        logenDoes:
          "Hỗ trợ thủ tục xóa thế chấp (nếu có), kê khai thuế và bàn giao biên bản.",
        youDoPoints: [
          "Mang đủ giấy tờ gốc đến phòng công chứng và nhận thanh toán qua ngân hàng.",
          "Ký biên bản bàn giao nhà, thẻ từ và khóa sau khi tiền đã vào tài khoản.",
        ],
        logenDoesPoints: [
          "Sắp xếp thủ tục giải chấp tại ngân hàng và đồng hành tại phòng công chứng.",
          "Hỗ trợ kê khai thuế TNCN và chốt biên bản bàn giao giữa hai bên.",
        ],
      },
    ],
    documents: [
      {
        id: "sp-1",
        name: "Giấy chứng nhận (Sổ hồng/Sổ đỏ) hoặc HĐMB",
        note: "Bản chụp rõ trang thông tin tài sản để LOGEN kiểm tra trước.",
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
        youDoPoints: [
          "Xác định ngân sách thuê, thời hạn thuê và số người ở dự kiến.",
          "Đề nghị xem giấy tờ chứng minh quyền cho thuê trước khi cọc.",
        ],
        logenDoesPoints: [
          "Kiểm tra Sổ hồng, HĐMB hoặc hợp đồng thuê gốc cho phép cho thuê lại.",
          "Xác nhận người ký hợp đồng đúng là chủ tài sản hoặc người được ủy quyền.",
        ],
      },
      {
        stepNumber: 2,
        title: "Xem nhà & kiểm tra thiết bị, chi phí vận hành",
        youDo: "Kiểm tra điều hòa, nước nóng, phí quản lý, gửi xe, điện nước.",
        logenDoes: "Minh bạch các khoản phí cố định hằng tháng trước khi đặt cọc.",
        youDoPoints: [
          "Kiểm tra hoạt động máy lạnh, nước nóng, khóa cửa và hệ thống thoát nước.",
          "Hỏi rõ đơn giá điện, nước, internet, gửi xe và phí quản lý hàng tháng.",
        ],
        logenDoesPoints: [
          "Tổng hợp bảng các khoản phí cố định hàng tháng để bạn dự trù chính xác.",
          "Trao đổi trước với chủ nhà về trách nhiệm bảo trì thiết bị lớn.",
        ],
      },
      {
        stepNumber: 3,
        title: "Ký hợp đồng thuê chi tiết",
        youDo: "Đọc kỹ điều khoản gia hạn, báo trước khi trả nhà và xử lý tiền cọc.",
        logenDoes: "Soạn hợp đồng thuê song ngữ (nếu cần) bảo vệ công bằng hai bên.",
        youDoPoints: [
          "Đọc kỹ số ngày báo trước khi trả nhà sớm và điều kiện hoàn trả tiền cọc.",
          "Kiểm tra thông tin tài khoản nhận tiền thuê hàng tháng của chủ nhà.",
        ],
        logenDoesPoints: [
          "Soạn hợp đồng thuê chi tiết (hỗ trợ song ngữ Anh / Việt nếu cần).",
          "Quy định rõ mức phạt chậm thanh toán, điều kiện gia hạn và bảo lưu cọc.",
        ],
      },
      {
        stepNumber: 4,
        title: "Lập biên bản bàn giao hiện trạng & nội thất",
        youDo: "Chụp ảnh đồng hồ điện nước và tình trạng nội thất ngày nhận nhà.",
        logenDoes: "Lập phụ lục danh mục nội thất ký xác nhận giữa chủ nhà và khách thuê.",
        youDoPoints: [
          "Chụp ảnh đồng hồ điện, nước và quay video tình trạng tường, sàn, nội thất.",
          "Kiểm đếm đủ số lượng thẻ thang máy, chìa khóa và remote đi kèm.",
        ],
        logenDoesPoints: [
          "Soạn phụ lục danh mục nội thất kèm hiện trạng cụ thể cho hai bên cùng ký.",
          "Lưu bản đối chiếu giúp tránh tranh chấp khấu trừ cọc khi kết thúc hợp đồng.",
        ],
      },
      {
        stepNumber: 5,
        title: "Hỗ trợ đăng ký tạm trú",
        youDo: "Cung cấp CCCD/Hộ chiếu theo quy định cư trú.",
        logenDoes: "Nhắc và hướng dẫn chủ nhà khai báo tạm trú online trên Cổng dịch vụ công.",
        youDoPoints: [
          "Cung cấp thông tin CCCD hoặc Hộ chiếu/Visa cho chủ nhà đúng thời hạn.",
          "Xác nhận lại thông tin cư trú trên VNeID hoặc giấy xác nhận tạm trú.",
        ],
        logenDoesPoints: [
          "Nhắc chủ nhà khai báo tạm trú kịp thời qua Cổng dịch vụ công.",
          "Hướng dẫn giấy tờ cần thiết nếu khách thuê là người nước ngoài.",
        ],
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

export const LEGAL_SERVICE_GROUPS: LegalServiceGroup[] = [
  {
    id: "nhom-tu-van-phap-ly",
    title: "Tư vấn pháp lý",
    leadTopic: "Tư vấn pháp lý",
    summary:
      "Trao đổi rõ tình trạng pháp lý của tài sản hoặc dự thảo thỏa thuận trước khi bạn đặt cọc hay chuyển tiền.",
    whenNeeded: [
      "Sắp đặt cọc nhưng chưa rõ sổ gốc, quy hoạch hoặc lịch sử thế chấp.",
      "Mua lại căn hộ đang ở giai đoạn hợp đồng mua bán với Chủ đầu tư.",
      "Hợp đồng cọc hoặc mua bán có điều khoản bạn đọc thấy chưa an tâm.",
    ],
    brandDoes: [
      "Đọc toàn bộ giấy tờ hiện có và chỉ ra những điểm cần làm rõ.",
      "Rà soát điều khoản hợp đồng đặt cọc, chuyển nhượng hoặc cho thuê.",
      "Đề xuất phương án chỉnh sửa các điều khoản bất lợi trước khi ký.",
      "Sắp xếp thứ tự việc cần làm để không phát sinh rủi ro về sau.",
    ],
    youPrepare: [
      "Bản chụp sổ hồng/sổ đỏ hoặc hợp đồng mua bán đang có.",
      "Dự thảo thỏa thuận đặt cọc nếu bên bán đã gửi trước.",
      "Mô tả ngắn tình huống thực tế và các câu hỏi bạn đang vướng.",
    ],
    youReceive:
      "Danh sách các điểm cần lưu ý, rủi ro cần tránh và trình tự các bước xử lý rõ ràng trước khi xuống tiền.",
    image: "/images/services/legal-review.webp",
  },
  {
    id: "nhom-cong-chung",
    title: "Hỗ trợ công chứng",
    leadTopic: "Hỗ trợ công chứng",
    summary:
      "Chuẩn bị đầy đủ bộ hồ sơ trước ngày hẹn để buổi ký công chứng diễn ra một lần gọn gàng, không phải quay về bổ sung.",
    whenNeeded: [
      "Ký hợp đồng chuyển nhượng nhà đất, căn hộ đã có sổ hồng.",
      "Ký văn bản chuyển nhượng hợp đồng mua bán căn hộ với Chủ đầu tư.",
      "Lập văn bản ủy quyền giao dịch hoặc xác nhận tài sản riêng khi cần.",
    ],
    brandDoes: [
      "Lập danh sách giấy tờ chính xác theo từng loại giao dịch cụ thể.",
      "Gửi trước dự thảo hợp đồng để bên mua và bên bán đọc kỹ.",
      "Đặt lịch với văn phòng công chứng phù hợp thời gian của hai bên.",
      "Đồng hành rà soát chữ ký, bản chính tại buổi công chứng.",
    ],
    youPrepare: [
      "Bản chính giấy chứng nhận quyền sở hữu hoặc bộ HĐMB gốc.",
      "CCCD / Thẻ Căn cước và giấy tờ tình trạng hôn nhân của các bên.",
      "Thông tin người đồng sở hữu hoặc hợp đồng ủy quyền (nếu có).",
    ],
    youReceive:
      "Bộ hợp đồng đã công chứng hợp lệ kèm danh sách đầu việc thuế và đăng bộ cần thực hiện ngay sau buổi ký.",
    image: "/images/services/notary-desk.webp",
    insetImage: "/images/services/hero-signing.webp",
  },
  {
    id: "nhom-thu-tuc-giay-to",
    title: "Hỗ trợ thủ tục giấy tờ bất động sản",
    leadTopic: "Thủ tục giấy tờ bất động sản",
    summary:
      "Thay bạn theo sát các bước kê khai thuế, nộp hồ sơ một cửa và nhận sổ mới mà không mất thời gian tự dò từng quầy.",
    whenNeeded: [
      "Vừa ký công chứng chuyển nhượng xong và cần kê khai thuế, sang tên.",
      "Cần làm thủ tục xóa đăng ký thế chấp ngân hàng song song khi giao dịch.",
      "Cần nộp Chủ đầu tư xác nhận sang tên HĐMB hoặc xin cập nhật sổ mới.",
    ],
    brandDoes: [
      "Chuẩn bị trọn bộ tờ khai thuế thu nhập cá nhân và lệ phí trước bạ.",
      "Đại diện nộp hồ sơ tại bộ phận một cửa, chi cục thuế theo ủy quyền.",
      "Theo dõi từng mốc biên nhận tại Văn phòng đăng ký đất đai.",
      "Nhắc lịch bổ sung giấy tờ kịp thời nếu cơ quan chức năng yêu cầu.",
    ],
    youPrepare: [
      "Bộ hợp đồng chuyển nhượng hoặc văn bản chuyển nhượng đã công chứng.",
      "Giấy tờ tùy thân, tờ khai đã ký và chứng từ nghĩa vụ tài chính.",
      "Văn bản giải chấp ngân hàng (trường hợp tài sản từng thế chấp).",
    ],
    youReceive:
      "Biên lai thuế hoàn chỉnh cùng bản chính Sổ hồng đã đăng bộ sang tên hoặc văn bản xác nhận của Chủ đầu tư.",
    image: "/images/services/keys-banner.webp",
  },
];

export const CONSULTATION_PROCESS_STEPS: ConsultationProcessStep[] = [
  {
    stepNumber: 1,
    title: "{brandName} gọi lại",
    description:
      "Trao đổi ngắn để nắm rõ giao dịch bạn đang chuẩn bị, đang ở bước nào và vướng ở điểm nào.",
  },
  {
    stepNumber: 2,
    title: "Hẹn xem giấy tờ",
    description:
      "Đối chiếu bản chụp hoặc bản chính bạn đang giữ, ghi nhận rõ giấy tờ nào đã đủ và phần nào cần làm rõ thêm.",
  },
  {
    stepNumber: 3,
    title: "Báo phần việc và chi phí",
    description:
      "Bạn nắm rõ phần việc {brandName} hỗ trợ, thời gian dự kiến và chi phí minh bạch trước khi quyết định thực hiện.",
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
