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
  let rand = "";
  for (let i = 0; i < 4; i++) {
    rand += chars[Math.floor(Math.random() * chars.length)];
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
