import { z } from "zod";

export const VN_PHONE_REGEX = /^(0|\+84)[0-9]{8,10}$/;

export const safePublicImageSchema = z
  .string()
  .trim()
  .min(1, "Đường dẫn ảnh không hợp lệ.")
  .max(300, "Đường dẫn ảnh quá dài.")
  .refine(
    (v) =>
      (v.startsWith("/api/uploads/") || v.startsWith("/images/")) &&
      !v.includes("..") &&
      !v.includes("\\") &&
      !/\s/.test(v),
    "Chỉ chấp nhận đường dẫn ảnh được tải lên hoặc ảnh mẫu của hệ thống.",
  );

export const safePrivateDocKeySchema = z
  .string()
  .trim()
  .min(1, "Mã tệp giấy tờ không hợp lệ.")
  .max(200, "Mã tệp giấy tờ quá dài.")
  .refine(
    (v) => /^[a-zA-Z0-9._-]+(\/[a-zA-Z0-9._-]+)*$/.test(v) && !v.includes(".."),
    "Mã tệp giấy tờ không hợp lệ.",
  );

export const safeHttpsUrlSchema = z
  .string()
  .trim()
  .min(8, "Đường dẫn chưa hợp lệ.")
  .max(200, "Đường dẫn quá dài.")
  .refine((v) => {
    try {
      const parsed = new URL(v);
      return parsed.protocol === "https:";
    } catch {
      return false;
    }
  }, "Đường dẫn Zalo phải bắt đầu bằng https://.");

function cleanPhone(val: string): string {
  return val.replace(/[\s.-]/g, "");
}

const optionalNumberOrNull = z.preprocess(
  (v) => (v === "" || v === undefined || v === null ? null : Number(v)),
  z.number().finite().nonnegative().nullable(),
);

const optionalIntOrNull = z.preprocess(
  (v) => (v === "" || v === undefined || v === null ? null : Number(v)),
  z.number().int().min(0).max(50).nullable(),
);

export const ownerSubmissionSchema = z.object({
  transactionType: z.enum(["BUY", "RENT"]),
  propertyType: z.string().trim().min(2, "Vui lòng chọn loại bất động sản."),
  region: z.string().trim().min(2, "Vui lòng chọn khu vực."),
  district: z.string().trim().min(2, "Vui lòng nhập quận/huyện."),
  address: z.string().trim().min(4, "Vui lòng nhập địa chỉ tài sản."),
  areaSqm: z.coerce.number().finite().positive("Diện tích phải lớn hơn 0.").max(100000),
  bedrooms: optionalIntOrNull.optional(),
  bathrooms: optionalIntOrNull.optional(),
  orientation: z.string().trim().max(50).optional().default(""),
  priceMillion: optionalNumberOrNull.optional(),
  title: z.string().trim().max(160).optional().default(""),
  legalStatus: z.string().trim().min(2, "Vui lòng chọn tình trạng pháp lý."),
  description: z.string().trim().max(4000).optional().default(""),
  images: z.array(safePublicImageSchema).max(8, "Tối đa 8 ảnh bất động sản.").default([]),
  privateDocImages: z
    .array(safePrivateDocKeySchema)
    .max(4, "Tối đa 4 ảnh giấy tờ pháp lý.")
    .default([]),
  ownerName: z.string().trim().min(2, "Vui lòng nhập họ tên người liên hệ.").max(100),
  ownerPhone: z
    .string()
    .trim()
    .transform(cleanPhone)
    .refine((v) => VN_PHONE_REGEX.test(v), "Số điện thoại Việt Nam chưa đúng định dạng."),
  ownerEmail: z
    .string()
    .trim()
    .email("Email chưa đúng định dạng.")
    .optional()
    .or(z.literal("")),
  consent: z.literal(true, {
    errorMap: () => ({ message: "Bạn cần xác nhận thông tin và đồng ý quy trình kiểm duyệt." }),
  }),
  website: z.string().max(0, "Invalid submission").optional().default(""),
});

export const leadCreateSchema = z.object({
  type: z.enum(["CONSULTATION", "VIEWING", "LEGAL"]).default("CONSULTATION"),
  topic: z.string().trim().min(2, "Vui lòng chọn nhu cầu tư vấn.").max(120),
  fullName: z.string().trim().min(2, "Vui lòng nhập họ tên của bạn.").max(100),
  phone: z
    .string()
    .trim()
    .transform(cleanPhone)
    .refine((v) => VN_PHONE_REGEX.test(v), "Số điện thoại Việt Nam chưa đúng định dạng."),
  email: z
    .string()
    .trim()
    .email("Email chưa đúng định dạng.")
    .optional()
    .or(z.literal("")),
  message: z.string().trim().max(2000).optional().default(""),
  preferredDate: z.string().trim().max(80).optional().default(""),
  sourcePath: z.string().trim().max(200).optional().default("/lien-he"),
  projectId: z.string().trim().optional().nullable(),
  listingId: z.string().trim().optional().nullable(),
  consent: z.literal(true, {
    errorMap: () => ({ message: "Bạn cần đồng ý để được liên hệ hỗ trợ." }),
  }),
  website: z.string().max(0, "Invalid submission").optional().default(""),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Email không hợp lệ."),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự."),
});

