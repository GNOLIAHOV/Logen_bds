# Quy chuẩn riêng dự án LOGEN (Project Rules)

Dự án **LOGEN** tuân thủ đầy đủ bộ quy chuẩn toàn cầu tại `~/.gemini/config/rules/web-standards.md` cùng các quy ước cụ thể sau của mã nguồn này:

- **Hệ token màu duy nhất**: Khai báo tại `src/app/globals.css` (`--navy-*`, `--gold-*`, `--surface-bg|card|muted|slate`, `--ink-900|700|600|400`, `--border-subtle`, `--success-*`, `--warning-*`, `--danger-*`).
- **Phạm vi nghiệp vụ**: Khách công khai không tạo tài khoản; hệ thống chỉ có 1 Admin duy nhất duyệt tin gửi, quản lý dự án, sản phẩm, tin tức, khách liên hệ và cài đặt.
- **Bảo mật dữ liệu & API LOGEN**:
  - Truy vấn công khai luôn dùng `PUBLIC_LISTING_SELECT` (`src/lib/listing-select.ts`).
  - Đường dẫn `next` sau đăng nhập Admin luôn qua `sanitizeAdminNextPath` (`src/lib/constants.ts`).
  - Mọi API ghi/sửa dùng `isSameOriginRequest` + `readJsonBodyWithLimit` (`src/lib/request-guard.ts`).
- **Lệnh kiểm tra bắt buộc trước khi kết thúc**:
  1. `npx tsc --noEmit`
  2. `npm run lint`
  3. `npm test`
  4. `node "C:\Users\ACER\.gemini\config\plugins\hallmark\skills\hallmark\scripts\sloplint.mjs" src`
  5. `gitleaks detect --source . --no-banner --redact`
  6. `npm run build`

## Nhật ký riêng dự án LOGEN

- **2026-12-09**: Chuẩn hóa giao diện editorial trên toàn bộ trang công khai, tách `ProjectFormModal`/`ProjectSubEditors` 4 tab, vá bảo mật 3 lớp và nâng bộ test lên 60 test cases.
- **2026-12-12**: Tách môi trường chạy `npm test` sang `.env.test` dùng schema `logen_test` (chặn cứng chạy nhầm lên `public` trong `vitest.config.ts`).
