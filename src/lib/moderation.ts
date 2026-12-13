import { createHmac, timingSafeEqual } from "crypto";

export interface ModerationIssueOption {
  id: string;
  shortLabel: string;
  label: string;
}

export const MODERATION_ISSUES: readonly ModerationIssueOption[] = [
  {
    id: "MISSING_REAL_PHOTOS",
    shortLabel: "Thiếu ảnh chụp thực tế",
    label: "Thiếu ảnh chụp thực tế rõ nét (cần tối thiểu mặt tiền/phòng chính, bếp và đường trước nhà)",
  },
  {
    id: "MISSING_LEGAL_DOCS",
    shortLabel: "Thiếu ảnh sổ hồng / HĐMB",
    label: "Thiếu ảnh giấy tờ pháp lý (Sổ hồng/Sổ đỏ hoặc HĐMB) để đối chiếu",
  },
  {
    id: "UNCLEAR_ADDRESS",
    shortLabel: "Địa chỉ, số nhà chưa rõ",
    label: "Địa chỉ cụ thể, số nhà, tòa nhà hoặc phân khu chưa rõ ràng",
  },
  {
    id: "PRICE_AREA_MISMATCH",
    shortLabel: "Giá hoặc diện tích chưa khớp",
    label: "Mức giá, diện tích hoặc số phòng ngủ/WC chưa khớp với thực tế hoặc giấy tờ",
  },
  {
    id: "INCOMPLETE_DESCRIPTION",
    shortLabel: "Mô tả thiếu cọc / nội thất",
    label: "Mô tả hiện trạng còn sơ sài (chưa nêu rõ nội thất, tiền cọc hoặc điều kiện giao dịch)",
  },
  {
    id: "UNVERIFIED_OWNER",
    shortLabel: "Chưa liên hệ được chủ nhà",
    label: "Chưa liên hệ xác minh được với chính chủ qua số điện thoại đăng ký",
  },
  {
    id: "WRONG_CATEGORY",
    shortLabel: "Sai loại tin / nhu cầu",
    label: "Nhầm nhu cầu (Mua bán / Cho thuê) hoặc nhầm loại bất động sản",
  },
];

export const MODERATION_ISSUE_LABELS: Record<string, string> = Object.fromEntries(
  MODERATION_ISSUES.map((item) => [item.id, item.label]),
);

const DEFAULT_DEV_SECRET = "logen-local-dev-secret-change-me-32chars-min";

function getSecret(override?: string): string {
  if (override) return override;
  const envSecret = process.env.SESSION_SECRET?.trim() || "";
  if (process.env.NODE_ENV === "production") {
    if (
      !envSecret ||
      envSecret.length < 32 ||
      envSecret === DEFAULT_DEV_SECRET ||
      envSecret.startsWith("replace-with-")
    ) {
      throw new Error(
        "SESSION_SECRET must be configured with a random string (>= 32 chars) in production.",
      );
    }
    return envSecret;
  }
  return envSecret || DEFAULT_DEV_SECRET;
}

export function normalizeVnPhone(raw: string): string {
  const cleaned = raw.replace(/[\s.-]/g, "");
  if (cleaned.startsWith("+84")) {
    return `0${cleaned.slice(3)}`;
  }
  return cleaned;
}

export const SUBMISSION_TOKEN_TTL_MS = 30 * 24 * 60 * 60_000;

export function signSubmissionToken(
  submissionCode: string,
  ownerPhone: string,
  secretOverride?: string,
  ttlMs = SUBMISSION_TOKEN_TTL_MS,
): string {
  const expSec = Math.max(0, Math.floor((Date.now() + ttlMs) / 1000));
  const expHex = expSec.toString(16);
  const payload = `track:${submissionCode.trim().toUpperCase()}:${normalizeVnPhone(ownerPhone)}:${expHex}`;
  const sig = createHmac("sha256", getSecret(secretOverride))
    .update(payload)
    .digest("hex")
    .slice(0, 24);
  return `${expHex}.${sig}`;
}