export const adminPasswordOtpRequestSchema = z.object({
  email: z.string().trim().email("Vui lòng nhập email quản trị hợp lệ."),
  currentPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại."),
});

export const adminPasswordChangeSchema = z.object({
  email: z.string().trim().email("Vui lòng nhập email quản trị hợp lệ."),
  currentPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại."),
  newPassword: z.string().min(8, "Mật khẩu mới cần ít nhất 8 ký tự."),
  otpCode: z.string().trim().regex(/^\d{6}$/, "Mã OTP phải gồm đúng 6 chữ số."),
  challengeId: z.string().trim().optional(),
});

export const adminEmailOtpRequestSchema = z.object({
  newEmail: z.string().trim().email("Vui lòng nhập địa chỉ email mới hợp lệ."),
  currentPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại."),
});

export const adminEmailChangeSchema = z.object({
  newEmail: z.string().trim().email("Vui lòng nhập địa chỉ email mới hợp lệ."),
  currentPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại."),
  otpCode: z.string().trim().regex(/^\d{6}$/, "Mã OTP phải gồm đúng 6 chữ số."),
  challengeId: z.string().trim().optional(),
});

export const adminForgotPasswordRequestSchema = z.object({
  email: z.string().trim().email("Vui lòng nhập email quản trị hợp lệ."),
});

export const adminForgotPasswordVerifySchema = z.object({
  email: z.string().trim().email("Vui lòng nhập email quản trị hợp lệ."),
  otpCode: z.string().trim().regex(/^\d{6}$/, "Mã OTP phải gồm đúng 6 chữ số."),
  newPassword: z.string().min(8, "Mật khẩu mới cần ít nhất 8 ký tự."),
  challengeId: z.string().trim().optional(),
});

export const adminListingSchema = z.object({
  title: z.string().trim().min(4, "Tiêu đề tối thiểu 4 ký tự.").max(180),
  slug: z.string().trim().optional(),
  transactionType: z.enum(["BUY", "RENT"]),
  propertyType: z.string().trim().min(2),
  region: z.string().trim().min(2),
  district: z.string().trim().min(2),
  address: z.string().trim().min(2),
  priceMillion: optionalNumberOrNull.optional(),
  areaSqm: z.coerce.number().finite().positive(),
  bedrooms: optionalIntOrNull.optional(),
  bathrooms: optionalIntOrNull.optional(),
  orientation: z.string().trim().optional().default(""),
  legalStatus: z.string().trim().min(2),
  description: z.string().trim().optional().default(""),
  images: z.array(safePublicImageSchema).max(12).default([]),
  privateDocImages: z.array(safePrivateDocKeySchema).max(8).default([]),
  status: z.enum([
    "DRAFT",
    "PENDING",
    "NEEDS_INFO",
    "PUBLISHED",
    "SOLD",
    "RENTED",
    "REJECTED",
    "HIDDEN",
  ]),
  ownerName: z.string().trim().optional().default(""),
  ownerPhone: z.string().trim().optional().default(""),
  ownerEmail: z.string().trim().optional().default(""),
  moderationNote: z.string().trim().optional().default(""),
  moderationIssues: z.array(z.string().trim().min(1)).max(10).optional(),
  featured: z.boolean().optional().default(false),
  projectId: z.string().trim().optional().nullable(),
});

export const adminListingPatchSchema = adminListingSchema.partial();

export const submissionLookupSchema = z
  .object({
    submissionCode: z.string().trim().min(4, "Vui lòng nhập mã hồ sơ.").max(40),
    ownerPhone: z.string().trim().optional().default(""),
    token: z.string().trim().optional().default(""),
  })
  .refine((d) => Boolean(d.ownerPhone.trim() || d.token.trim()), {
    message: "Vui lòng nhập số điện thoại đã đăng ký.",
    path: ["ownerPhone"],
  });

