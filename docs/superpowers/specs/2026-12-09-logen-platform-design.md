# Thiết Kế Hệ Thống Website Bất Động Sản LOGEN (Phiên Bản Vận Hành Thực Tế)

- **Ngày lập**: 2026-12-09
- **Quy mô dự án**: Dự án web Full-Stack hoàn chỉnh (Frontend khách hàng + Trang quản trị 1 Admin + Database & Lưu trữ ảnh)
- **Thư mục làm việc**: `d:\Tai Lieu Hoc Tap\LOGEN`
- **Tham chiếu giao diện & nghiệp vụ**: `https://logen-eight.vercel.app/`

---

## 1. Bối cảnh & Mục đích (Intent & The Why)

Trang mẫu LOGEN (`https://logen-eight.vercel.app/`) có thẩm mỹ tốt và bố cục nghiệp vụ BĐS rõ ràng (Dự án, Sản phẩm mua bán/cho thuê, Quy trình đăng tin kiểm duyệt, Bàn hồ sơ pháp lý, Tin tức), nhưng hiện chỉ là một **website tĩnh**: toàn bộ dữ liệu viết cứng trong code, không có cơ sở dữ liệu, không có trang quản trị duyệt tin, và mọi form đăng tin / nhận tư vấn đều mở ứng dụng email `mailto:` với địa chỉ mẫu `lienhe@logen.example`.

Dự án này xây dựng **phiên bản vận hành thực tế toàn diện hơn, tiện cho khách hàng hơn và dễ quản lý hơn** cho mô hình:
- **Khách hàng không cần tạo tài khoản**: tìm kiếm, so sánh, tính vay, gửi yêu cầu tư vấn/đặt lịch xem nhà và gửi tin bán/cho thuê (kèm upload ảnh thật) trực tiếp trên web.
- **1 Admin duy nhất**: đăng nhập vào trang quản trị riêng (`/admin`) để duyệt tin khách gửi trước khi hiển thị công khai, quản lý dự án/sản phẩm/bài viết, chăm sóc danh sách khách liên hệ (lead) và cấu hình thông tin thương hiệu/Hotline/Zalo mà không cần đụng code.

---

## 2. Mục tiêu, Phạm vi loại trừ & Phản mục tiêu

### Mục tiêu (Goals)
1. **Trải nghiệm khách hàng mượt và chuyển đổi cao (không cần đăng nhập)**:
   - Giữ đủ 5 mảng cốt lõi của bản mẫu: **Dự án**, **Sản phẩm (Mua bán & Cho thuê)**, **Đăng tin kiểm duyệt**, **Dịch vụ pháp lý & Bàn hồ sơ giao dịch**, **Tin tức & Kinh nghiệm**.
   - Thay hoàn toàn cơ chế `mailto:` bằng form lưu trực tiếp vào cơ sở dữ liệu (có upload ảnh thật ở `/dang-tin`, trả về mã tiếp nhận rõ ràng).
   - Bổ sung tiện ích thực dụng cho người mua/thuê BĐS Việt Nam: tìm kiếm từ khóa ngay từ Hero, lưu tin yêu thích bền vững (`localStorage`), so sánh nhanh tối đa 3 bất động sản, bảng ước tính vay ngân hàng/trả góp, đặt lịch xem nhà kèm chọn khung ngày/giờ, thanh liên hệ nhanh nổi (Hotline / Zalo / Nhận tư vấn).
2. **Trang quản trị `/admin` gọn nhẹ, vừa khít cho 1 Admin**:
   - Trung tâm **Duyệt tin** chuyên biệt: xem đầy đủ thông tin chủ nhà, ảnh giấy tờ pháp lý (lưu riêng tư, tuyệt đối không lộ ra công khai), ảnh bất động sản, cho phép Admin chỉnh sửa/chuẩn hóa nội dung rồi bấm **Duyệt & Đăng lên web** trong 1 thao tác.
   - Đổi trạng thái tin nhanh (`Đang mở` → `Đã bán` / `Đã cho thuê` / `Ẩn tin`), quản lý Dự án, Tin tức, danh sách Khách liên hệ/Đặt lịch xem (CRM gọn), và Cài đặt trang web (Tên thương hiệu, Hotline, Zalo, khu vực hoạt động).
3. **Khắc phục triệt để các lỗi giao diện, kỹ thuật & SEO của bản mẫu**:
   - Không còn màn hình splash chờ tải gây chậm.
   - Sửa sạch lỗi ảnh tụt khung xám khi cuộn (không dùng parallax translateY thiếu overscan), không cắt chữ tiêu đề khi cuộn, tăng độ tương phản lớp phủ Hero để chữ header và mô tả sắc nét.
   - Chuẩn SEO & Accessibility: đúng 1 thẻ `<main>` mỗi trang, thẻ `<h1>`/`<h2>`/`<h3>` chứa text thật (không bọc rỗng `aria-hidden`), không có thẻ `<img src="">`, `sitemap.xml` và `robots.txt` sinh động từ dữ liệu thật.