export function verifySubmissionToken(
  submissionCode: string,
  ownerPhone: string,
  token: string,
  secretOverride?: string,
): boolean {
  if (!submissionCode.trim() || !ownerPhone.trim() || !token.trim()) {
    return false;
  }
  const parts = token.trim().toLowerCase().split(".");
  if (parts.length !== 2) return false;
  const [expHex, actualSig] = parts;
  if (!/^[0-9a-f]{1,16}$/.test(expHex) || !/^[0-9a-f]{24}$/.test(actualSig)) {
    return false;
  }
  const expSec = Number.parseInt(expHex, 16);
  if (!Number.isFinite(expSec) || expSec < Math.floor(Date.now() / 1000)) {
    return false;
  }
  const payload = `track:${submissionCode.trim().toUpperCase()}:${normalizeVnPhone(ownerPhone)}:${expHex}`;
  const expectedSig = createHmac("sha256", getSecret(secretOverride))
    .update(payload)
    .digest("hex")
    .slice(0, 24);
  const a = Buffer.from(expectedSig, "utf8");
  const b = Buffer.from(actualSig, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function buildTrackingPath(submissionCode: string, token: string): string {
  return `/tra-cuu-tin?ma=${encodeURIComponent(submissionCode)}&token=${encodeURIComponent(token)}`;
}

export function buildCustomerZaloLink(ownerPhone: string): string {
  const digits = normalizeVnPhone(ownerPhone).replace(/\D+/g, "");
  return digits ? `https://zalo.me/${digits}` : "https://zalo.me/";
}

export function buildCustomerNotificationMessage(params: {
  brandName: string;
  ownerName: string;
  submissionCode: string;
  title: string;
  status: "NEEDS_INFO" | "REJECTED" | "PUBLISHED";
  issueIds: string[];
  moderationNote: string;
  trackingUrl: string;
  publicUrl?: string;
  hotline?: string;
}): string {
  const recipient = params.ownerName.trim() || "anh/chị";
  const brand = params.brandName.trim() || "LOGEN";
  const issueLines = params.issueIds
    .map((id) => MODERATION_ISSUE_LABELS[id] || id)
    .filter(Boolean)
    .map((label) => `- ${label}`);

  if (params.status === "PUBLISHED") {
    const lines = [
      `Chào ${recipient},`,
      `Hồ sơ ${params.submissionCode} ("${params.title}") của bạn đã được ${brand} kiểm duyệt và hiển thị công khai trên website.`,
      params.moderationNote.trim() ? `Ghi chú từ bộ phận kiểm duyệt: ${params.moderationNote.trim()}` : "",
      `Xem tin đang hiển thị: ${params.publicUrl || params.trackingUrl}`,
    ].filter(Boolean);
    return lines.join("\n");
  }

  if (params.status === "REJECTED") {
    const lines = [
      `Chào ${recipient},`,
      `Rất tiếc, hồ sơ ${params.submissionCode} ("${params.title}") gửi tới ${brand} hiện chưa đạt điều kiện đăng tải vì:`,
      ...(issueLines.length > 0 ? issueLines : ["- Thông tin hoặc hồ sơ pháp lý chưa đáp ứng tiêu chuẩn hiển thị."]),
      params.moderationNote.trim() ? `Chi tiết từ bộ phận kiểm duyệt: ${params.moderationNote.trim()}` : "",
      `Xem chi tiết phản hồi tại: ${params.trackingUrl}`,
      params.hotline ? `Cần hỗ trợ thêm vui lòng liên hệ hotline ${params.hotline}.` : "",
    ].filter(Boolean);
    return lines.join("\n");
  }

  const lines = [
    `Chào ${recipient},`,
    `${brand} đã xem hồ sơ ${params.submissionCode} ("${params.title}"). Để tin đạt chuẩn trước khi đăng, nhờ bạn kiểm tra và bổ sung các mục sau:`,
    ...(issueLines.length > 0 ? issueLines : ["- Cần bổ sung thêm thông tin và hình ảnh theo ghi chú bên dưới."]),
    params.moderationNote.trim() ? `Ghi chú cụ thể: ${params.moderationNote.trim()}` : "",
    `Mở liên kết sau để cập nhật và gửi duyệt lại hồ sơ: ${params.trackingUrl}`,
    params.hotline ? `Nếu cần hỗ trợ nhanh, vui lòng gọi ${params.hotline}.` : "",
  ].filter(Boolean);
  return lines.join("\n");
}
