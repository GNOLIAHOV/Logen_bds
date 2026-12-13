const VND_DECIMAL = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 2,
});

const VND_ONE_DEC = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 1,
});

export function formatPriceMillion(
  priceMillion: number | null | undefined,
  transactionType: "BUY" | "RENT" | string = "BUY",
): string {
  if (priceMillion === null || priceMillion === undefined || !Number.isFinite(priceMillion) || priceMillion <= 0) {
    return "Thỏa thuận";
  }

  if (priceMillion >= 1000) {
    const ty = priceMillion / 1000;
    return `${VND_DECIMAL.format(ty)} tỷ${transactionType === "RENT" ? "/tháng" : ""}`;
  }

  return `${VND_DECIMAL.format(priceMillion)} triệu${transactionType === "RENT" ? "/tháng" : ""}`;
}

export function formatPricePerSqm(
  priceMillion: number | null | undefined,
  areaSqm: number | null | undefined,
): string | null {
  if (
    priceMillion === null ||
    priceMillion === undefined ||
    !Number.isFinite(priceMillion) ||
    priceMillion <= 0 ||
    !areaSqm ||
    !Number.isFinite(areaSqm) ||
    areaSqm <= 0
  ) {
    return null;
  }

  const perSqm = priceMillion / areaSqm;
  return `${VND_ONE_DEC.format(perSqm)} triệu/m²`;
}

export function slugifyVi(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function generateCode(
  prefix: "LG-MB" | "LG-CT" | "LG-SUB" | "LG-LD" | "LG-DA",
): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const values = new Uint32Array(4);
  globalThis.crypto.getRandomValues(values);
  let rand = "";
  for (let i = 0; i < 4; i++) {
    rand += chars[values[i] % chars.length];
  }
  return `${prefix}-${yy}${mm}${dd}-${rand}`;
}

export function safeParseJsonArray<T>(
  raw: string | null | undefined,
  fallback: T[] = [],
): T[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export function parsePriceBucketToUnit(
  bucket: string,
  unit: "TY" | "TRIEU",
): { min: string; max: string } {
  if (!bucket || !bucket.includes("-")) return { min: "", max: "" };
  const [rawMin, rawMax] = bucket.split("-");
  const minVal = Number(rawMin);
  const maxVal = Number(rawMax);
  const divisor = unit === "TY" ? 1000 : 1;

  const min =
    rawMin !== "" && Number.isFinite(minVal)
      ? String(Math.round((minVal / divisor) * 1000) / 1000)
      : "";
  // Values >= 999 (for RENT) or >= 999999 (for BUY) denote open upper bound
  const isUnbounded =
    rawMax === "" ||
    !Number.isFinite(maxVal) ||
    maxVal >= 999999 ||
    (unit === "TRIEU" && maxVal === 999);
  const max = isUnbounded
    ? ""
    : String(Math.round((maxVal / divisor) * 1000) / 1000);

  return { min, max };
}

export function convertPriceInputUnit(
  value: string,
  fromUnit: "TY" | "TRIEU",
  toUnit: "TY" | "TRIEU",
): string {
  if (!value.trim() || fromUnit === toUnit) return value;
  const num = Number(value);
  if (!Number.isFinite(num)) return "";
  const converted = fromUnit === "TY" ? num * 1000 : num / 1000;
  return String(Math.round(converted * 10000) / 10000);
}

export function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatDateVi(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(date);
}

export function applyBrandName(text: string, brandName: string): string {
  if (!brandName) return text;
  return text
    .replace(/\{brandName\}/g, brandName)
    .replace(/LOGEN/g, brandName)
    .replace(/Logen/g, brandName);
}

export function buildGmailComposeUrl(
  email: string,
  subject?: string,
  body?: string,
): string {
  const cleanEmail = email.trim();
  if (!cleanEmail) return "";
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: cleanEmail,
  });
  if (subject?.trim()) {
    params.set("su", subject.trim());
  }
  if (body?.trim()) {
    params.set("body", body.trim());
  }
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export function getNextSlideIndex(
  current: number,
  delta: number,
  total: number,
): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const safeTotal = Math.floor(total);
  const safeCurrent = ((Math.trunc(current) % safeTotal) + safeTotal) % safeTotal;
  return (((safeCurrent + Math.trunc(delta)) % safeTotal) + safeTotal) % safeTotal;
}

export function clampWindowStart(
  current: number,
  delta: number,
  total: number,
  visibleCount: number,
): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const safeVisible = Math.max(1, Math.floor(visibleCount));
  const maxStart = Math.max(0, Math.floor(total) - safeVisible);
  return Math.min(maxStart, Math.max(0, Math.trunc(current) + Math.trunc(delta)));
}

export const TRANSACTION_LABELS: Record<string, string> = {
  BUY: "Mua bán",
  RENT: "Cho thuê",
};

export const PROJECT_STATUS_LABELS: Record<string, string> = {
  OPENING: "Đang mở bán",
  UPCOMING: "Sắp mở bán",
  HANDED_OVER: "Đã bàn giao",
};

export const LISTING_STATUS_LABELS: Record<string, string> = {
  DRAFT: "Bản nháp",
  PENDING: "Chờ duyệt",
  NEEDS_INFO: "Cần bổ sung",
  PUBLISHED: "Đang mở",
  SOLD: "Đã bán",
  RENTED: "Đã cho thuê",
  REJECTED: "Từ chối",
  HIDDEN: "Đang ẩn",
};

export const ARTICLE_CATEGORY_LABELS: Record<string, string> = {
  THI_TRUONG: "Thị trường",
  PHAP_LY: "Pháp lý và thủ tục",
  KINH_NGHIEM: "Kinh nghiệm mua thuê",
};

export const LEAD_STATUS_LABELS: Record<string, string> = {
  NEW: "Mới",
  CONTACTED: "Đã gọi",
  SCHEDULED: "Đã hẹn xem",
  DONE: "Hoàn tất",
  CLOSED: "Đóng",
};

export const LEAD_TYPE_LABELS: Record<string, string> = {
  CONSULTATION: "Tư vấn",
  VIEWING: "Đặt lịch xem",
  LEGAL: "Pháp lý",
};