4. **Chạy thử 100% cục bộ không phụ thuộc dịch vụ ngoài & dễ deploy lên Cloud**:
   - Chạy ngay trên máy Windows (Node 24) bằng `npm run dev` kèm dữ liệu mẫu phong phú (dự án, sản phẩm, tin chờ duyệt, lead, bài viết).
   - Tách riêng lớp Database (Prisma) và lớp Lưu trữ ảnh (`StorageProvider`) để chuyển sang PostgreSQL + Cloud Storage (Vercel Blob / S3 / R2 / Cloudinary) hoặc deploy Railway/VPS mà không sửa logic nghiệp vụ.

### Không nằm trong phạm vi (Non-Goals)
- Không có đăng ký / đăng nhập / trang cá nhân cho khách hàng hoặc người đăng tin.
- Không phân quyền nhiều vai trò nhân sự (Sale, Cộng tác viên, Quản lý chi nhánh).
- Không có thanh toán trực tuyến, gói đẩy tin VIP, hay chat trực tiếp thời gian thực (WebSocket).
- Không tích hợp bản đồ trả phí yêu cầu API key (Google Maps JS SDK có tính phí); dùng thông tin thời gian di chuyển kết hợp liên kết/nhúng bản đồ miễn phí (Google Maps search link / OpenStreetMap).

### Phản mục tiêu (Anti-Goals — Làm hỏng sản phẩm dù code chạy được)
- Tuyệt đối **không** giữ cơ chế `mailto:` làm luồng gửi chính ở `/dang-tin` hoặc `/lien-he`.
- Tuyệt đối **không** để lộ số điện thoại/email chủ nhà hoặc ảnh giấy tờ pháp lý riêng tư ra trang công khai hoặc API công khai (bảo vệ quyền riêng tư chủ nhà và vai trò môi giới).
- Tuyệt đối **không** biến giao diện thành sàn rao vặt chằng chịt banner/màu đỏ vàng chói mắt — phải giữ tinh thần tinh gọn, đáng tin cậy của LOGEN.
- Tuyệt đối **không** thiết kế `/admin` như bảng dữ liệu thô khó dùng; luồng duyệt tin và chăm sóc khách phải đọc hiểu ngay bằng tiếng Việt.

---

## 3. Các phương án kiến trúc đã cân nhắc & Phương án được chọn

| Phương án | Mô tả | Đánh đổi | Kết luận |
|---|---|---|---|
| **Phương án 1: Next.js Full-Stack tự chủ (Prisma + SQLite cục bộ, sẵn sàng PostgreSQL & Cloud Storage) + `/admin` may đo** | 1 dự án Next.js App Router cho cả trang khách & `/admin`; Prisma ORM + SQLite mặc định; lớp lưu ảnh trừu tượng (local disk mặc định, dễ cắm S3/Blob/Cloudinary). | Khi deploy lên Vercel (serverless) cần đổi `DATABASE_URL` sang PostgreSQL và bật Cloud Storage provider (hoặc deploy thẳng lên Railway/VPS có ổ đĩa bền vững). | **ĐƯỢC CHỌN** — Chạy và kiểm thử đầy đủ ngay lập tức không cần tài khoản ngoài; `/admin` tối ưu đúng nghiệp vụ 1 Admin BĐS; chuẩn SEO SSR; dễ nâng cấp lên Cloud. |
| **Phương án 2: Next.js + Supabase ngay từ đầu** | Dùng Supabase (PostgreSQL + Storage + Auth) kết nối trực tiếp vào Next.js. | Cần tạo dự án Supabase & cấu hình API key trước khi phát triển và test; phụ thuộc dịch vụ bên thứ ba ngay từ đầu. | Loại ở giai đoạn 1 (có thể nối Supabase Postgres/Storage sau nhờ lớp trừu tượng của Phương án 1). |
| **Phương án 3: Next.js + Headless CMS (Payload / Sanity)** | Dùng CMS có sẵn làm trang quản trị. | Quy trình duyệt tin BĐS đặc thù (xem giấy tờ riêng tư, chuẩn hóa tin, theo dõi lead) bị gò bó theo khuôn CMS, nặng và rườm rà cho 1 Admin. | Loại. |

---

## 4. Các quyết định đã chốt cùng chủ dự án

1. **Mô hình người dùng**: Khách hàng **không cần tạo tài khoản**; chỉ có **1 Admin duy nhất** đăng nhập trang quản lý `/admin`.
2. **Thương hiệu & Khu vực mặc định**: Dựa trên bản mẫu **LOGEN** và khu vực **TP.HCM, Đồng Nai**, nhưng lưu trong bảng `SiteSetting` để Admin có thể đổi tên thương hiệu, hotline, Zalo, địa chỉ và mở rộng danh sách khu vực bất cứ lúc nào mà không sửa code.
3. **Luồng đăng tin kiểm duyệt**: Chủ nhà điền form trên `/dang-tin` (upload tối đa 8 ảnh BĐS công khai + tối đa 4 ảnh giấy tờ pháp lý riêng tư cho Admin đối chiếu) → lưu vào DB ở trạng thái `PENDING` → Admin gọi xác minh, chỉnh sửa (nếu cần) và bấm duyệt để tin hiện công khai trên `/san-pham`.
4. **Phương án kỹ thuật**: Phương án 1 (Next.js App Router + Prisma + SQLite/PostgreSQL-ready + abstracted Storage + custom `/admin`).

