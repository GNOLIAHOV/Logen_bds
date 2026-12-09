# Quy chuẩn phát triển Website LOGEN (Project Rules)

File này là chuẩn bắt buộc khi thiết kế, viết mã, chỉnh sửa và kiểm tra mọi tính năng trên dự án **LOGEN**. Mọi cập nhật kinh nghiệm mới của chủ dự án được ghi thêm vào mục **6. Nhật ký cập nhật & Rút kinh nghiệm** ở cuối file.

---

## 1. Giao diện, Màu sắc & Bố cục đồng nhất

- **Hệ màu duy nhất** từ `src/app/globals.css`:
  - Nền & thẻ: `--surface-bg`, `--surface-card`, `--surface-muted`, `--surface-slate`.
  - Chữ: `--ink-900`, `--ink-700`, `--ink-600`, `--ink-400`.
  - Nhấn: `--navy-950`, `--navy-900`, `--navy-800`, `--navy-700`, `--gold-600`, `--gold-500`, `--gold-400`, `--gold-100`.
  - Trạng thái: `--success-700`/`--success-100`, `--warning-700`/`--warning-100`, `--danger-700`/`--danger-100`.
- **Cấm dùng**: `bg-white`, biến CSS không tồn tại (`--ink-500`…), lớp màu cứng (`red-500`, hex rời trong JSX), ghép `border` chung với `shadow-xl`/`shadow-2xl`, thanh trang trí eyebrow (`h-0.5 w-7`) hay nhãn `uppercase tracking-*` ở cỡ 12–14px.
- **Ngôn ngữ tạo hình thống nhất**:
  - Bo góc `rounded-2xl` (thẻ con) và `rounded-3xl` (khối lớn), nền tối phẳng `bg-[var(--navy-950)]` hoặc sáng `bg-[var(--surface-card)]`.
  - Tiêu đề mở đầu dùng 2 tông màu (navy + vàng đồng), kèm tối đa 1 câu dẫn ngắn.
- **Responsive bắt buộc**:
  - Kiểm tra cả Desktop (`1440×900`) và Mobile (`390×844`).
  - Tràn ngang = `0` (`scrollWidth <= innerWidth`), các nút bấm ngắn hoặc có `whitespace-nowrap`, modal/drawer dùng Portal `z-[70]` cao hơn thanh header mobile.
  - Ảnh tải lên hoặc ảnh tĩnh đều nén chuẩn WebP, kích thước gọn, không lỗi vỡ khung hay `naturalWidth === 0`.

---

## 2. Câu chữ đơn giản, Ít chữ & Không dấu vết "AI"

- **Nguyên tắc viết chữ**: Ngắn, rõ việc, dễ hiểu với người đi mua/thuê nhà và người quản lý. Không viết đoạn văn dài lê thê.
- **Định mức hiển thị**:
  - Tiêu đề chính (`h1`): ≤ 9 từ.
  - Câu mô tả dưới tiêu đề: 1 câu ngắn, ≤ 15 từ.
  - Thẻ danh mục/quy trình: tối đa 1–2 dòng ngắn, đi thẳng vào thông tin thật (giá, diện tích, pháp lý, bước làm).
- **Từ & ký tự cấm trong giao diện tiếng Việt**:
  - Cấm văn mẫu AI: *"nâng tầm"*, *"đẳng cấp"*, *"giải pháp toàn diện"*, *"tối ưu hóa"*, *"khám phá"*, *"đồng hành"*, *"trải nghiệm liền mạch"*, *"kiến tạo"*.
  - Cấm giải thích dư thừa kiểu *"Không cần tài khoản"* hay nhãn dịch máy kiểu *"Bàn hồ sơ giao dịch"*.
  - Cấm trộn tiếng Anh vào nút/nhãn tiếng Việt (`copy`, `link`, `tick`, `layout` → dùng `sao chép`, `liên kết`, `chọn`, `mặt bằng`).
  - Cấm dấu gạch ngang dài `—`, `–`, icon `ArrowRight`, và 3 chấm ASCII `...` (dùng `…` khi cần).
  - Soát kỹ lỗi chính tả và dấu tiếng Việt trước khi giao.

---

## 3. Kiến trúc Code, Chống thừa thãi & Dễ mở rộng

- **Chỉ làm đúng tính năng thực sự dùng**:
  - Khách không cần tạo tài khoản.
  - Trang quản trị chỉ có 1 Admin duy nhất duyệt tin, quản lý dự án/sản phẩm/tin tức/khách liên hệ và cài đặt hệ thống; không tự bịa thêm role, trang phụ hay widget không có tác dụng thật.
