import { describe, expect, it } from "vitest";
import {
  buildListingPriceBucket,
  getListingLegalChecks,
  matchesListingCategoryGroup,
  normalizeCategoryGroupParam,
} from "../src/lib/listing-filter";

describe("listing-filter helpers", () => {
  it("normalizes category group query params", () => {
    expect(normalizeCategoryGroupParam("CAN_HO")).toBe("CAN_HO");
    expect(normalizeCategoryGroupParam("căn hộ")).toBe("CAN_HO");
    expect(normalizeCategoryGroupParam("can-ho")).toBe("CAN_HO");
    expect(normalizeCategoryGroupParam("NHA_DAT")).toBe("NHA_DAT");
    expect(normalizeCategoryGroupParam("nhà đất")).toBe("NHA_DAT");
    expect(normalizeCategoryGroupParam("other")).toBe("");
    expect(normalizeCategoryGroupParam("")).toBe("");
  });

  it("matches property types against category group", () => {
    expect(matchesListingCategoryGroup("Căn hộ", "")).toBe(true);
    expect(matchesListingCategoryGroup("Căn hộ", "CAN_HO")).toBe(true);
    expect(matchesListingCategoryGroup("Nhà phố", "CAN_HO")).toBe(false);
    expect(matchesListingCategoryGroup("Nhà phố", "NHA_DAT")).toBe(true);
    expect(matchesListingCategoryGroup("Đất nền", "NHA_DAT")).toBe(true);
    expect(matchesListingCategoryGroup("Căn hộ", "NHA_DAT")).toBe(false);
  });

  it("builds normalized price buckets for TY and TRIEU units", () => {
    expect(buildListingPriceBucket("", "", "TY")).toBe("");
    expect(buildListingPriceBucket("3", "7", "TY")).toBe("3000-7000");
    expect(buildListingPriceBucket("3.5", "", "TY")).toBe("3500-999999");
    expect(buildListingPriceBucket("", "25", "TRIEU")).toBe("0-25");
    expect(buildListingPriceBucket("12", "20", "TRIEU")).toBe("12-20");
    expect(buildListingPriceBucket("abc", "", "TY")).toBe("");
  });

  it("returns 4 legal checks tailored for BUY and RENT", () => {
    const rentChecks = getListingLegalChecks("RENT", "Hợp đồng mua bán");
    expect(rentChecks).toHaveLength(4);
    expect(rentChecks[0]).toContain("Hợp đồng mua bán");
    expect(rentChecks[1]).toContain("cho thuê");

    const buyChecks = getListingLegalChecks("BUY", "Sổ hồng riêng");
    expect(buyChecks).toHaveLength(4);
    expect(buyChecks[0]).toContain("Sổ hồng riêng");
    expect(buyChecks[3]).toContain("sang tên");
  });
});