---

## 5. Thiết kế chi tiết chức năng & luồng người dùng

### 5.1. Phần công khai (Khách hàng — không cần đăng nhập)

#### Thanh điều hướng & Yếu tố toàn cục
- **Header**: Logo thương hiệu (từ `SiteSetting`), điều hướng gồm: `Trang chủ`, `Giới thiệu`, `Dự án`, `Sản phẩm` (menu con: *Mua bán*, *Cho thuê*, *Căn hộ*, *Nhà đất*), `Dịch vụ`, `Tin tức`, `Liên hệ`. Bên phải có biểu tượng **Tin đã lưu / So sánh** (kèm badge số lượng từ `localStorage`), nút **`Đăng tin`** (`/dang-tin`) và **`Nhận tư vấn`** (`/lien-he`). Trên tablet/mobile gom gọn vào drawer menu rõ ràng.
- **Thanh liên hệ nhanh (Sticky Contact Bar)**: Nút nổi gọn ở góc dưới (desktop) hoặc thanh đáy cố định trên trang chi tiết (mobile) cho phép bấm **Gọi Hotline**, **Nhắn Zalo**, hoặc **Đặt lịch xem nhà**.
- **Không dùng splash screen chặn hiển thị**.

#### Các trang công khai
1. **Trang chủ (`/`)**:
   - **Hero**: Ảnh kiến trúc nền kèm lớp phủ gradient tối (scrim) đảm bảo độ tương phản WCAG AA cho menu & tiêu đề; tiêu đề & mô tả lấy cấu hình mặc định đẹp mắt; thanh tìm kiếm 3 tab động (**Dự án** | **Sản phẩm** | **Dịch vụ**) có thêm **ô nhập từ khóa tự do** (tìm theo tên dự án, quận/huyện, tên đường, mã tin) + bộ lọc khu vực/nhu cầu/mức giá (đảm bảo không bị cắt chữ ở độ rộng tablet `~862px`).
   - **Khối nội dung**: Giới thiệu ngắn gọn + chỉ số tin cậy → **Sản phẩm đang mở** (lưới/thanh trượt mượt, có nút Lưu ♥ và So sánh) → **Dự án nổi bật** → **Dịch vụ pháp lý & Bàn hồ sơ giao dịch** → **Tin tức mới nhất** → **Footer** (thông tin từ `SiteSetting` + nút về đầu trang).

2. **Giới thiệu (`/gioi-thieu`)**:
   - Câu chuyện & khu vực hoạt động, 3 nhóm dịch vụ chính, **Quy trình 4 bước giao dịch** (layout sạch, không dùng animation cắt chữ), giá trị cốt lõi và dự án tiêu biểu.

3. **Dự án (`/du-an` & `/du-an/[slug]`)**:
   - **Danh sách `/du-an`**: Tab trạng thái (*Tất cả*, *Đang mở bán*, *Sắp mở bán*, *Đã bàn giao*), bộ lọc từ khóa, khu vực, loại hình, giá khởi điểm (`triệu`/`tỷ`), sắp xếp, chuyển đổi lưới/danh sách. Tất cả bộ lọc đồng bộ lên URL query params và truy vấn/lọc sạch.
   - **Chi tiết `/du-an/[slug]`**:
     - Bộ sưu tập ảnh + Lightbox phóng to.
     - Bảng thông số chính (trạng thái, giá từ, tình trạng pháp lý, thời gian bàn giao, quy mô).
     - Thanh mục lục nhanh (sticky TOC), tổng quan & điểm nổi bật.
     - **Chuyển đổi vị trí & bản đồ**: Vị trí, bảng thời gian di chuyển đến các điểm trọng yếu + nút mở Google Maps + khung nhúng bản đồ miễn phí *(Quyết định kỹ thuật đề xuất: bảng `Project` lưu `mapQuery` và tùy chọn `latitude`/`longitude`; ưu tiên nhúng bản đồ miễn phí qua OpenStreetMap hoặc Google Maps `q=...&output=embed` không cần API key trả phí)*.
     - Danh sách tiện ích, **bộ chuyển xem mặt bằng căn 1 / 2 / 3 phòng ngủ** (kèm phóng to), tiến độ xây dựng & pháp lý.
     - **Bảng ước tính vay ngân hàng** (áp dụng cho mức giá khởi điểm, cho phép khách nhập số tiền thực tế).
     - Form **Nhận tư vấn / Đặt lịch tham quan dự án** (tự gắn `projectId` vào Lead gửi về `/admin`).
     - Danh sách **Sản phẩm đang mở thuộc dự án này** (liên kết trực tiếp sang `/san-pham/[slug]`).