- **Không lặp code & không phình component**:
  - Logic xử lý dữ liệu (đổi đơn vị giá, tách tọa độ, chuẩn hóa URL, format ngày/giá) phải đưa vào `src/lib/*` và viết unit test.
  - Trường nhập liệu lặp lại (giá `Triệu`/`Tỷ`, form OTP, trường BĐS) tách thành component dùng chung trong `src/components/*`.
  - Tránh file JSX phình quá lớn (>400 dòng trộn cả state, validation và nhiều tab); tách sub-component rõ trách nhiệm để thêm tính năng mới mà **không phải sửa hay viết lại code cũ**.
- **Hiệu năng & sạch sẽ**:
  - Thanh tìm kiếm lọc danh sách phải debounce (`~300ms`) trước khi gọi `router.replace`.
  - Không để biến, hàm export, hoặc file ảnh upload rác không còn tham chiếu.

---

## 4. Bảo mật 3 lớp (Bắt buộc với mọi thay đổi API / Auth / Upload)

- **Lớp 1 — Bí mật & Thư viện**:
  - Tuyệt đối không commit mật khẩu, API key, secret (kiểm tra bằng `gitleaks`).
  - Không dùng `OTP_LOCAL_PREVIEW=true` ở môi trường `production` (luôn chặn cứng khi `NODE_ENV === "production"`).
- **Lớp 2 — Xác thực, Phiên đăng nhập & Chống chuyển hướng / CSRF**:
  - Đường dẫn chuyển hướng sau đăng nhập (`next`) phải qua `sanitizeAdminNextPath` (chỉ nhận path nội bộ `/admin...`, chặn `http://`, `//`, `\`).
  - Đăng xuất Admin phải kiểm tra cùng nguồn gốc (`isSameOriginRequest`) và tăng `sessionVersion` để hủy token cũ trên máy chủ.
  - Cookie đọc qua `decodeURIComponent` phải bọc `try/catch` để cookie lỗi trả `401`, không crash `500`.
  - Mọi API ghi/sửa (`POST`, `PATCH`, `DELETE`) ở cả public và admin đều kiểm tra `isSameOriginRequest` (kể cả `Referer`/`Sec-Fetch-Site`), giới hạn kích thước JSON bằng `readJsonBodyWithLimit`, validate chặt bằng Zod và chặn rate-limit phù hợp.
- **Lớp 3 — Dữ liệu riêng tư, Upload & Giao diện**:
  - Dữ liệu công khai (`/san-pham`, `/api/listings/*`) luôn dùng `PUBLIC_LISTING_SELECT`, tuyệt đối không lộ `ownerName`, `ownerPhone`, `ownerEmail`, `privateDocImagesJson`.
  - File upload kiểm tra magic bytes (chỉ JPEG/PNG/WebP), đặt tên UUID, kiểm tra path traversal (`path.resolve` theo thư mục gốc) và gắn `X-Content-Type-Options: nosniff`.
  - Link ngoài mở tab mới (`target="_blank"`) luôn có `rel="noopener noreferrer"`. Không render HTML thô bằng `dangerouslySetInnerHTML`.

---

## 5. Quy trình kiểm tra bắt buộc trước khi kết thúc

1. Chạy `npx tsc --noEmit` (0 lỗi).
2. Chạy `npm run lint` (0 lỗi, 0 cảnh báo).
3. Chạy `npm test` (tất cả unit/integration tests đều xanh).
4. Chạy `sloplint.mjs src` (0 FAIL, 0 WARN).
5. Chạy `npm run build` (build production thành công).
6. Kiểm tra trực tiếp trên trình duyệt Desktop (`1440×900`) & Mobile (`390×844`) không lỗi console/API/tràn ngang, và giữ server chạy nếu người dùng đang xem.

---

## 6. Nhật ký cập nhật & Rút kinh nghiệm

*(Chủ dự án hoặc agent bổ sung các quy tắc mới tại đây để áp dụng lâu dài cho mọi lần sửa sau)*

- **2026-12-09**: Rút kinh nghiệm từ đợt rà soát toàn site — chuẩn hóa đồng nhất toàn bộ trang công khai theo bố cục editorial gọn chữ, tách form dùng chung, vá Open Redirect/OTP/Logout/CSRF và giới hạn kích thước payload API Admin.