export const ownerResubmitSchema = z.object({
  submissionCode: z.string().trim().min(4, "Mã hồ sơ không hợp lệ.").max(40),
  token: z.string().trim().min(8, "Thiếu mã xác thực phiên tra cứu.").max(64),
  transactionType: z.enum(["BUY", "RENT"]),
  propertyType: z.string().trim().min(2, "Vui lòng chọn loại bất động sản."),
  region: z.string().trim().min(2, "Vui lòng chọn khu vực."),
  district: z.string().trim().min(2, "Vui lòng nhập quận/huyện."),
  address: z.string().trim().min(4, "Vui lòng nhập địa chỉ tài sản."),
  areaSqm: z.coerce.number().finite().positive("Diện tích phải lớn hơn 0.").max(100000),
  bedrooms: optionalIntOrNull.optional(),
  bathrooms: optionalIntOrNull.optional(),
  orientation: z.string().trim().max(50).optional().default(""),
  priceMillion: optionalNumberOrNull.optional(),
  title: z.string().trim().max(160).optional().default(""),
  legalStatus: z.string().trim().min(2, "Vui lòng chọn tình trạng pháp lý."),
  description: z.string().trim().max(4000).optional().default(""),
  images: z.array(safePublicImageSchema).max(8, "Tối đa 8 ảnh bất động sản.").default([]),
  privateDocImages: z
    .array(safePrivateDocKeySchema)
    .max(4, "Tối đa 4 ảnh giấy tờ pháp lý.")
    .default([]),
  ownerName: z.string().trim().min(2, "Vui lòng nhập họ tên người liên hệ.").max(100),
  ownerEmail: z
    .string()
    .trim()
    .email("Email chưa đúng định dạng.")
    .optional()
    .or(z.literal("")),
});

export const adminProjectSchema = z.object({
  name: z.string().trim().min(2, "Tên dự án tối thiểu 2 ký tự."),
  slug: z.string().trim().optional(),
  code: z.string().trim().optional(),
  status: z.enum(["OPENING", "UPCOMING", "HANDED_OVER"]),
  region: z.string().trim().min(2),
  district: z.string().trim().min(2),
  address: z.string().trim().min(2),
  propertyType: z.string().trim().min(2),
  priceFromMillion: optionalNumberOrNull.optional(),
  priceLabel: z.string().trim().min(2),
  areaScale: z.string().trim().min(2),
  legalStatus: z.string().trim().min(2),
  handoverTime: z.string().trim().min(2),
  summary: z.string().trim().min(5),
  description: z.string().trim().min(5),
  highlights: z.array(z.string()).default([]),
  amenities: z.array(z.string()).default([]),
  commuteTimes: z
    .array(z.object({ destination: z.string(), duration: z.string() }))
    .default([]),
  mapQuery: z.string().trim().default(""),
  latitude: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? null : Number(v)),
    z.number().finite().min(-90).max(90).nullable().optional(),
  ),
  longitude: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? null : Number(v)),
    z.number().finite().min(-180).max(180).nullable().optional(),
  ),
  floorplans: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        bedrooms: z.number().int().min(0),
        areaSqm: z.number().positive(),
        priceHint: z.string(),
        image: safePublicImageSchema.or(z.literal("")),
        notes: z.string().optional().default(""),
      }),
    )
    .default([]),
  timeline: z
    .array(
      z.object({
        phase: z.string(),
        title: z.string(),
        status: z.enum(["DONE", "IN_PROGRESS", "UPCOMING"]),
        detail: z.string(),
      }),
    )
    .default([]),
  images: z.array(safePublicImageSchema).default([]),
  featured: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
});

export const adminArticleSchema = z.object({
  title: z.string().trim().min(4, "Tiêu đề tối thiểu 4 ký tự."),
  slug: z.string().trim().optional(),
  category: z.enum(["THI_TRUONG", "PHAP_LY", "KINH_NGHIEM"]),
  excerpt: z.string().trim().min(10, "Tóm tắt tối thiểu 10 ký tự."),
  content: z.string().trim().min(20, "Nội dung tối thiểu 20 ký tự."),
  coverImage: safePublicImageSchema,
  readingMinutes: z.coerce.number().int().min(1).max(60).default(4),
  featured: z.boolean().default(false),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("PUBLISHED"),
});

export const siteSettingsSchema = z.object({
  brandName: z.string().trim().min(2).max(40),
  tagline: z.string().trim().min(4).max(160),
  hotline: z.string().trim().min(6).max(30),
  zaloPhone: z.string().trim().min(6).max(30),
  zaloUrl: safeHttpsUrlSchema,
  contactEmail: z.string().trim().email(),
  officeAddress: z.string().trim().min(4).max(250),
  workingHours: z.string().trim().min(4).max(120),
  regions: z.array(z.string().trim().min(2)).min(1, "Cần ít nhất 1 khu vực hoạt động."),
  heroHeadline: z.string().trim().min(4).max(120),
  heroSubtitle: z.string().trim().min(10).max(260),
});