4. **Sản phẩm (`/san-pham` & `/san-pham/[slug]`)**:
   - **Danh sách `/san-pham`**: Thanh tìm kiếm từ khóa, bộ lọc *Nhu cầu (Mua bán / Cho thuê)*, *Khu vực*, *Loại BĐS*, *Khoảng giá* (có nút đổi đơn vị `triệu` / `tỷ`), *Tình trạng pháp lý*, *Số phòng ngủ*; sắp xếp (Mới nhất, Giá tăng/giảm, Diện tích lớn nhất); chuyển lưới/danh sách; đồng bộ URL query params. Mỗi thẻ hiển thị rõ mã tin, trạng thái pháp lý, giá, diện tích, phòng ngủ, nút **Yêu thích (♥)** và nút **So sánh**.
   - **Chi tiết `/san-pham/[slug]`**:
     - Breadcrumb, mã tin (`LG-MB-...` / `LG-CT-...`), gallery ảnh + Lightbox, bảng thông số chi tiết (giá, đơn giá/m², diện tích, phòng ngủ/WC, hướng nhà, pháp lý, dự án liên kết nếu có).
     - *Xử lý trạng thái tin đã giao dịch*: Nếu Admin đổi tin sang `SOLD` (*Đã bán*) hoặc `RENTED` (*Đã cho thuê*), tin sẽ ẩn khỏi danh sách tìm kiếm mặc định `/san-pham`, nhưng truy cập trực tiếp link `/san-pham/[slug]` vẫn trả về `200` kèm banner **"Bất động sản này đã giao dịch"** và gợi ý các căn tương tự đang mở (giữ SEO và trải nghiệm bookmark). Các trạng thái chưa duyệt/ẩn (`DRAFT`, `PENDING`, `NEEDS_INFO`, `REJECTED`, `HIDDEN`) trả về `404` ở phía công khai.
     - **Công cụ ước tính vay ngân hàng / trả góp** (hiển thị với tin Mua bán): tự điền giá căn nhà, chỉnh tỷ lệ vay (10%–80%, mặc định 70%), thời hạn (5–35 năm, mặc định 20 năm), lãi suất (%/năm, mặc định 8,5%), chuyển đổi 2 cách tính (*Dư nợ giảm dần* vs *Trả góp đều*) → hiển thị số tiền cần có ban đầu, tiền trả tháng đầu / hàng tháng, tổng lãi dự kiến.
     - **Form Đặt lịch xem nhà / Nhận tư vấn**: Tên, SĐT, email (tùy chọn), chọn ngày/khung giờ muốn xem, ghi chú → lưu vào bảng `Lead` gắn `listingId`. *(Không bao giờ hiển thị số điện thoại chủ nhà ra trang công khai; khách làm việc qua Logen).*
     - Tin liên quan cùng khu vực/nhu cầu.

5. **Tin đã lưu & So sánh (`/so-sanh`)**:
   - **Lưu bền vững phía trình duyệt** (`localStorage`: `logen_saved_listings_v1` tối đa 30 tin, `logen_compare_listings_v1` tối đa 3 tin).
   - Khi mở `/so-sanh`, hệ thống gọi `GET /api/listings/batch?slugs=...` để lấy dữ liệu mới nhất từ DB (tự loại bỏ tin đã bị ẩn/xóa).
   - **Tab Tin đã lưu**: danh sách thẻ tin kèm nút bỏ lưu / thêm vào so sánh.
   - **Tab So sánh (2–3 căn cạnh nhau)**: bảng đối chiếu trực quan Giá, Đơn giá/m², Diện tích, Khu vực, Loại hình, Phòng ngủ/WC, Hướng, Tình trạng pháp lý, Trạng thái giao dịch, và nút mở chi tiết / đặt lịch xem.

