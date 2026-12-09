import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

function daysAgo(base: Date, days: number): Date {
  return new Date(base.getTime() - days * 24 * 60 * 60 * 1000);
}

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@logen.vn";
  const adminPassword = process.env.ADMIN_PASSWORD || "LogenAdmin@2026";
  const now = new Date();

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash: hashPassword(adminPassword),
      name: "Quản trị viên",
      sessionVersion: 1,
    },
  });

  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      brandName: "LOGEN",
      tagline: "Nền tảng dự án, mua bán & pháp lý bất động sản minh bạch",
      hotline: "0901 234 567",
      zaloPhone: "0901234567",
      zaloUrl: "https://zalo.me/0901234567",
      contactEmail: "lienhe@logen.vn",
      officeAddress: "240 Nguyễn Văn Hưởng, Thảo Điền, TP. Thủ Đức, TP.HCM",
      workingHours: "Thứ 2 đến Chủ nhật: 08:30 - 19:00",
      regionsJson: JSON.stringify(["TP.HCM", "Đồng Nai"]),
      heroHeadline: "Danh mục dự án & tài sản minh bạch pháp lý",
      heroSubtitle:
        "Lựa chọn các dự án, căn hộ và nhà phố đã được rà soát hồ sơ rõ ràng tại TP.HCM và Đồng Nai.",
    },
  });

  const projectsSeed = [
    {
      slug: "logen-river-city",
      code: "LG-DA-001",
      name: "River City An Phú",
      status: "OPENING",
      region: "TP.HCM",
      district: "TP. Thủ Đức",
      address: "Mặt tiền Mai Chí Thọ, An Phú, TP. Thủ Đức, TP.HCM",
      propertyType: "Căn hộ cao tầng",
      priceFromMillion: 5600,
      priceLabel: "Từ 5,6 tỷ",
      areaScale: "4 tòa tháp, 1.280 căn hộ trên quỹ đất 5,2 ha",
      legalStatus: "Giấy phép xây dựng & Hợp đồng mua bán",
      handoverTime: "Quý 4/2027",
      summary:
        "Tổ hợp căn hộ ven sông Giồng Ông Tố với công viên nội khu 1,8 ha và kết nối nhanh tuyến Metro số 1.",
      description:
        "River City An Phú được quy hoạch theo mật độ xây dựng chỉ 28%, ưu tiên mảng xanh ven sông và ánh sáng tự nhiên cho 100% căn hộ. Toàn bộ hồ sơ quy hoạch 1/500 và giấy phép xây dựng đã hoàn thiện trước khi mở bán.",
      highlightsJson: JSON.stringify([
        "Pháp lý rõ ràng: đã có chấp thuận chủ trương đầu tư, 1/500 và GPXD.",
        "Hơn 70% diện tích dành cho công viên ven sông, đường dạo bộ và tiện ích nước.",
        "Bàn giao hoàn thiện cơ bản với kính Low-E cách nhiệt hai lớp.",
      ]),
      amenitiesJson: JSON.stringify([
        "Hồ bơi tràn bờ 50m chuẩn Olympic",
        "Công viên ven sông dài 450m",
        "Phòng gym & yoga nhìn ra mảng xanh",
        "Trường mầm non song ngữ nội khu",
        "Sảnh đón chuẩn khách sạn có lễ tân 24/7",
        "Hầm đậu xe thông minh 2 tầng",
      ]),
      commuteTimesJson: JSON.stringify([
        { destination: "Trung tâm Quận 1 (Hầm Thủ Thiêm)", duration: "12 phút" },
        { destination: "Ga Metro An Phú (Tuyến số 1)", duration: "5 phút" },
        { destination: "Khu đô thị Thủ Thiêm", duration: "7 phút" },
        { destination: "Sân bay Tân Sơn Nhất", duration: "28 phút" },
      ]),
      mapQuery: "Mai Chi Tho An Phu Thu Duc Ho Chi Minh",
      latitude: 10.7893,
      longitude: 106.7462,
      floorplansJson: JSON.stringify([
        {
          id: "rc-1pn",
          label: "Căn 1 phòng ngủ+",
          bedrooms: 1,
          areaSqm: 58,
          priceHint: "Từ 5,6 tỷ",
          image: "/images/seed/floorplan-1pn.svg",
          notes: "Logia thoáng nhìn nội khu, bếp mở kết nối phòng khách, phù hợp người độc thân hoặc gia đình trẻ.",
        },
        {
          id: "rc-2pn",
          label: "Căn 2 phòng ngủ",
          bedrooms: 2,
          areaSqm: 78,
          priceHint: "Từ 6,8 tỷ",
          image: "/images/seed/floorplan-2pn.svg",
          notes: "Hai phòng ngủ tách biệt đảm bảo riêng tư, ban công hướng sông Giồng Ông Tố.",
        },
        {
          id: "rc-3pn",
          label: "Căn góc 3 phòng ngủ",
          bedrooms: 3,
          areaSqm: 112,
          priceHint: "Từ 8,2 tỷ",
          image: "/images/seed/floorplan-3pn.svg",
          notes: "Hai mặt thoáng góc nhìn sông và công viên trung tâm, sảnh đón riêng, phù hợp gia đình nhiều thế hệ.",
        },
      ]),
      timelineJson: JSON.stringify([
        { phase: "Quý 1/2026", title: "Hoàn thành phần móng & hầm", status: "DONE", detail: "Đã nghiệm thu móng cọc và đóng nắp hầm B2." },
        { phase: "Quý 4/2026", title: "Thi công phần thân đến tầng 18", status: "IN_PROGRESS", detail: "Đang đổ sàn tầng 18 tháp A và B đúng tiến độ." },
        { phase: "Quý 2/2027", title: "Cất nóc & hoàn thiện mặt ngoài", status: "UPCOMING", detail: "Dự kiến lắp kính mặt dựng và hệ thống cơ điện." },
        { phase: "Quý 4/2027", title: "Bàn giao căn hộ & làm sổ hồng", status: "UPCOMING", detail: "Nghiệm thu PCCC và bàn giao theo lộ trình." },
      ]),
      imagesJson: JSON.stringify([
        "/images/seed/project-river-city.webp",
        "/images/seed/listing-apt-living.webp",
        "/images/seed/hero-tower.webp",
      ]),
      featured: true,
      sortOrder: 1,
    },
    {
      slug: "logen-garden-villas",
      code: "LG-DA-002",
      name: "Garden Villas Long Hưng",
      status: "OPENING",
      region: "Đồng Nai",
      district: "TP. Biên Hòa",
      address: "Trục đường Hương Lộ 2, Long Hưng, TP. Biên Hòa, Đồng Nai",
      propertyType: "Biệt thự & Nhà phố",
      priceFromMillion: 8900,
      priceLabel: "Từ 8,9 tỷ",
      areaScale: "168 căn biệt thự vườn & nhà phố trên 12,4 ha",
      legalStatus: "Sổ hồng riêng từng căn",
      handoverTime: "Bàn giao ngay",
      summary:
        "Khu biệt thự compound khép kín ven sông Đồng Nai, đã có sổ hồng riêng từng căn và hạ tầng hoàn chỉnh.",
      description:
        "Garden Villas Long Hưng dành cho các gia đình tìm kiếm không gian sống yên tĩnh nhiều cây xanh nhưng vẫn kết nối nhanh về TP. Thủ Đức qua cầu Đồng Nai và cao tốc Long Thành.",
      highlightsJson: JSON.stringify([
        "Đã hoàn thiện 100% hạ tầng và có sổ hồng riêng từng căn.",
        "An ninh compound 3 lớp, mật độ cây xanh đạt 14 m²/người.",
        "Hỗ trợ công chứng sang tên ngay trong tuần.",
      ]),
      amenitiesJson: JSON.stringify([
        "Clubhouse riêng cho cư dân",
        "Bến du thuyền ven sông",
        "Sân tennis & đường chạy bộ ven kênh",
        "Khu BBQ gia đình cuối tuần",
      ]),
      commuteTimesJson: JSON.stringify([
        { destination: "Trung tâm TP. Biên Hòa", duration: "15 phút" },
        { destination: "Khu công nghệ cao TP. Thủ Đức", duration: "20 phút" },
        { destination: "Sân bay Quốc tế Long Thành", duration: "25 phút" },
      ]),
      mapQuery: "Huong Lo 2 Long Hung Bien Hoa Dong Nai",
      latitude: 10.8926,
      longitude: 106.8669,
      floorplansJson: JSON.stringify([
        {
          id: "gv-townhouse",
          label: "Nhà phố vườn 1 trệt 2 lầu",
          bedrooms: 4,
          areaSqm: 140,
          priceHint: "Từ 8,9 tỷ",
          image: "/images/seed/floorplan-townhouse.svg",
          notes: "Diện tích đất 7x20m, chừa sân trước đậu ô tô 4m và sân sau thoáng 2m.",
        },
        {
          id: "gv-villa",
          label: "Biệt thự song lập",
          bedrooms: 4,
          areaSqm: 220,
          priceHint: "Từ 14,5 tỷ",
          image: "/images/seed/floorplan-villa.svg",
          notes: "Ba mặt thoáng sân vườn bao quanh, có gara ô tô riêng.",
        },
      ]),
      timelineJson: JSON.stringify([
        { phase: "2024", title: "Hoàn thiện hạ tầng & cảnh quan", status: "DONE", detail: "Đường nhựa nội khu, điện âm và công viên hoàn chỉnh." },
        { phase: "2025", title: "Cấp sổ hồng riêng từng căn", status: "DONE", detail: "Hoàn tất nghiệm thu hoàn công toàn phân khu 1." },
        { phase: "2026", title: "Bàn giao & cư dân về ở", status: "IN_PROGRESS", detail: "Hơn 65% căn đã bàn giao và sinh hoạt ổn định." },
      ]),
      imagesJson: JSON.stringify([
        "/images/seed/project-garden-villas.webp",
        "/images/seed/listing-townhouse.webp",
      ]),
      featured: true,
      sortOrder: 2,
    },
    {
      slug: "logen-residence-thao-dien",
      code: "LG-DA-003",
      name: "Thảo Điền Residence",
      status: "HANDED_OVER",
      region: "TP.HCM",
      district: "TP. Thủ Đức",
      address: "18 Xuân Thủy, Thảo Điền, TP. Thủ Đức, TP.HCM",
      propertyType: "Căn hộ cao tầng",
      priceFromMillion: 3600,
      priceLabel: "Từ 3,6 tỷ",
      areaScale: "2 tòa tháp, 540 căn hộ đã vận hành ổn định",
      legalStatus: "Sổ hồng riêng từng căn",
      handoverTime: "Đã bàn giao (2023)",
      summary:
        "Khu căn hộ trung tâm Thảo Điền với cộng đồng cư dân văn minh, tỷ suất cho thuê ổn định 5 đến 6%/năm.",
      description:
        "Tọa lạc ngay trục Xuân Thủy sầm uất gần ga Metro Thảo Điền và hệ thống trường quốc tế. Các căn chuyển nhượng tại đây đều đã có sổ hồng, dễ dàng vay ngân hàng và công chứng nhanh.",
      highlightsJson: JSON.stringify([
        "Sổ hồng sẵn sàng giao dịch, hỗ trợ vay tối đa 70% giá trị.",
        "Đi bộ 4 phút tới ga Metro Thảo Điền và trung tâm thương mại.",
      ]),
      amenitiesJson: JSON.stringify([
        "Hồ bơi nước mặn tầng 4",
        "Phòng sinh hoạt cộng đồng & khu làm việc chung",
        "Siêu thị tiện lợi ngay khối đế",
      ]),
      commuteTimesJson: JSON.stringify([
        { destination: "Ga Metro Thảo Điền", duration: "4 phút đi bộ" },
        { destination: "Quận 1 (Cầu Sài Gòn)", duration: "10 phút" },
      ]),
      mapQuery: "Xuan Thuy Thao Dien Thu Duc Ho Chi Minh",
      latitude: 10.8035,
      longitude: 106.7335,
      floorplansJson: JSON.stringify([
        {
          id: "td-studio",
          label: "Căn Studio & 1PN",
          bedrooms: 1,
          areaSqm: 42,
          priceHint: "Từ 3,6 tỷ",
          image: "/images/seed/floorplan-1pn.svg",
          notes: "Thiết kế tối ưu công năng, dễ khai thác cho chuyên gia nước ngoài thuê lâu dài.",
        },
        {
          id: "td-2pn",
          label: "Căn 2 phòng ngủ",
          bedrooms: 2,
          areaSqm: 82,
          priceHint: "Từ 7,4 tỷ",
          image: "/images/seed/floorplan-2pn.svg",
          notes: "Ban công hướng trục Xuân Thủy thoáng mát, bếp tách mùi gọn gàng.",
        },
        {
          id: "td-3pn",
          label: "Căn góc 3 phòng ngủ",
          bedrooms: 3,
          areaSqm: 112,
          priceHint: "Từ 10,8 tỷ",
          image: "/images/seed/floorplan-3pn.svg",
          notes: "Hai mặt thoáng nhìn toàn cảnh khu Thảo Điền, phòng khách rộng rãi.",
        },
      ]),
      timelineJson: JSON.stringify([
        { phase: "2023", title: "Bàn giao căn hộ", status: "DONE", detail: "Vận hành bởi đơn vị quản lý chuyên nghiệp." },
        { phase: "2024", title: "Cấp sổ hồng toàn dự án", status: "DONE", detail: "100% căn hộ đã bàn giao giấy chứng nhận." },
      ]),
      imagesJson: JSON.stringify([
        "/images/seed/hero-tower.webp",
        "/images/seed/listing-apt-living.webp",
      ]),
      featured: true,
      sortOrder: 3,
    },
    {
      slug: "logen-central-park",
      code: "LG-DA-004",
      name: "Central Park Phú Mỹ",
      status: "UPCOMING",
      region: "TP.HCM",
      district: "Quận 7",
      address: "Nguyễn Lương Bằng, Phú Mỹ, Quận 7, TP.HCM",
      propertyType: "Căn hộ cao tầng",
      priceFromMillion: 4900,
      priceLabel: "Dự kiến từ 4,9 tỷ",
      areaScale: "3 tòa tháp, 820 căn hộ trên 2,9 ha",
      legalStatus: "Đã có quy hoạch 1/500",
      handoverTime: "Quý 2/2028",
      summary:
        "Dự án căn hộ liền kề Phú Mỹ Hưng, thiết kế tối ưu thông gió tự nhiên và không gian làm việc tại nhà.",
      description:
        "Central Park Phú Mỹ chuẩn bị ra mắt giai đoạn đầu với mức giá ưu tiên khách đăng ký tìm hiểu sớm. Hiện dự án đang hoàn thiện hạ tầng kỹ thuật và nhà mẫu.",
      highlightsJson: JSON.stringify([
        "Liền kề hệ thống trường học, bệnh viện quốc tế Quận 7.",
        "Chính sách thanh toán giãn tiến độ chỉ 1%/tháng.",
      ]),
      amenitiesJson: JSON.stringify([
        "Công viên trung tâm 6.000 m²",
        "Khu vui chơi trẻ em ngoài trời",
        "Không gian làm việc chung cho cư dân",
      ]),
      commuteTimesJson: JSON.stringify([
        { destination: "Trung tâm Phú Mỹ Hưng", duration: "5 phút" },
        { destination: "Quận 1 (Cầu Kênh Tẻ)", duration: "15 phút" },
      ]),
      mapQuery: "Nguyen Luong Bang Quan 7 Ho Chi Minh",
      latitude: 10.7204,
      longitude: 106.7302,
      floorplansJson: JSON.stringify([
        {
          id: "cp-1pn",
          label: "Căn 1 phòng ngủ",
          bedrooms: 1,
          areaSqm: 54,
          priceHint: "Dự kiến từ 4,9 tỷ",
          image: "/images/seed/floorplan-1pn.svg",
          notes: "Bố trí góc làm việc tách nhẹ gần logia đón sáng.",
        },
        {
          id: "cp-2pn",
          label: "Căn 2 phòng ngủ",
          bedrooms: 2,
          areaSqm: 76,
          priceHint: "Dự kiến từ 6,4 tỷ",
          image: "/images/seed/floorplan-2pn.svg",
          notes: "Ban công hướng công viên nội khu Phú Mỹ, đối lưu gió tự nhiên.",
        },
        {
          id: "cp-3pn",
          label: "Căn góc 3 phòng ngủ",
          bedrooms: 3,
          areaSqm: 108,
          priceHint: "Dự kiến từ 9,2 tỷ",
          image: "/images/seed/floorplan-3pn.svg",
          notes: "Phòng khách góc rộng, phù hợp gia đình có trẻ em học gần khu Nam.",
        },
      ]),
      timelineJson: JSON.stringify([
        { phase: "Quý 4/2026", title: "Hoàn thiện hồ sơ GPXD & nhà mẫu", status: "IN_PROGRESS", detail: "Dự kiến khai trương nhà mẫu đón khách tham quan." },
        { phase: "Quý 2/2028", title: "Bàn giao dự kiến", status: "UPCOMING", detail: "Hoàn thiện nội thất cơ bản." },
      ]),
      imagesJson: JSON.stringify([
        "/images/seed/hero-tower.webp",
        "/images/seed/project-river-city.webp",
      ]),
      featured: false,
      sortOrder: 4,
    },
    {
      slug: "logen-riverside-bien-hoa",
      code: "LG-DA-005",
      name: "Riverside Hiệp Hòa",
      status: "OPENING",
      region: "Đồng Nai",
      district: "TP. Biên Hòa",
      address: "Đặng Văn Trơn, Hiệp Hòa, TP. Biên Hòa, Đồng Nai",
      propertyType: "Nhà phố thương mại",
      priceFromMillion: 6200,
      priceLabel: "Từ 6,2 tỷ",
      areaScale: "96 căn shophouse & nhà phố trên 4,1 ha",
      legalStatus: "Sổ hồng riêng từng căn",
      handoverTime: "Quý 3/2027",
      summary:
        "Dãy nhà phố thương mại hai mặt tiền tại cù lao Hiệp Hòa, đón đầu trục kết nối trung tâm hành chính mới Biên Hòa.",
      description:
        "Thiết kế 1 trệt 2 lầu và sân thượng, tầng trệt thông suốt phù hợp vừa ở vừa mở văn phòng, cửa hàng hoặc cho thuê mặt bằng ổn định.",
      highlightsJson: JSON.stringify([
        "Pháp lý sở hữu lâu dài, sổ riêng từng căn.",
        "Vỉa hè rộng 6m thuận tiện đỗ xe kinh doanh.",
      ]),
      amenitiesJson: JSON.stringify([
        "Phố đi bộ thương mại nội khu",
        "Quảng trường ven sông Cái",
      ]),
      commuteTimesJson: JSON.stringify([
        { destination: "Cầu An Hảo / QL1A", duration: "6 phút" },
        { destination: "Bến xe Miền Đông mới", duration: "18 phút" },
      ]),
      mapQuery: "Hiep Hoa Bien Hoa Dong Nai",
      latitude: 10.9355,
      longitude: 106.8342,
      floorplansJson: JSON.stringify([
        {
          id: "rs-shophouse",
          label: "Nhà phố thương mại 2 mặt tiền",
          bedrooms: 3,
          areaSqm: 115,
          priceHint: "Từ 6,2 tỷ",
          image: "/images/seed/floorplan-shophouse.svg",
          notes: "Tầng trệt cao 4,2m thông suốt phục vụ kinh doanh; lầu 1 và lầu 2 tách riêng cho không gian sinh hoạt.",
        },
      ]),
      timelineJson: JSON.stringify([
        { phase: "Quý 3/2026", title: "Hoàn thiện phần thô dãy A", status: "DONE", detail: "Đã cất nóc 48 căn đầu tiên." },
        { phase: "Quý 3/2027", title: "Bàn giao toàn khu", status: "UPCOMING", detail: "Hoàn thiện mặt ngoài đồng bộ." },
      ]),
      imagesJson: JSON.stringify([
        "/images/seed/listing-townhouse.webp",
        "/images/seed/project-garden-villas.webp",
      ]),
      featured: false,
      sortOrder: 5,
    },
    {
      slug: "logen-aqua-bay",
      code: "LG-DA-006",
      name: "Aqua Bay Long Thành",
      status: "HANDED_OVER",
      region: "Đồng Nai",
      district: "Long Thành",
      address: "Tỉnh lộ 769, Bình Sơn, Long Thành, Đồng Nai",
      propertyType: "Đất nền & Nhà phố",
      priceFromMillion: 2650,
      priceLabel: "Từ 2,65 tỷ",
      areaScale: "320 sản phẩm trên 15 ha",
      legalStatus: "Sổ hồng riêng từng nền",
      handoverTime: "Đã bàn giao hạ tầng",
      summary:
        "Khu dân cư quy hoạch bài bản cách sân bay Long Thành 12 phút di chuyển, điện âm nước máy và sổ hồng riêng từng nền.",
      description:
        "Đón đầu nhu cầu an cư của đội ngũ kỹ sư, chuyên gia hàng không và logistics khu vực Long Thành với hạ tầng hoàn thiện sẵn sàng xây dựng.",
      highlightsJson: JSON.stringify([
        "Sổ hồng riêng từng nền, xây dựng tự do theo quy chuẩn.",
        "Hạ tầng hoàn chỉnh 100%, đã có dân cư xây nhà.",
      ]),
      amenitiesJson: JSON.stringify(["Công viên trung tâm", "Trường tiểu học quy hoạch nội khu"]),
      commuteTimesJson: JSON.stringify([
        { destination: "Sân bay Quốc tế Long Thành", duration: "12 phút" },
        { destination: "Cao tốc TP.HCM và Long Thành", duration: "8 phút" },
      ]),
      mapQuery: "Binh Son Long Thanh Dong Nai",
      latitude: 10.7852,
      longitude: 107.0185,
      floorplansJson: JSON.stringify([]),
      timelineJson: JSON.stringify([
        { phase: "2024", title: "Ra sổ từng nền", status: "DONE", detail: "Sẵn sàng công chứng sang tên ngay." },
      ]),
      imagesJson: JSON.stringify(["/images/seed/listing-land-plot.webp"]),
      featured: false,
      sortOrder: 6,
    },
  ];

  const createdProjects: Record<string, string> = {};
  for (const proj of projectsSeed) {
    const row = await prisma.project.upsert({
      where: { slug: proj.slug },
      update: {},
      create: proj,
    });
    createdProjects[proj.slug] = row.id;
  }

  const listingsSeed = [
    {
      slug: "ban-can-ho-2pn-view-song-logen-river-city",
      code: "LG-MB-1001",
      title: "Căn hộ 2PN tầng trung hướng Đông Nam tại River City An Phú",
      transactionType: "BUY",
      propertyType: "Căn hộ",
      region: "TP.HCM",
      district: "TP. Thủ Đức",
      address: "Tháp B, River City, Mai Chí Thọ, An Phú",
      priceMillion: 5850,
      areaSqm: 78,
      bedrooms: 2,
      bathrooms: 2,
      orientation: "Đông Nam",
      legalStatus: "Hợp đồng mua bán",
      description:
        "Căn hộ 2 phòng ngủ thoáng mát đón nắng sáng, ban công hướng sông Giồng Ông Tố không bị chắn tầm nhìn. Chủ nhà thanh toán theo tiến độ 50%, hỗ trợ chuyển nhượng HĐMB nhanh gọn.",
      imagesJson: JSON.stringify([
        "/images/seed/listing-apt-living.webp",
        "/images/seed/project-river-city.webp",
      ]),
      privateDocImagesJson: JSON.stringify([]),
      status: "PUBLISHED",
      source: "ADMIN",
      featured: true,
      projectId: createdProjects["logen-river-city"],
      publishedAt: daysAgo(now, 1),
    },
    {
      slug: "cho-thue-can-ho-hai-phong-ngu-logen-residence",
      code: "LG-CT-1019",
      title: "Cho thuê căn hộ 2 phòng ngủ đầy đủ nội thất tại Thảo Điền",
      transactionType: "RENT",
      propertyType: "Căn hộ",
      region: "TP.HCM",
      district: "TP. Thủ Đức",
      address: "18 Xuân Thủy, Thảo Điền, TP. Thủ Đức",
      priceMillion: 24,
      areaSqm: 82,
      bedrooms: 2,
      bathrooms: 2,
      orientation: "Nam",
      legalStatus: "Sổ hồng riêng",
      description:
        "Nội thất gỗ sồi tông ấm đồng bộ, máy giặt sấy riêng, bếp từ và hệ tủ âm tường đầy đủ. Giá thuê chưa gồm phí quản lý, ưu tiên hợp đồng 1 năm trở lên.",
      imagesJson: JSON.stringify([
        "/images/seed/listing-apt-living.webp",
        "/images/seed/hero-tower.webp",
      ]),
      privateDocImagesJson: JSON.stringify([]),
      status: "PUBLISHED",
      source: "ADMIN",
      featured: true,
      projectId: createdProjects["logen-residence-thao-dien"],
      publishedAt: daysAgo(now, 2),
    },
    {
      slug: "ban-biet-thu-vuon-song-lap-logen-garden-villas",
      code: "LG-MB-1003",
      title: "Biệt thự song lập sân vườn 220m² đã có sổ hồng ở Biên Hòa",
      transactionType: "BUY",
      propertyType: "Biệt thự",
      region: "Đồng Nai",
      district: "TP. Biên Hòa",
      address: "Phân khu Ven Sông, Garden Villas, Long Hưng",
      priceMillion: 14500,
      areaSqm: 220,
      bedrooms: 4,
      bathrooms: 4,
      orientation: "Đông Bắc",
      legalStatus: "Sổ hồng riêng",
      description:
        "Biệt thự 1 trệt 2 lầu hoàn thiện mặt ngoài, bên trong bàn giao thô dễ bố trí theo gu gia chủ. Sân vườn rộng ba mặt, đường trước nhà 14m.",
      imagesJson: JSON.stringify([
        "/images/seed/project-garden-villas.webp",
        "/images/seed/listing-townhouse.webp",
      ]),
      privateDocImagesJson: JSON.stringify([]),
      status: "PUBLISHED",
      source: "ADMIN",
      featured: true,
      projectId: createdProjects["logen-garden-villas"],
      publishedAt: daysAgo(now, 3),
    },
    {
      slug: "ban-nha-pho-thuong-mai-mat-tien-xuan-thuy-thao-dien",
      code: "LG-MB-1004",
      title: "Nhà phố 3 tầng hiện đại hẻm xe hơi tránh nhau ở Thảo Điền",
      transactionType: "BUY",
      propertyType: "Nhà phố",
      region: "TP.HCM",
      district: "TP. Thủ Đức",
      address: "Đường số 44, Thảo Điền, TP. Thủ Đức",
      priceMillion: 18900,
      areaSqm: 120,
      bedrooms: 4,
      bathrooms: 4,
      orientation: "Đông",
      legalStatus: "Sổ hồng riêng",
      description:
        "Nhà xây mới 1 trệt 2 lầu sân thượng có thang máy gia đình. Sổ hồng hoàn công chuẩn chỉnh, không lộ giới.",
      imagesJson: JSON.stringify([
        "/images/seed/listing-townhouse.webp",
        "/images/seed/listing-apt-living.webp",
      ]),
      privateDocImagesJson: JSON.stringify([]),
      status: "PUBLISHED",
      source: "ADMIN",
      featured: true,
      projectId: null,
      publishedAt: daysAgo(now, 4),
    },
    {
      slug: "cho-thue-can-ho-1pn-noi-that-co-ban-quan-2",
      code: "LG-CT-1022",
      title: "Cho thuê căn hộ 1PN+ ban công thoáng gần Metro An Phú",
      transactionType: "RENT",
      propertyType: "Căn hộ",
      region: "TP.HCM",
      district: "TP. Thủ Đức",
      address: "Mai Chí Thọ, An Phú, TP. Thủ Đức",
      priceMillion: 14.5,
      areaSqm: 56,
      bedrooms: 1,
      bathrooms: 1,
      orientation: "Bắc",
      legalStatus: "Sổ hồng riêng",
      description:
        "Căn hộ sạch sẽ, sẵn máy lạnh, rèm cửa và tủ bếp trên dưới. Đi bộ 5 phút ra ga Metro An Phú tuyến số 1.",
      imagesJson: JSON.stringify(["/images/seed/listing-apt-living.webp"]),
      privateDocImagesJson: JSON.stringify([]),
      status: "PUBLISHED",
      source: "ADMIN",
      featured: false,
      projectId: createdProjects["logen-river-city"],
      publishedAt: daysAgo(now, 5),
    },
    {
      slug: "ban-can-goc-3pn-logen-river-city-gia-tot",
      code: "LG-MB-1005",
      title: "Căn góc 3PN 112m² hai mặt thoáng tại River City An Phú",
      transactionType: "BUY",
      propertyType: "Căn hộ",
      region: "TP.HCM",
      district: "TP. Thủ Đức",
      address: "Tháp A, River City, Mai Chí Thọ, An Phú",
      priceMillion: 8200,
      areaSqm: 112,
      bedrooms: 3,
      bathrooms: 2,
      orientation: "Đông Nam",
      legalStatus: "Hợp đồng mua bán",
      description:
        "Căn góc đẹp nhất tầng 16 tháp A, hai mặt thoáng view sông và công viên trung tâm.",
      imagesJson: JSON.stringify([
        "/images/seed/project-river-city.webp",
        "/images/seed/listing-apt-living.webp",
      ]),
      privateDocImagesJson: JSON.stringify([]),
      status: "PUBLISHED",
      source: "ADMIN",
      featured: true,
      projectId: createdProjects["logen-river-city"],
      publishedAt: daysAgo(now, 6),
    },
    {
      slug: "ban-dat-nen-tho-cu-long-thanh-gan-san-bay",
      code: "LG-MB-1006",
      title: "Đất nền thổ cư 100% đường 12m tại Aqua Bay Long Thành",
      transactionType: "BUY",
      propertyType: "Đất nền",
      region: "Đồng Nai",
      district: "Long Thành",
      address: "Bình Sơn, Long Thành, Đồng Nai",
      priceMillion: 2750,
      areaSqm: 110,
      bedrooms: null,
      bathrooms: null,
      orientation: "Tây Nam",
      legalStatus: "Sổ hồng riêng",
      description:
        "Nền đất vuông vức 5x22m, thổ cư 100%, hạ tầng điện âm nước máy hoàn chỉnh, công chứng sang tên ngay.",
      imagesJson: JSON.stringify(["/images/seed/listing-land-plot.webp"]),
      privateDocImagesJson: JSON.stringify([]),
      status: "PUBLISHED",
      source: "ADMIN",
      featured: false,
      projectId: createdProjects["logen-aqua-bay"],
      publishedAt: daysAgo(now, 7),
    },
    {
      slug: "cho-thue-nha-pho-nguyen-can-hiep-hoa-bien-hoa",
      code: "LG-CT-1025",
      title: "Cho thuê nhà phố 3 tầng phù hợp làm văn phòng ở Biên Hòa",
      transactionType: "RENT",
      propertyType: "Nhà phố",
      region: "Đồng Nai",
      district: "TP. Biên Hòa",
      address: "Đặng Văn Trơn, Hiệp Hòa, Biên Hòa",
      priceMillion: 22,
      areaSqm: 115,
      bedrooms: 3,
      bathrooms: 3,
      orientation: "Đông Nam",
      legalStatus: "Sổ hồng riêng",
      description:
        "Mặt tiền đường rộng thuận tiện đậu xe hơi, tầng trệt thông suốt làm văn phòng hoặc showroom.",
      imagesJson: JSON.stringify(["/images/seed/listing-townhouse.webp"]),
      privateDocImagesJson: JSON.stringify([]),
      status: "PUBLISHED",
      source: "ADMIN",
      featured: false,
      projectId: createdProjects["logen-riverside-bien-hoa"],
      publishedAt: daysAgo(now, 8),
    },
    {
      slug: "ban-can-ho-2pn-phu-my-hung-quan-7-so-hong",
      code: "LG-MB-1008",
      title: "Căn hộ 2PN cạnh công viên Nam Viên, Quận 7",
      transactionType: "BUY",
      propertyType: "Căn hộ",
      region: "TP.HCM",
      district: "Quận 7",
      address: "Nguyễn Lương Bằng, Tân Phú, Quận 7",
      priceMillion: 6150,
      areaSqm: 84,
      bedrooms: 2,
      bathrooms: 2,
      orientation: "Nam",
      legalStatus: "Sổ hồng riêng",
      description:
        "Khu dân cư yên tĩnh nhiều cây xanh, bảo vệ 24/7, đã có sổ hồng sẵn sàng giao dịch.",
      imagesJson: JSON.stringify(["/images/seed/listing-apt-living.webp"]),
      privateDocImagesJson: JSON.stringify([]),
      status: "PUBLISHED",
      source: "ADMIN",
      featured: true,
      projectId: null,
      publishedAt: daysAgo(now, 9),
    },
    {
      slug: "cho-thue-biet-thu-san-vuon-logen-garden-villas",
      code: "LG-CT-1028",
      title: "Cho thuê biệt thự sân vườn đầy đủ nội thất tại Long Hưng",
      transactionType: "RENT",
      propertyType: "Biệt thự",
      region: "Đồng Nai",
      district: "TP. Biên Hòa",
      address: "Long Hưng, TP. Biên Hòa, Đồng Nai",
      priceMillion: 35,
      areaSqm: 200,
      bedrooms: 4,
      bathrooms: 4,
      orientation: "Đông",
      legalStatus: "Sổ hồng riêng",
      description:
        "Biệt thự compound an ninh ba lớp, sân vườn chăm sóc sẵn, phù hợp gia đình chuyên gia.",
      imagesJson: JSON.stringify(["/images/seed/project-garden-villas.webp"]),
      privateDocImagesJson: JSON.stringify([]),
      status: "PUBLISHED",
      source: "ADMIN",
      featured: false,
      projectId: createdProjects["logen-garden-villas"],
      publishedAt: daysAgo(now, 10),
    },
    {
      slug: "ban-nha-pho-1-tret-2-lau-binh-thanh-gan-hang-xanh",
      code: "LG-MB-1010",
      title: "Nhà phố 1 trệt 2 lầu hẻm 5m cách Hàng Xanh 400m",
      transactionType: "BUY",
      propertyType: "Nhà phố",
      region: "TP.HCM",
      district: "Bình Thạnh",
      address: "Điện Biên Phủ, Phường 15, Bình Thạnh",
      priceMillion: 9400,
      areaSqm: 68,
      bedrooms: 3,
      bathrooms: 3,
      orientation: "Tây Bắc",
      legalStatus: "Sổ hồng riêng",
      description:
        "Vị trí trung tâm di chuyển Quận 1 chỉ 5 phút, sổ hồng hoàn công đầy đủ.",
      imagesJson: JSON.stringify(["/images/seed/listing-townhouse.webp"]),
      privateDocImagesJson: JSON.stringify([]),
      status: "PUBLISHED",
      source: "ADMIN",
      featured: false,
      projectId: null,
      publishedAt: daysAgo(now, 12),
    },
    {
      slug: "ban-can-ho-studio-thao-dien-da-giao-dich",
      code: "LG-MB-0992",
      title: "Căn hộ Studio 42m² tầng cao tại Thảo Điền Residence",
      transactionType: "BUY",
      propertyType: "Căn hộ",
      region: "TP.HCM",
      district: "TP. Thủ Đức",
      address: "18 Xuân Thủy, Thảo Điền, TP. Thủ Đức",
      priceMillion: 3600,
      areaSqm: 42,
      bedrooms: 1,
      bathrooms: 1,
      orientation: "Đông",
      legalStatus: "Sổ hồng riêng",
      description: "Căn hộ gọn đẹp phù hợp đầu tư cho thuê, đã hoàn tất công chứng sang tên.",
      imagesJson: JSON.stringify(["/images/seed/hero-tower.webp"]),
      privateDocImagesJson: JSON.stringify([]),
      status: "SOLD",
      source: "ADMIN",
      featured: false,
      projectId: createdProjects["logen-residence-thao-dien"],
      publishedAt: daysAgo(now, 18),
    },
    {
      slug: "chu-nha-gui-ban-can-ho-2pn-binh-trung-dong",
      code: "LG-MB-2001",
      title: "Bán căn hộ 2PN tầng 12 ban công mát tại Bình Trưng Đông",
      transactionType: "BUY",
      propertyType: "Căn hộ",
      region: "TP.HCM",
      district: "TP. Thủ Đức",
      address: "Nguyễn Duy Trinh, Bình Trưng Đông, TP. Thủ Đức",
      priceMillion: 3950,
      areaSqm: 70,
      bedrooms: 2,
      bathrooms: 2,
      orientation: "Đông Nam",
      legalStatus: "Sổ hồng riêng",
      description:
        "Chính chủ cần bán căn hộ đang ở giữ gìn kỹ, để lại toàn bộ nội thất dính tường. Có sổ hồng, công chứng ngay.",
      imagesJson: JSON.stringify(["/images/seed/listing-apt-living.webp"]),
      privateDocImagesJson: JSON.stringify(["seed/sample-redacted-doc.png"]),
      status: "PENDING",
      source: "OWNER_SUBMISSION",
      ownerName: "Anh Trần Minh Khang",
      ownerPhone: "0908111222",
      ownerEmail: "khang.tran@maildemo.vn",
      submissionCode: "LG-SUB-261209-A101",
      moderationNote: "",
      featured: false,
      projectId: null,
    },
    {
      slug: "chu-nha-gui-cho-thue-nha-pho-trang-dai-bien-hoa",
      code: "LG-CT-2002",
      title: "Cho thuê nhà nguyên căn 1 trệt 1 lầu sạch đẹp ở Biên Hòa",
      transactionType: "RENT",
      propertyType: "Nhà phố",
      region: "Đồng Nai",
      district: "TP. Biên Hòa",
      address: "Nguyễn Ái Quốc, Tân Phong, TP. Biên Hòa",
      priceMillion: 11,
      areaSqm: 95,
      bedrooms: 3,
      bathrooms: 2,
      orientation: "Nam",
      legalStatus: "Sổ hồng riêng",
      description:
        "Nhà mới sơn sửa lại sạch sẽ, có sân để xe hơi nhỏ, gần chợ và trường học.",
      imagesJson: JSON.stringify(["/images/seed/listing-townhouse.webp"]),
      privateDocImagesJson: JSON.stringify(["seed/sample-redacted-doc.png"]),
      status: "NEEDS_INFO",
      source: "OWNER_SUBMISSION",
      ownerName: "Chị Lê Thu Hương",
      ownerPhone: "0919333444",
      ownerEmail: "",
      submissionCode: "LG-SUB-261209-B202",
      moderationNote:
        "Nhờ chị bổ sung thêm ảnh chụp phòng bếp, đường trước nhà và ghi rõ tiền cọc, thời hạn thuê tối thiểu.",
      moderationIssuesJson: JSON.stringify([
        "MISSING_REAL_PHOTOS",
        "INCOMPLETE_DESCRIPTION",
      ]),
      customerNotifiedAt: daysAgo(now, 1),
      customerNotifyChannel: "ZALO_ONLY",
      featured: false,
      projectId: null,
    },
    {
      slug: "chu-nha-gui-ban-dat-nhon-trach-dong-nai",
      code: "LG-MB-2003",
      title: "Chính chủ bán lô đất 125m² gần trục đường 25B, Nhơn Trạch",
      transactionType: "BUY",
      propertyType: "Đất nền",
      region: "Đồng Nai",
      district: "Nhơn Trạch",
      address: "Phú Hội, Nhơn Trạch, Đồng Nai",
      priceMillion: 2180,
      areaSqm: 125,
      bedrooms: null,
      bathrooms: null,
      orientation: "Đông",
      legalStatus: "Sổ hồng riêng",
      description:
        "Đất thổ cư 100m², phần còn lại đất trồng cây lâu năm, sổ riêng không tranh chấp.",
      imagesJson: JSON.stringify(["/images/seed/listing-land-plot.webp"]),
      privateDocImagesJson: JSON.stringify(["seed/sample-redacted-doc.png"]),
      status: "PENDING",
      source: "OWNER_SUBMISSION",
      ownerName: "Ông Phạm Quốc Bảo",
      ownerPhone: "0987555666",
      ownerEmail: "bao.pham@maildemo.vn",
      submissionCode: "LG-SUB-261209-C303",
      moderationNote: "",
      featured: false,
      projectId: null,
    },
  ];

  const createdListings: Record<string, string> = {};
  for (const item of listingsSeed) {
    const row = await prisma.listing.upsert({
      where: { slug: item.slug },
      update: {},
      create: item,
    });
    createdListings[item.slug] = row.id;
  }

  const articlesSeed = [
    {
      slug: "truoc-khi-dat-coc-mua-nha-bay-thu-can-doc-ky-tren-giay-to",
      title: "Trước khi đặt cọc mua nhà: 7 điểm phải đọc kỹ trên giấy tờ",
      category: "PHAP_LY",
      excerpt:
        "Đặt cọc là bước dễ phát sinh tranh chấp nhất nếu người mua bỏ qua trang bổ sung sổ hồng, tình trạng đồng sở hữu và thông tin thế chấp.",
      content: `## 1. Kiểm tra trang thông tin chủ sở hữu và trang bổ sung

Đừng chỉ nhìn trang bìa có ảnh sổ hồng. Phần ghi chú biến động ở trang 3 và trang 4 mới thể hiện lịch sử chuyển nhượng, tặng cho hoặc đăng ký thế chấp ngân hàng gần nhất.

## 2. Đối chiếu người ký hợp đồng đặt cọc

Nếu tài sản thuộc sở hữu chung vợ chồng, hộ gia đình hoặc nhiều đồng sở hữu, hợp đồng đặt cọc cần có đầy đủ chữ ký của các bên hoặc văn bản ủy quyền công chứng hợp lệ.

## 3. Kiểm tra tình trạng thế chấp và giải chấp

Nếu sổ đang thế chấp tại ngân hàng, hợp đồng đặt cọc phải quy định rõ lộ trình nộp tiền giải chấp, thời điểm lấy bản chính sổ ra và xóa đăng ký thế chấp trước khi công chứng sang tên.

## 4. Đối chiếu hiện trạng hoàn công và lộ giới

Với nhà phố riêng lẻ, hãy đối chiếu bản vẽ sơ đồ nhà ở trên sổ với hiện trạng thực tế để tránh vướng phần xây dựng chưa hoàn công khi vay ngân hàng hoặc đăng bộ.

## 5. Tra cứu quy hoạch và thông tin ngăn chặn

Cần kiểm tra thửa đất có nằm trong diện thu hồi, mở đường hay có văn bản ngăn chặn thi hành án trước khi xuống tiền cọc.

## 6. Ghi rõ mốc công chứng và cách thức thanh toán

Ghi cụ thể ngày công chứng tối đa, tài khoản ngân hàng nhận tiền của đúng chủ sở hữu và giữ lại phần thanh toán cuối cùng đến khi hoàn tất bàn giao hồ sơ.

## 7. Chốt rõ nghĩa vụ thuế phí trong hợp đồng cọc

Mọi thỏa thuận ai đóng thuế TNCN (2%), lệ phí trước bạ (0,5%) và phí công chứng phải được viết thành điều khoản rõ ràng ngay trong hợp đồng đặt cọc để tránh phát sinh cự cãi lúc ra phòng công chứng.`,
      coverImage: "/images/seed/news-architecture.webp",
      readingMinutes: 4,
      featured: true,
      status: "PUBLISHED",
      publishedAt: daysAgo(now, 2),
    },
    {
      slug: "ha-tang-ket-noi-tp-thu-duc-va-dong-nai-giai-doan-2026-2027",
      title: "Hạ tầng kết nối TP. Thủ Đức và Đồng Nai: Tác động thực tế đến giá ở thực",
      category: "THI_TRUONG",
      excerpt:
        "Tuyến Metro số 1 vận hành ổn định cùng tiến độ nút giao An Phú và Vành đai 3 đang làm thay đổi rõ rệt bán kính di chuyển của người mua ở thực.",
      content: `## Dịch chuyển nhu cầu từ trung tâm ra trục Đông

Khi thời gian di chuyển từ khu Đông TP.HCM hoặc Biên Hòa về trung tâm được rút ngắn đáng kể nhờ tuyến Metro số 1 và các trục kết nối lớn, người mua gia đình trẻ ưu tiên khu vực có không gian xanh và hạ tầng hoàn thiện thay vì cố tìm căn diện tích nhỏ trong nội đô chật chội.

## Những khu vực hưởng lợi trực tiếp để ở thực

- **Trục An Phú và Thảo Điền (TP. Thủ Đức)**: phù hợp người làm việc tại trung tâm Quận 1 nhưng muốn đi lại bằng Metro.
- **Biên Hòa và Long Thành (Đồng Nai)**: phù hợp gia đình muốn diện tích nhà vườn rộng rãi nhưng vẫn kết nối về Khu công nghệ cao trong 20 đến 25 phút.

## Tiêu chí chọn dự án giai đoạn mới

Thay vì chạy theo kỳ vọng tăng giá ngắn hạn, người mua ở thực nên đặt trọng tâm vào 3 yếu tố: tỷ lệ cư dân về ở thực tế, chi phí vận hành hằng tháng và tình trạng cấp sổ hồng của các phân khu trước đó.`,
      coverImage: "/images/seed/project-river-city.webp",
      readingMinutes: 3,
      featured: false,
      status: "PUBLISHED",
      publishedAt: daysAgo(now, 6),
    },
    {
      slug: "chuyen-nhuong-can-ho-dang-hop-dong-mua-ban-can-chuan-bi-gi",
      title: "Chuyển nhượng căn hộ đang Hợp đồng mua bán: Quy trình 5 bước không vướng mắc",
      category: "PHAP_LY",
      excerpt:
        "Mua lại căn hộ chưa ra sổ hồng vẫn an toàn nếu kiểm tra kỹ xác nhận của Chủ đầu tư và hóa đơn VAT các đợt đã đóng.",
      content: `## Điều kiện bắt buộc để sang tên HĐMB

Căn hộ chỉ được chuyển nhượng Hợp đồng mua bán (HĐMB) khi Chủ đầu tư chưa nộp hồ sơ đề nghị cấp Giấy chứng nhận lên cơ quan nhà nước.

## Quy trình 5 bước thực hiện

1. **Xin xác nhận của Chủ đầu tư**: Bên bán nộp đơn đề nghị xác nhận căn hộ đủ điều kiện chuyển nhượng và đối chiếu công nợ thanh toán.
2. **Kiểm tra bộ chứng từ gốc**: Đối chiếu bản chính HĐMB, các phụ lục và đủ hóa đơn GTGT các đợt đã nộp tiền.
3. **Ký công chứng Văn bản chuyển nhượng HĐMB**: Hai bên mang CCCD, giấy đăng ký kết hôn hoặc xác nhận độc thân cùng bộ HĐMB gốc ra phòng công chứng.
4. **Kê khai và nộp thuế TNCN 2%**: Thực hiện tại chi cục thuế nơi có căn hộ theo giá chuyển nhượng trên văn bản công chứng.
5. **Nộp hồ sơ về Chủ đầu tư xác nhận sang tên**: Chủ đầu tư đóng dấu xác nhận chuyển chủ sở hữu mới để hoàn tất giao dịch.`,
      coverImage: "/images/seed/hero-tower.webp",
      readingMinutes: 3,
      featured: false,
      status: "PUBLISHED",
      publishedAt: daysAgo(now, 10),
    },
    {
      slug: "kinh-nghiem-tinh-dong-tien-khi-vay-mua-nha-70-phan-tram",
      title: "Kinh nghiệm tính dòng tiền an toàn khi vay ngân hàng mua căn nhà đầu tiên",
      category: "KINH_NGHIEM",
      excerpt:
        "Tổng tiền trả gốc và lãi hằng tháng không nên vượt quá 35 đến 40% thu nhập ròng của gia đình để tránh áp lực khi hết giai đoạn ưu đãi lãi suất.",
      content: `## Đừng chỉ nhìn lãi suất ưu đãi năm đầu

Khi lập kế hoạch tài chính, hãy tính thử mức trả góp theo lãi suất thả nổi dự phòng (cộng thêm 2% đến 3%/năm so với mức ưu đãi ban đầu) bằng công cụ ước tính vay ngay trên trang chi tiết bất động sản.

## Chọn phương án dư nợ giảm dần hay trả góp đều

- **Dư nợ giảm dần**: Tiền trả cao ở các năm đầu nhưng tổng lãi phải trả thấp hơn đáng kể nếu bạn giữ khoản vay lâu dài.
- **Trả góp đều (niên kim cố định)**: Số tiền hằng tháng ổn định giúp dễ cân đối chi tiêu gia đình trong 3 đến 5 năm đầu mới nhận nhà.

## Quỹ dự phòng bắt buộc trước khi ký hợp đồng vay

Ngoài phần vốn tự có 30% giá trị căn nhà và chi phí thuế công chứng, người mua lần đầu nên giữ riêng tối thiểu 6 tháng tiền trả ngân hàng để an tâm trước các biến động thu nhập ngắn hạn.`,
      coverImage: "/images/seed/listing-apt-living.webp",
      readingMinutes: 3,
      featured: false,
      status: "PUBLISHED",
      publishedAt: daysAgo(now, 15),
    },
    {
      slug: "nhung-luu-y-khi-ky-hop-dong-thue-can-ho-dai-han",
      title: "5 điều khoản cần chốt rõ trước khi ký hợp đồng thuê căn hộ dài hạn",
      category: "KINH_NGHIEM",
      excerpt:
        "Phí quản lý, quy định hoàn trả tiền cọc, bảo trì thiết bị lớn và trách nhiệm đăng ký tạm trú là những điểm hay bị bỏ sót nhất.",
      content: `## 1. Giá thuê đã gồm phí quản lý và gửi xe chưa

Cần ghi rõ trong hợp đồng khoản tiền thuê hằng tháng có bao gồm phí quản lý chung cư, phí gửi xe máy/ô tô, internet hay các chi phí này người thuê tự thanh toán riêng.

## 2. Quy định hoàn trả và khấu trừ tiền cọc

Thỏa thuận rõ thời gian báo trước khi không gia hạn (thường 30 ngày) và danh mục các trường hợp được giữ lại hoặc phải hoàn trả 100% tiền cọc khi kết thúc hợp đồng.

## 3. Lập phụ lục bàn giao có hình ảnh đính kèm

Ngày nhận nhà, cả chủ nhà và người thuê nên chụp lại toàn bộ tình trạng nội thất, tường sơn và chỉ số công tơ điện nước để làm căn cứ đối chiếu khi thanh lý hợp đồng.

## 4. Phân định trách nhiệm sửa chữa thiết bị lớn

Thông thường các hỏng hóc do hao mòn tự nhiên hoặc lỗi hệ thống âm tường (máy lạnh trung tâm, đường ống nước) thuộc trách nhiệm chủ nhà, còn vật tư tiêu hao trong sinh hoạt do người thuê tự thay thế.

## 5. Trách nhiệm đăng ký tạm trú đúng quy định

Chủ nhà cần phối hợp cung cấp bản sao giấy tờ sở hữu căn hộ và xác nhận khai báo tạm trú trực tuyến để người thuê (đặc biệt là chuyên gia nước ngoài) thuận tiện làm thủ tục cư trú.`,
      coverImage: "/images/seed/listing-apt-living.webp",
      readingMinutes: 4,
      featured: false,
      status: "PUBLISHED",
      publishedAt: daysAgo(now, 21),
    },
    {
      slug: "thi-truong-nha-pho-compound-bien-hoa-long-thanh-2026",
      title: "Nhìn lại sức hút phân khúc nhà phố compound tại Biên Hòa và Long Thành",
      category: "THI_TRUONG",
      excerpt:
        "Các khu dân cư khép kín có sổ hồng riêng và hạ tầng hoàn chỉnh ghi nhận tỷ lệ thanh khoản tốt hơn nhóm sản phẩm chưa rõ pháp lý.",
      content: `## Người mua ưu tiên sản phẩm nhìn thấy được

Xu hướng chung tại Đồng Nai hiện nay là khách hàng sẵn sàng đi xem kỹ hạ tầng thực tế, cộng đồng cư dân đã về ở và kiểm tra bản sao sổ hồng thay vì mua theo phối cảnh trên giấy.

## Hai yếu tố giữ giá cho nhà phố compound

- **An ninh và cảnh quan vận hành ổn định**: Khu compound có bảo vệ kiểm soát ra vào, đường nội khu 12 đến 14m sạch sẽ thu hút nhóm gia đình chuyên gia làm việc tại Biên Hòa, Khu công nghệ cao và Long Thành.
- **Sẵn sổ hồng riêng từng căn**: Giúp người mua công chứng sang tên ngay và dễ tiếp cận hạn mức vay mua nhà 60 đến 70% với lãi suất ưu đãi.`,
      coverImage: "/images/seed/project-garden-villas.webp",
      readingMinutes: 3,
      featured: false,
      status: "PUBLISHED",
      publishedAt: daysAgo(now, 27),
    },
  ];

  for (const art of articlesSeed) {
    await prisma.article.upsert({
      where: { slug: art.slug },
      update: {},
      create: art,
    });
  }

  const leadsSeed = [
    {
      code: "LG-LD-261209-1001",
      type: "VIEWING",
      topic: "Đặt lịch xem nhà",
      fullName: "Anh Nguyễn Hoàng Nam",
      phone: "0903777888",
      email: "nam.nguyen@maildemo.vn",
      message: "Muốn hẹn xem thực tế căn hộ 2PN Thảo Điền vào sáng thứ 7 lúc 9h30.",
      preferredDate: "Thứ 7, 09:30",
      sourcePath: "/san-pham/cho-thue-can-ho-hai-phong-ngu-logen-residence",
      listingId: createdListings["cho-thue-can-ho-hai-phong-ngu-logen-residence"],
      projectId: createdProjects["logen-residence-thao-dien"],
      status: "NEW",
      adminNote: "",
    },
    {
      code: "LG-LD-261209-1002",
      type: "CONSULTATION",
      topic: "Dự án",
      fullName: "Chị Võ Ngọc Diệp",
      phone: "0938444555",
      email: "diep.vo@maildemo.vn",
      message: "Xin bảng giá chi tiết các căn 2PN hướng sông tại River City An Phú.",
      preferredDate: "Trong tuần, chiều sau 17h",
      sourcePath: "/du-an/logen-river-city",
      projectId: createdProjects["logen-river-city"],
      listingId: null,
      status: "CONTACTED",
      adminNote: "Đã gửi mặt bằng 2PN qua Zalo, hẹn khách cuối tuần tham quan nhà mẫu.",
    },
    {
      code: "LG-LD-261209-1003",
      type: "LEGAL",
      topic: "Tư vấn pháp lý",
      fullName: "Ông Đặng Văn Thành",
      phone: "0977222333",
      email: "",
      message: "Cần hỗ trợ kiểm tra quy hoạch và thủ tục xóa thế chấp trước khi công chứng ở Biên Hòa.",
      preferredDate: "",
      sourcePath: "/dich-vu",
      projectId: null,
      listingId: null,
      status: "NEW",
      adminNote: "",
    },
  ];

  for (const lead of leadsSeed) {
    await prisma.lead.upsert({
      where: { code: lead.code },
      update: {},
      create: lead,
    });
  }

  console.log("Seed completed successfully:");
  console.log({
    projects: projectsSeed.length,
    listings: listingsSeed.length,
    articles: articlesSeed.length,
    leads: leadsSeed.length,
  });
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
