import { formatPriceMillion } from "./format";

export const PROPERTY_TYPES = [
  "Căn hộ",
  "Nhà phố",
  "Biệt thự",
  "Đất nền",
  "Shophouse",
] as const;

export const LEGAL_STATUSES = [
  "Sổ hồng riêng",
  "Hợp đồng mua bán",
  "Đang chờ cấp sổ",
  "Giấy tờ khác",
] as const;

export const ORIENTATIONS = [
  "Đông",
  "Tây",
  "Nam",
  "Bắc",
  "Đông Nam",
  "Đông Bắc",
  "Tây Nam",
  "Tây Bắc",
] as const;

export const DEFAULT_TOPICS = [
  "Mua bất động sản",
  "Thuê bất động sản",
  "Dự án",
  "Tư vấn pháp lý",
  "Hỗ trợ công chứng",
  "Thủ tục giấy tờ bất động sản",
] as const;

/**
 * Merges configured regions from SiteSetting with any extra region already present
 * on existing records or currently selected in a form so removing a region in Settings
 * never orphans or hides active options.
 */
export function mergeRegionOptions(
  configuredRegions: string[],
  extra?: string | string[],
): string[] {
  const result: string[] = [];
  const pushUnique = (val: string | undefined) => {
    const clean = val?.trim();
    if (clean && !result.includes(clean)) {
      result.push(clean);
    }
  };

  for (const r of configuredRegions) pushUnique(r);
  if (Array.isArray(extra)) {
    for (const r of extra) pushUnique(r);
  } else {
    pushUnique(extra);
  }
  return result;
}

/**
 * Keeps Zalo deep-link synchronized when Admin edits `zaloPhone`, as long as
 * `zaloUrl` is still empty or matches a standard `https://zalo.me/<prevPhone>` link.
 */
export function syncZaloUrlFromPhone(
  nextPhone: string,
  prevPhone: string,
  currentUrl: string,
): string {
  const digitsNext = nextPhone.replace(/\D+/g, "");
  const digitsPrev = prevPhone.replace(/\D+/g, "");
  const trimmedUrl = currentUrl.trim();
  const prevDefault = digitsPrev ? `https://zalo.me/${digitsPrev}` : "";
  const isGenericZalo =
    !trimmedUrl ||
    trimmedUrl === prevDefault ||
    /^https:\/\/zalo\.me\/\d*$/i.test(trimmedUrl);

  if (isGenericZalo && digitsNext) {
    return `https://zalo.me/${digitsNext}`;
  }
  return currentUrl;
}

/**
 * Formats the auto-generated project display price label from `priceFromMillion`.
 */
export function buildProjectPriceLabel(priceMillion: number | null): string {
  if (priceMillion !== null && Number.isFinite(priceMillion) && priceMillion > 0) {
    return `Từ ${formatPriceMillion(priceMillion, "BUY")}`;
  }
  return "Liên hệ";
}

/**
 * Keeps `priceLabel` in sync when `priceFromMillion` changes, unless Admin
 * explicitly customized the label (e.g., "Từ 4,2 - 6,5 tỷ" or "Dự kiến 5 tỷ").
 */
export function syncProjectPriceLabel(
  nextMillion: number | null,
  prevMillion: number | null,
  currentLabel: string,
): string {
  const trimmed = currentLabel.trim();
  const prevAuto = buildProjectPriceLabel(prevMillion);
  const isAutoManaged =
    !trimmed ||
    trimmed === prevAuto ||
    trimmed === "Liên hệ" ||
    trimmed === "Thỏa thuận";

  return isAutoManaged ? buildProjectPriceLabel(nextMillion) : currentLabel;
}

/**
 * Extracts latitude and longitude from Google Maps copy-paste strings or URLs
 * such as "10.776889, 106.700806", ".../@10.776889,106.700806,17z", or "?q=10.776889,106.700806".
 */
export function parseLatLngInput(raw: string): { lat: string; lng: string } | null {
  const text = raw.trim();
  if (!text) return null;

  const patterns = [
    /@(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/,
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
    /[?&](?:q|ll|query)=(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/,
    /^\s*(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*$/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (!match) continue;
    const latNum = Number(match[1]);
    const lngNum = Number(match[2]);
    if (
      Number.isFinite(latNum) &&
      Number.isFinite(lngNum) &&
      latNum >= -90 &&
      latNum <= 90 &&
      lngNum >= -180 &&
      lngNum <= 180
    ) {
      return { lat: match[1], lng: match[2] };
    }
  }

  return null;
}

/**
 * Restricts post-login redirect targets to internal `/admin` routes, blocking
 * protocol-relative (`//evil.com`), backslash, or external-origin open redirects.
 */
export function sanitizeAdminNextPath(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (!trimmed || trimmed.length > 200) return "/admin";
  if (!trimmed.startsWith("/admin")) return "/admin";
  if (trimmed.startsWith("//") || trimmed.includes("\\") || trimmed.includes("://")) {
    return "/admin";
  }
  const nextChar = trimmed.charAt(6);
  if (nextChar && nextChar !== "/" && nextChar !== "?" && nextChar !== "#") {
    return "/admin";
  }
  return trimmed;
}