6. **Đăng tin kiểm duyệt (`/dang-tin`)**:
   - Giữ điểm mạnh của bản mẫu: **4 bước *"Đường đi của một tin"*** + **Hướng dẫn chuẩn bị hồ sơ (*"Trước khi gửi"*)** có bộ chọn tình trạng pháp lý và checklist giấy tờ.
   - **Form *"Phiếu hồ sơ"* gồm 3 cụm + khung Xem trước thẻ tin trực tiếp**:
     1. *Thông tin tài sản*: Nhu cầu (*Bán* / *Cho thuê*), Loại BĐS, Khu vực (lấy động từ `SiteSetting`), Quận/Huyện, Địa chỉ chi tiết, Diện tích (`m²`), Số phòng ngủ/WC, Hướng nhà, Giá mong muốn (tính theo `triệu` hoặc `tỷ`, có tùy chọn *Thỏa thuận*), Tiêu đề gợi ý (tùy chọn).
     2. *Giấy tờ & Hình ảnh (Upload thật)*:
        - Tình trạng pháp lý + **Upload ảnh bất động sản công khai** (tối đa 8 ảnh, <= 5 MB/ảnh, xem trước, chọn ảnh đại diện, xóa ảnh).
        - **Upload ảnh giấy tờ pháp lý (Tùy chọn — Riêng tư chỉ Admin xem)** (tối đa 4 ảnh, <= 5 MB/ảnh, có ghi chú rõ khách được che số giấy tờ khi chụp và ảnh này lưu ở vùng bảo mật, không hiển thị công khai).
        - Mô tả thêm về bất động sản.
     3. *Thông tin liên hệ chủ nhà*: Họ tên, Số điện thoại, Email (tùy chọn), checkbox xác nhận chính chủ/được ủy quyền và đồng ý quy trình kiểm duyệt.
   - **Gửi thật vào hệ thống (`POST /api/submissions`)**: Lưu bản ghi `Listing` với `source = OWNER_SUBMISSION`, `status = PENDING`, sinh mã hồ sơ `LG-SUB-YYMMDD-XXXX`. Chuyển sang màn hình xác nhận hiển thị mã hồ sơ, tóm tắt tin vừa gửi và thông báo Logen sẽ gọi xác minh (kèm nút Hotline/Zalo nếu chủ nhà cần gấp).
   - **Cơ chế xử lý tin thiếu thông tin / cần bổ sung *(Quyết định kỹ thuật đề xuất)***: Giữ nguyên mô hình khách không cần tài khoản — không mở trang tra cứu/tự sửa công khai theo mã hồ sơ. Khi Admin đánh dấu `NEEDS_INFO` (*Cần bổ sung*) hoặc `REJECTED`, Admin sẽ liên hệ chủ nhà qua điện thoại/Zalo và trực tiếp cập nhật, upload ảnh bổ sung ngay trong `/admin/duyet-tin`.

7. **Dịch vụ pháp lý & Bàn hồ sơ giao dịch (`/dich-vu`)**:
   - Giữ nguyên ý tưởng xuất sắc **"Bàn hồ sơ giao dịch"** với 4 tình huống (*Mua nhà đất đã có sổ*, *Mua lại căn hộ chưa có sổ*, *Bán tài sản của bạn*, *Thuê nhà, căn hộ*), mỗi tình huống 5 bước rõ ràng, checklist giấy tờ cho phép tick **"Đã có"** (lưu tiến độ trong `localStorage` để khách quay lại vẫn còn), gắn nhãn giấy tờ dùng ở bước nào, và phân vai rõ **"Bạn làm"** vs **"Logen làm thay"**.
   - Kèm form yêu cầu tư vấn pháp lý gửi trực tiếp vào bảng `Lead` (`type = LEGAL`).

8. **Tin tức (`/tin-tuc` & `/tin-tuc/[slug]`)**:
   - Bài dẫn nổi bật, lọc theo 3 chuyên mục (*Thị trường*, *Pháp lý và thủ tục*, *Kinh nghiệm mua thuê*), tìm kiếm bài viết. Trang đọc bài sạch sẽ, thời gian đọc ước tính, bài viết liên quan và CTA tư vấn.

9. **Liên hệ (`/lien-he`) & Cảm ơn (`/cam-on`)**:
   - Form 6 nhóm nhu cầu, họ tên, SĐT, email (tùy chọn), nội dung/nhu cầu, ngày hẹn mong muốn (tùy chọn), checkbox đồng ý liên hệ. Validate rõ ràng bằng tiếng Việt, gửi `POST /api/leads`, chuyển sang `/cam-on` hiển thị mã yêu cầu + 3 bước tiếp theo + Hotline/Zalo.

---

### 5.2. Trang quản trị 1 Admin (`/admin`)

- **Đăng nhập (`/admin/login`) & Đổi mật khẩu *(Quyết định kỹ thuật đề xuất)***: Email + mật khẩu. Bảo vệ toàn bộ `/admin/*` và `/api/admin/*` bằng phiên đăng nhập cookie `HttpOnly`, `SameSite=Lax` có chữ ký HMAC (kiểm tra `middleware.ts` + kiểm tra `sessionVersion` trong DB tại Route Handler/Server Component). Cho phép Admin đổi mật khẩu ngay trong `/admin/cai-dat` (đổi mật khẩu sẽ tăng `sessionVersion` để vô hiệu hóa các phiên cũ).
- **Tổng quan (`/admin`) & Thông báo *(Quyết định kỹ thuật đề xuất)***:
  - 4 thẻ thống kê nhanh: **Tin chờ duyệt**, **Khách liên hệ mới**, **Sản phẩm đang hiển thị**, **Dự án đang mở bán** (có badge đếm tin/lead mới trên thanh menu Admin).
  - 2 danh sách xử lý nhanh ngay trang đầu: 5 tin chủ nhà mới gửi chờ duyệt + 5 yêu cầu tư vấn/đặt lịch mới nhất.
  - Mặc định Admin theo dõi trực tiếp trên `/admin`; hỗ trợ thêm tùy chọn gửi thông báo tức thì không chặn luồng (non-blocking webhook, ví dụ Telegram/Webhook URL cấu hình qua biến môi trường) nếu sau này cần báo tin nhắn ngay về điện thoại.
