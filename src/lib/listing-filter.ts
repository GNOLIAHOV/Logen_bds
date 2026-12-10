export type ListingCategoryGroup = "" | "CAN_HO" | "NHA_DAT";

/**
 * Normalizes query parameters such as "CAN_HO", "can-ho", "căn hộ" into ListingCategoryGroup.
 */
export function normalizeCategoryGroupParam(raw: string): ListingCategoryGroup {
  const clean = raw
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

  if (clean === "can_ho" || clean === "can-ho" || clean === "can ho") {
    return "CAN_HO";
  }
  if (clean === "nha_dat" || clean === "nha-dat" || clean === "nha dat") {
    return "NHA_DAT";
  }
  return "";
}

/**
 * Checks if a listing's propertyType matches the selected high-level category group.
 */
export function matchesListingCategoryGroup(
  propertyType: string,
  group: ListingCategoryGroup,
): boolean {
  if (!group) return true;
  if (group === "CAN_HO") return propertyType === "Căn hộ";
  return propertyType !== "Căn hộ";
}

/**
 * Infers the high-level category group ("CAN_HO" or "NHA_DAT") from a concrete propertyType.
 */
export function inferCategoryGroupFromPropertyType(
  propertyType: string,
): ListingCategoryGroup {
  const clean = propertyType.trim();
  if (!clean) return "";
  return clean === "Căn hộ" ? "CAN_HO" : "NHA_DAT";
}

/**
 * Formats the /san-pham catalog heading based on active category group, concrete propertyType,
 * and transaction type.
 */
export function getListingsCatalogHeading(
  categoryGroup: ListingCategoryGroup,
  propertyType: string,
  transactionType: string,
): string {
  const cleanType = propertyType.trim();
  const baseLabel = cleanType
    ? cleanType
    : categoryGroup === "CAN_HO"
      ? "Căn hộ"
      : categoryGroup === "NHA_DAT"
        ? "Nhà đất"
        : "";

  if (baseLabel) {
    if (transactionType === "BUY") return `${baseLabel} mua bán`;
    if (transactionType === "RENT") return `${baseLabel} cho thuê`;
    return baseLabel;
  }

  if (transactionType === "BUY") return "Sản phẩm mua bán";
  if (transactionType === "RENT") return "Sản phẩm cho thuê";
  return "Tất cả sản phẩm";
}

/**
 * Formats min/max numeric inputs (in billion or million VND) into a normalized "minM-maxM" bucket.
 */
export function buildListingPriceBucket(
  minStr: string,
  maxStr: string,
  unit: "TY" | "TRIEU",
): string {
  const cleanMin = minStr.trim();
  const cleanMax = maxStr.trim();
  if (!cleanMin && !cleanMax) return "";

  const mult = unit === "TY" ? 1000 : 1;
  const parsedMin = cleanMin ? Number(cleanMin) : 0;
  const parsedMax = cleanMax ? Number(cleanMax) : 999999;

  if ((cleanMin && !Number.isFinite(parsedMin)) || (cleanMax && !Number.isFinite(parsedMax))) {
    return "";
  }

  const minM = cleanMin ? Math.max(0, Math.round(parsedMin * mult)) : 0;
  const maxM = cleanMax ? Math.max(minM, Math.round(parsedMax * mult)) : 999999;
  return `${minM}-${maxM}`;
}

/**
 * Returns four verification checklist items tailored to BUY vs RENT transactions and legal status.
 */
export function getListingLegalChecks(
  transactionType: string,
  legalStatus: string,
): string[] {
  const cleanStatus = legalStatus.trim() || "Giấy tờ sở hữu";

  if (transactionType === "RENT") {
    return [
      `Đã kiểm tra giấy tờ chứng minh quyền sở hữu (${cleanStatus})`,
      "Đã xác nhận người ký hợp đồng có quyền cho thuê tài sản",
      "Đã ghi nhận hiện trạng nội thất và thiết bị bàn giao",
      "Đã rà soát mức phí quản lý, điện nước và tiền cọc dự kiến",
    ];
  }

  return [
    `Đã đối chiếu hồ sơ pháp lý hiện có (${cleanStatus})`,
    "Đã kiểm tra diện tích, số tầng và thông số trên giấy tờ",
    "Đã rà soát tình trạng bàn giao thực tế và nghĩa vụ tài chính",
    "Hỗ trợ kiểm tra quy hoạch và thủ tục công chứng sang tên",
  ];
}
