<div align="center">
  <img src="src/app/icon.svg" alt="Logen Logo" width="72" height="72" />
  <h1>Logen</h1>
  <p>Website bất động sản khu vực TP.HCM và Đồng Nai: danh mục dự án, sản phẩm mua bán/cho thuê, gửi tin chính chủ và quản trị duyệt tin.</p>
  <p>
    <img src="https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
    <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/Prisma-6-2D3748?style=flat-square&logo=prisma&logoColor=white" alt="Prisma" />
    <img src="https://img.shields.io/badge/PostgreSQL-Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase PostgreSQL" />
    <img src="https://img.shields.io/badge/Vitest-3-6E9F18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest" />
    <img src="https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
  </p>
  <p>
    <a href="https://logen-bds.vercel.app">Xem bản chạy thực tế</a> · <a href="https://github.com/GNOLIAHOV/Logen_bds/issues">Báo lỗi</a>
  </p>
</div>

---

## Mục lục

- [Giao diện](#giao-diện)
- [Tính năng](#tính-năng)
- [Công nghệ](#công-nghệ)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Cài đặt và chạy cục bộ](#cài-đặt-và-chạy-cục-bộ)
- [Biến môi trường](#biến-môi-trường)
- [Lệnh thường dùng và kiểm thử](#lệnh-thường-dùng-và-kiểm-thử)
- [Triển khai](#triển-khai)

## Giao diện

![Trang chủ Logen](docs/screenshots/home.png)

| Danh mục dự án | Sản phẩm mua bán & cho thuê |
| :---: | :---: |
| ![Danh mục dự án Logen](docs/screenshots/projects.png) | ![Danh mục sản phẩm Logen](docs/screenshots/listings.png) |

## Tính năng

### Khách hàng
- Tìm kiếm nhanh theo tab (`Dự án`, `Sản phẩm`, `Dịch vụ pháp lý`) ngay trên trang chủ (`/`).
- Lọc danh mục dự án (`/du-an`) theo trạng thái, khu vực, loại hình, mức giá; xem mặt bằng, tiến độ và bản đồ vị trí trên trang chi tiết.
- Lọc sản phẩm mua bán/cho thuê (`/san-pham`) theo nhu cầu, khu vực, diện tích, khoảng giá; chuyển đổi dạng lưới và danh sách.
- Lưu tin yêu thích và so sánh tối đa 3 sản phẩm cạnh nhau (`/so-sanh`).
- Tra cứu hồ sơ giấy tờ pháp lý theo từng tình huống giao dịch và ước tính khoản vay (`/dich-vu`).
- Đọc bài viết thị trường, kinh nghiệm mua thuê (`/tin-tuc`), gửi yêu cầu tư vấn/đặt lịch xem (`/lien-he`) và xem chính sách bảo mật (`/chinh-sach-bao-mat`).

### Chủ nhà gửi tin
- Đăng tin bán/cho thuê không cần tạo tài khoản tại `/dang-tin`, kèm tải lên ảnh tài sản công khai và ảnh giấy tờ pháp lý riêng tư.
- Nhận mã hồ sơ và liên kết tra cứu có thời hạn 30 ngày để xem trạng thái duyệt, đọc ghi chú phản hồi và tự bổ sung lại tại `/tra-cuu-tin`.

### Quản trị (`/admin`)
- Một tài khoản quản trị duy nhất theo dõi số liệu tổng quan (`tin chờ duyệt`, `khách liên hệ mới`, `sản phẩm đang mở`, `dự án đang mở bán`).
- Kiểm duyệt tin chủ nhà (`/admin/duyet-tin`), xem ảnh giấy tờ pháp lý từ kho riêng tư, đánh dấu lỗi theo checklist, yêu cầu bổ sung hoặc duyệt đăng công khai.
- Thêm/sửa/xóa dự án (form 4 tab tại `/admin/du-an`), sản phẩm (`/admin/san-pham`), bài viết (`/admin/tin-tuc`) và cập nhật trạng thái khách liên hệ (`/admin/khach-hang`).
- Cài đặt thông tin thương hiệu, đổi mật khẩu và đổi email đăng nhập bằng xác minh OTP 2 bước qua Gmail SMTP, Resend hoặc SMTP tùy chỉnh (`/admin/cai-dat`).

### Bảo mật & SEO
- Phiên quản trị ký HMAC kèm `sessionVersion` trong cơ sở dữ liệu (thu hồi ngay khi đăng xuất hoặc đổi mật khẩu).
- Khóa OTP nguyên tử sau 5 lần nhập sai; chuẩn hóa phản hồi trung tính ở luồng quên mật khẩu.
- Kiểm tra định dạng ảnh bằng magic bytes (JPEG, PNG, WebP), đổi tên UUID và ép MIME an toàn khi phục vụ tệp.
- Kiểm tra cùng nguồn gốc (CSRF), giới hạn kích thước JSON/upload, giới hạn tốc độ request và security headers (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).
- Hỗ trợ `/llms.txt`, thương lượng nội dung `Accept: text/markdown`, dữ liệu cấu trúc JSON-LD (`RealEstateAgent` / `Organization`), `sitemap.xml` và `robots.txt`.

## Công nghệ

| Thành phần | Công nghệ |
| :--- | :--- |
| Framework | Next.js 15 (App Router), React 19 |
| Ngôn ngữ | TypeScript 5 |
| Giao diện | Tailwind CSS v4, Lucide Icons, Sonner |
| Cơ sở dữ liệu | Prisma ORM 6, PostgreSQL (Supabase) |
| Lưu trữ tệp | Supabase Storage (hoặc lưu cục bộ trong `storage/` khi phát triển) |
| Xác thực dữ liệu | Zod |
| Email OTP & thông báo | Nodemailer (Gmail SMTP / SMTP), Resend API, Webhook |
| Kiểm thử | Vitest 3 |
| Triển khai | Vercel |

## Cấu trúc thư mục

```text
docs/screenshots/   Ảnh chụp giao diện dùng trong README
prisma/             Schema cơ sở dữ liệu và dữ liệu mẫu (seed)
public/             Logo và hình ảnh tĩnh
scripts/            Script khởi chạy bản production
src/app/(public)/   Các trang khách hàng (trang chủ, dự án, sản phẩm, dịch vụ, tin tức, đăng tin...)
src/app/admin/      Trang đăng nhập và khu vực quản trị
src/app/api/        API công khai, upload tệp, quản trị, OTP và Markdown cho agent
src/components/     Component giao diện dùng chung, trang khách và trang quản trị
src/lib/            Tầng logic dùng chung (auth, OTP, storage, filter, format, validation)
tests/              Bộ unit và integration test (Vitest)
```

## Cài đặt và chạy cục bộ

### Yêu cầu
- Node.js `>= 20`
- npm
- PostgreSQL (hoặc SQLite cục bộ khi chạy thử nhanh)

### Các bước cài đặt

1. Tải mã nguồn về máy:
   ```bash
   git clone https://github.com/GNOLIAHOV/Logen_bds.git
   cd Logen_bds
   ```

2. Cài đặt thư viện:
   ```bash
   npm install
   ```

3. Tạo file biến môi trường từ mẫu và điền thông tin:
   ```bash
   cp .env.example .env
   ```

4. Đồng bộ schema và tạo dữ liệu mẫu:
   ```bash
   npm run db:push
   npm run db:seed
   ```

5. Chạy server phát triển tại `http://localhost:3000`:
   ```bash
   npm run dev
   ```

## Biến môi trường

Xem đầy đủ danh sách và chú thích trong [`.env.example`](.env.example).

| Biến | Bắt buộc | Mô tả |
| :--- | :---: | :--- |
| `DATABASE_URL` | Có | Chuỗi kết nối PostgreSQL (hoặc `file:./dev.db` khi dùng SQLite cục bộ) |
| `DIRECT_URL` | Khi dùng pooler | Chuỗi kết nối trực tiếp để chạy `prisma db push` / migration |
| `SESSION_SECRET` | Có | Chuỗi bí mật ngẫu nhiên (`>= 32` ký tự) dùng ký session và token tra cứu |
| `ADMIN_EMAIL` | Khi seed | Email tài khoản quản trị mặc định |
| `ADMIN_PASSWORD` | Khi seed | Mật khẩu tài khoản quản trị mặc định |
| `NEXT_PUBLIC_SITE_URL` | Khuyến nghị | URL gốc của website (dùng cho canonical, sitemap, JSON-LD) |
| `SUPABASE_URL` | Khi dùng Supabase | URL dự án Supabase cho kho lưu ảnh |
| `SUPABASE_SERVICE_ROLE_KEY` | Khi dùng Supabase | Secret key đọc/ghi bucket public và private trên Supabase Storage |
| `GMAIL_USER` / `GMAIL_APP_PASSWORD` | Tùy chọn | Gửi OTP và email thông báo kiểm duyệt qua Gmail SMTP (App Password 16 ký tự) |
| `RESEND_API_KEY` | Tùy chọn | Gửi email qua Resend API thay thế Gmail SMTP |
| `OTP_LOCAL_PREVIEW` | Chỉ local | Đặt `"true"` khi chạy ở máy chưa cấu hình SMTP (tự động bị chặn ở production) |

## Lệnh thường dùng và kiểm thử

| Lệnh | Công dụng |
| :--- | :--- |
| `npm run dev` | Chạy môi trường phát triển với Turbopack |
| `npm run build` | Sinh Prisma Client và build bản production |
| `npm start` | Chạy bản production qua `scripts/start-prod.mjs` |
| `npx tsc --noEmit` | Kiểm tra kiểu tĩnh TypeScript |
| `npm run lint` | Kiểm tra ESLint |
| `npm test` | Chạy toàn bộ test Vitest |
| `npm run db:push` | Đẩy thay đổi schema Prisma lên database |
| `npm run db:seed` | Nạp dữ liệu mẫu ban đầu |

> Lưu ý: `npm test` đọc cấu hình riêng từ `.env.test` (bắt buộc khai báo `?schema=logen_test` hoặc `?schema=test` nếu kết nối Postgres từ xa) để đảm bảo bộ test không ghi đè dữ liệu thật.

## Triển khai

Dự án hiện triển khai trên **Vercel**, kết nối **Supabase PostgreSQL** (lưu dữ liệu) và **Supabase Storage** (2 bucket riêng biệt cho ảnh tài sản công khai và ảnh giấy tờ pháp lý).

Tác giả: [@GNOLIAHOV](https://github.com/GNOLIAHOV)