- **Duyệt tin chủ nhà (`/admin/duyet-tin`)**:
  - Lọc theo trạng thái (`Chờ duyệt`, `Cần bổ sung`, `Đã duyệt`, `Từ chối`).
  - Màn hình chi tiết thẩm định chia 2 cột rõ ràng:
    - Cột trái: Thông tin chủ nhà (nút gọi nhanh `tel:` / copy SĐT), **Ảnh giấy tờ pháp lý riêng tư** (tải qua `/api/admin/private-files/...`, **Admin có thể upload thêm hoặc xóa ảnh giấy tờ** khi chủ nhà gửi bổ sung qua Zalo), ghi chú kiểm duyệt nội bộ (`moderationNote`).
    - Cột phải: Toàn bộ thông tin & ảnh công khai của tin đăng **ở dạng chỉnh sửa trực tiếp** (Admin chuẩn hóa tiêu đề, sửa chính tả, chỉnh giá/mô tả, **upload thêm ảnh mới**, xóa ảnh xấu hoặc đổi ảnh bìa, gắn vào Dự án nếu thuộc dự án của Logen).
    - Thanh hành động cố định: **`Duyệt & Đăng lên web`** (`PUBLISHED`), **`Lưu & Đánh dấu cần bổ sung`** (`NEEDS_INFO`), **`Từ chối`** (`REJECTED`).
- **Quản lý Sản phẩm (`/admin/san-pham`)**:
  - Bảng tìm kiếm/lọc theo trạng thái (`DRAFT`, `PENDING`, `PUBLISHED`, `SOLD`, `RENTED`, `HIDDEN`), nhu cầu, khu vực.
  - Đổi nhanh trạng thái 1 chạm (*Đang mở / Đã bán / Đã cho thuê / Ẩn tin*), bật/tắt *Nổi bật*, thêm mới / chỉnh sửa / xóa mềm hoặc xóa hẳn.
- **Quản lý Dự án (`/admin/du-an`)**:
  - Thêm mới / sửa / xóa dự án: thông tin cơ bản, trạng thái mở bán, upload nhiều ảnh gallery, `mapQuery` + tọa độ tùy chọn (`latitude`/`longitude`), quản lý danh sách **Mặt bằng** (tên loại căn, số PN, diện tích, giá gợi ý, ảnh sơ đồ), **Tiến độ xây dựng**, **Tiện ích**, **Thời gian di chuyển**, bật/tắt *Nổi bật*.
- **Quản lý Khách liên hệ & Lịch xem (`/admin/khach-hang`)**:
  - Bảng Lead lọc theo trạng thái (`Mới`, `Đã gọi`, `Đã hẹn xem`, `Hoàn tất`, `Đóng`) và loại yêu cầu (`Tư vấn`, `Đặt lịch xem`, `Pháp lý`).
  - Hiển thị rõ khách gửi từ dự án/sản phẩm nào (kèm link xem nhanh), ngày giờ hẹn mong muốn, nút gọi/nhắn Zalo, đổi trạng thái và lưu ghi chú chăm sóc nội bộ.
- **Quản lý Tin tức (`/admin/tin-tuc`)**:
  - Tạo / sửa / xuất bản / lưu nháp bài viết (tiêu đề, slug tự sinh tiếng Việt không dấu có thể sửa, chuyên mục, ảnh bìa upload, tóm tắt, nội dung Markdown kèm xem trước, đánh dấu bài nổi bật).
- **Cài đặt Website (`/admin/cai-dat`)**:
  - Chỉnh sửa: Tên thương hiệu, slogan, số Hotline, link/số Zalo, email liên hệ, địa chỉ văn phòng, giờ làm việc, danh sách khu vực hoạt động (mảng tỉnh/thành đơn giản; phần Quận/Huyện ở tin đăng nhập tự do và bộ lọc Quận/Huyện trên `/san-pham` tự tổng hợp động từ các tin đang mở để không phải nhập tay danh sách xã/phường — *(Quyết định kỹ thuật đề xuất)*), tiêu đề & mô tả Hero, và form **Đổi mật khẩu Admin**. Lưu xong cập nhật ngay toàn bộ trang khách hàng.

---

## 6. Kiến trúc dữ liệu, Lưu trữ & Bảo mật

### 6.1. Cơ sở dữ liệu (Prisma ORM — SQLite cục bộ, sẵn sàng PostgreSQL)
- **Đề xuất kỹ thuật tương thích Windows / Node 24**: Sử dụng **Prisma v6 (`prisma@^6`, `@prisma/client@^6`)** để chạy SQLite nguyên bản không cần biên dịch C++ (`node-gyp`) trên Windows, đồng thời giữ schema chuẩn dễ chuyển sang PostgreSQL chỉ bằng đổi `provider` và `DATABASE_URL`.
- **Quy ước giá tiền (quan trọng)**: Lưu giá bằng **`priceMillion: Float?`** (đơn vị: **triệu VNĐ**, ví dụ `12.5` = 12,5 triệu, `5600` = 5,6 tỷ, `null` = *Thỏa thuận*) thay vì 32-bit `Int` VNĐ để tránh tràn số ở mốc > 2,14 tỷ và tránh lỗi serialize `BigInt` sang JSON, đồng thời lọc khoảng giá mượt trên cả SQLite lẫn PostgreSQL.

