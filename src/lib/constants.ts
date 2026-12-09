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