#### Các bảng chính
1. **`AdminUser`**: `id`, `email` (unique), `passwordHash`, `name`, `sessionVersion` (`Int`, mặc định `1`), `createdAt`, `updatedAt`.
2. **`SiteSetting`**: `id` (singleton `"default"`), `brandName`, `tagline`, `hotline`, `zaloPhone`, `zaloUrl`, `contactEmail`, `officeAddress`, `workingHours`, `regionsJson` (mảng tên khu vực phẳng), `heroHeadline`, `heroSubtitle`, `updatedAt`.
3. **`Project`**: `id`, `slug` (unique), `code` (unique), `name`, `status` (`OPENING` | `UPCOMING` | `HANDED_OVER`), `region`, `district`, `address`, `propertyType`, `priceFromMillion` (`Float?`), `priceLabel`, `areaScale`, `legalStatus`, `handoverTime`, `summary`, `description`, `highlightsJson`, `amenitiesJson`, `commuteTimesJson`, `mapQuery`, `latitude` (`Float?`), `longitude` (`Float?`), `floorplansJson`, `timelineJson`, `imagesJson`, `featured` (`Boolean`), `sortOrder` (`Int`), `createdAt`, `updatedAt`.
4. **`Listing`**: `id`, `slug` (unique), `code` (unique), `title`, `transactionType` (`BUY` | `RENT`), `propertyType`, `region`, `district`, `address`, `priceMillion` (`Float?`), `areaSqm` (`Float`), `bedrooms` (`Int?`), `bathrooms` (`Int?`), `orientation`, `legalStatus`, `description`, `imagesJson` (mảng URL ảnh công khai), `privateDocImagesJson` (mảng key ảnh giấy tờ riêng tư), `status` (`DRAFT` | `PENDING` | `NEEDS_INFO` | `PUBLISHED` | `SOLD` | `RENTED` | `REJECTED` | `HIDDEN`), `source` (`ADMIN` | `OWNER_SUBMISSION`), `ownerName`, `ownerPhone`, `ownerEmail`, `submissionCode` (unique, nullable), `moderationNote`, `featured` (`Boolean`), `projectId` (FK nullable → `Project`), `publishedAt`, `createdAt`, `updatedAt`.
   - *Lý do thiết kế*: Lưu tin chủ nhà gửi ngay trong bảng `Listing` với `status = PENDING` giúp thao tác **Duyệt tin** là chuyển trạng thái nguyên tử (atomic), không phải nhân bản dữ liệu giữa 2 bảng và giữ trọn lịch sử nguồn tin.
5. **`Lead`**: `id`, `code` (unique), `type` (`CONSULTATION` | `VIEWING` | `LEGAL`), `topic`, `fullName`, `phone`, `email`, `message`, `preferredDate`, `sourcePath`, `projectId` (FK nullable → `Project`), `listingId` (FK nullable → `Listing`), `status` (`NEW` | `CONTACTED` | `SCHEDULED` | `DONE` | `CLOSED`), `adminNote`, `createdAt`, `updatedAt`.
6. **`Article`**: `id`, `slug` (unique), `title`, `category` (`THI_TRUONG` | `PHAP_LY` | `KINH_NGHIEM`), `excerpt`, `content` (Markdown), `coverImage`, `readingMinutes` (`Int`), `featured` (`Boolean`), `status` (`DRAFT` | `PUBLISHED`), `publishedAt`, `createdAt`, `updatedAt`.

### 6.2. Lớp lưu trữ ảnh trừu tượng (`StorageProvider`)
- Định nghĩa interface `StorageProvider` (`savePublicFile`, `savePrivateFile`, `readFile`, `deleteFile`).
- **Mặc định cục bộ (`LocalStorageProvider`)**:
  - Ảnh công khai lưu tại `storage/uploads/{yyyy}/{mm}/{uuid}.{ext}` → phục vụ qua `GET /api/uploads/[...path]` (có kiểm tra chống path traversal, `X-Content-Type-Options: nosniff`, header cache dài hạn).
  - Ảnh giấy tờ pháp lý lưu tại `storage/private/{yyyy}/{mm}/{uuid}.{ext}` → **chỉ phục vụ qua `GET /api/admin/private-files/[...path]`** yêu cầu phiên Admin hợp lệ (chưa đăng nhập trả `401`).
- Kiểm tra phía server ở mọi endpoint upload: chỉ nhận `JPEG / PNG / WebP` (kiểm tra magic bytes thực tế, không chỉ dựa vào đuôi file), giới hạn <= 5 MB/ảnh.
- **Chiến lược upload từng ảnh & tương thích Vercel Serverless *(Quyết định kỹ thuật đề xuất)***: Không gộp cả 12 ảnh (tối đa 60 MB) vào 1 request duy nhất. Ở phía client, ảnh được nén/resize nhẹ (khi > 3,5 MB) và tải lên theo **từng file riêng lẻ** (hoặc từng batch nhỏ <= 4 MB/request) vào endpoint upload (hoặc gắn cùng phiên gửi form) để tránh tràn bộ nhớ và tương thích với giới hạn payload 4,5 MB của Vercel Serverless Functions nếu sau này deploy lên Vercel kèm `BlobStorageProvider`/`S3StorageProvider` (có cơ chế dọn file tạm chưa gắn tin nếu cần).

### 6.3. Bảo mật & Chống spam
- Mật khẩu Admin băm bằng `crypto.scryptSync` (có salt ngẫu nhiên) và so sánh bằng `crypto.timingSafeEqual` (tích hợp sẵn trong Node.js, không lỗi biên dịch trên Windows).
- Tài khoản Admin khởi tạo qua biến môi trường (`ADMIN_EMAIL`, `ADMIN_PASSWORD`) khi chạy seed; có tài liệu hướng dẫn đổi mật khẩu trước khi đưa lên mạng.
- **Bảo vệ tuyệt đối dữ liệu riêng tư**: Mọi truy vấn công khai bảng `Listing` sử dụng hàm projection `PUBLIC_LISTING_SELECT` loại bỏ hoàn toàn `privateDocImagesJson`, `ownerName`, `ownerPhone`, `ownerEmail`, `moderationNote`.
- Validate đầu vào bằng **Zod** trên tất cả API Route / Server Action; chống spam cơ bản cho `POST /api/submissions` và `POST /api/leads` bằng trường honeypot ẩn + giới hạn tần suất (in-memory rate limiter theo IP).

### 6.4. Hệ thống giao diện & Chuẩn SEO / A11y
- **Bảng màu**: Xanh Navy đậm (`#0F2437`, `#16314A`), Vàng Champagne (`#D4B075`, `#B8904D`), Nền sáng ấm (`#F8F7F4`), Bề mặt thẻ trắng (`#FFFFFF`), Chữ chính than đậm (`#18222F`), Chữ phụ (`#526275`).
- **Typography**: `Plus Jakarta Sans` & `Be Vietnam Pro` (tải qua `next/font/google`, hỗ trợ dấu tiếng Việt sắc nét).
- **Kỷ luật SEO & A11y**: Đúng 1 `<main>` mỗi trang; tiêu đề `<h1>`/`<h2>`/`<h3>` chứa text thật; không có `<img src="">`; mọi thẻ ảnh dùng `aspect-*` + `object-cover` + `overflow-hidden` ổn định (không dịch khung ảnh tạo khoảng trống xám); `generateMetadata` cho mọi trang động; `/sitemap.xml` và `/robots.txt` động (loại trừ `/admin/*` khỏi crawl).

### 6.5. Dữ liệu khởi tạo (Seed Data)
- 1 tài khoản Admin mặc định + 1 bản ghi `SiteSetting` mặc định (thương hiệu LOGEN, khu vực TP.HCM & Đồng Nai, hotline/Zalo mẫu dễ sửa trong `/admin/cai-dat`).
- 6–8 Dự án mẫu tại TP.HCM & Đồng Nai (đủ 3 trạng thái mở bán, có mặt bằng 1–3 PN, tiến độ, tiện ích, thời gian di chuyển).
- 14–16 Sản phẩm mẫu (đủ Mua bán & Cho thuê, có liên kết với dự án, trong đó có sẵn **3 tin `PENDING` do chủ nhà gửi** kèm ảnh giấy tờ mẫu để test ngay luồng duyệt tin ở `/admin/duyet-tin`, và 1 tin `SOLD` để test hiển thị đã giao dịch).
- 6 Bài viết tin tức chia đều 3 chuyên mục.
- 3 Yêu cầu tư vấn / đặt lịch mẫu trong `/admin/khach-hang`.

---

## 7. Phần để đội ngũ triển khai tự quyết (Left to the Builder)

- Cấu trúc thư mục chi tiết trong `src/` (app routes, components, lib helpers).
- Phiên bản cụ thể của Next.js (15.x / 16.x) và Tailwind CSS (v4 hoặc v3) tương thích ổn định nhất với Node 24 và Prisma 6 trên Windows.
- Bộ thư viện hỗ trợ nhẹ cho form, toast notification (Sonner), icon (Lucide), Lightbox, và Markdown rendering (ưu tiên nhẹ, an toàn chống XSS).
- Nguồn ảnh bất động sản minh họa chất lượng cao (lưu cục bộ sẵn trong `public/images/seed/` hoặc ảnh hợp lệ có fallback đẹp để trang chạy ổn định không bị vỡ ảnh kể cả khi mạng chậm).
- Tổ chức test tự động (unit test cho logic tính vay, format giá, validation, projection ẩn dữ liệu riêng tư; kiểm thử luồng end-to-end).
