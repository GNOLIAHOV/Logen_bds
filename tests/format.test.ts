import { describe, it, expect } from "vitest";
import {
  formatPriceMillion,
  formatPricePerSqm,
  slugifyVi,
  generateCode,
  safeParseJsonArray,
  parsePriceBucketToUnit,
  convertPriceInputUnit,
  applyBrandName,
  buildGmailComposeUrl,
  getNextSlideIndex,
  clampWindowStart,
} from "@/lib/format";

describe("formatPriceMillion", () => {
  it("returns Thỏa thuận when price is null", () => {
    expect(formatPriceMillion(null, "BUY")).toBe("Thỏa thuận");
    expect(formatPriceMillion(null, "RENT")).toBe("Thỏa thuận");
  });

  it("formats values >= 1000 as tỷ with Vietnamese comma", () => {
    expect(formatPriceMillion(5600, "BUY")).toBe("5,6 tỷ");
    expect(formatPriceMillion(12000, "BUY")).toBe("12 tỷ");
    expect(formatPriceMillion(2450, "BUY")).toBe("2,45 tỷ");
  });

  it("formats values < 1000 as triệu and appends /tháng for RENT", () => {
    expect(formatPriceMillion(850, "BUY")).toBe("850 triệu");
    expect(formatPriceMillion(12.5, "RENT")).toBe("12,5 triệu/tháng");
    expect(formatPriceMillion(18, "RENT")).toBe("18 triệu/tháng");
  });
});

describe("formatPricePerSqm", () => {
  it("returns null when priceMillion is null or areaSqm <= 0", () => {
    expect(formatPricePerSqm(null, 80)).toBeNull();
    expect(formatPricePerSqm(5000, 0)).toBeNull();
  });

  it("formats triệu/m² accurately", () => {
    expect(formatPricePerSqm(5600, 80)).toBe("70 triệu/m²");
    expect(formatPricePerSqm(4500, 72)).toBe("62,5 triệu/m²");
  });
});

describe("slugifyVi", () => {
  it("normalizes Vietnamese diacritics including đ and Đ", () => {
    expect(slugifyVi("Căn hộ Đảo Kim Cương Quận 2 - TP.HCM")).toBe(
      "can-ho-dao-kim-cuong-quan-2-tp-hcm",
    );
    expect(slugifyVi("Đất nền Đồng Nai giá tốt")).toBe("dat-nen-dong-nai-gia-tot");
  });
});

describe("generateCode & safeParseJsonArray", () => {
  it("generates prefixed codes and parses JSON arrays safely", () => {
    expect(generateCode("LG-SUB")).toMatch(/^LG-SUB-\d{6}-[A-Z0-9]{4}$/);
    expect(safeParseJsonArray<string>('["a","b"]')).toEqual(["a", "b"]);
    expect(safeParseJsonArray<string>("invalid-json", ["x"])).toEqual(["x"]);
    expect(safeParseJsonArray<string>('{"not":"array"}', [])).toEqual([]);
  });
});

describe("parsePriceBucketToUnit & convertPriceInputUnit", () => {
  it("converts million-VND URL buckets into TY or TRIEU input values accurately", () => {
    expect(parsePriceBucketToUnit("5000-10000", "TY")).toEqual({ min: "5", max: "10" });
    expect(parsePriceBucketToUnit("0-5000", "TY")).toEqual({ min: "0", max: "5" });
    expect(parsePriceBucketToUnit("10000-999999", "TY")).toEqual({ min: "10", max: "" });
    expect(parsePriceBucketToUnit("15-30", "TRIEU")).toEqual({ min: "15", max: "30" });
    expect(parsePriceBucketToUnit("30-999", "TRIEU")).toEqual({ min: "30", max: "" });
  });

  it("converts price inputs when switching between TY and TRIEU", () => {
    expect(convertPriceInputUnit("5", "TY", "TRIEU")).toBe("5000");
    expect(convertPriceInputUnit("5600", "TRIEU", "TY")).toBe("5.6");
    expect(convertPriceInputUnit("", "TY", "TRIEU")).toBe("");
  });
});

describe("applyBrandName", () => {
  it("replaces default Logen brand name dynamically", () => {
    expect(applyBrandName("Để Logen kiểm tra", "An Gia")).toBe("Để An Gia kiểm tra");
    expect(applyBrandName("Để LOGEN kiểm tra", "Logen")).toBe("Để Logen kiểm tra");
    expect(applyBrandName("{brandName} gọi lại", "An Gia")).toBe("An Gia gọi lại");
  });
});

describe("buildGmailComposeUrl", () => {
  it("builds a desktop Gmail web compose URL and returns empty string for blank input", () => {
    expect(buildGmailComposeUrl(" logen.development@gmail.com ")).toBe(
      "https://mail.google.com/mail/?view=cm&fs=1&to=logen.development%40gmail.com",
    );
    expect(buildGmailComposeUrl("logen.development@gmail.com", "Tư vấn dự án")).toBe(
      "https://mail.google.com/mail/?view=cm&fs=1&to=logen.development%40gmail.com&su=T%C6%B0+v%E1%BA%A5n+d%E1%BB%B1+%C3%A1n",
    );
    expect(buildGmailComposeUrl("   ")).toBe("");
  });
});

describe("getNextSlideIndex", () => {
  it("wraps slide indices forward, backward, and on empty/single totals", () => {
    expect(getNextSlideIndex(0, 1, 4)).toBe(1);
    expect(getNextSlideIndex(3, 1, 4)).toBe(0);
    expect(getNextSlideIndex(0, -1, 4)).toBe(3);
    expect(getNextSlideIndex(1, -3, 4)).toBe(2);
    expect(getNextSlideIndex(0, 1, 0)).toBe(0);
    expect(getNextSlideIndex(2, 1, 1)).toBe(0);
  });
});

describe("clampWindowStart", () => {
  it("clamps windowed carousel offsets cleanly within [0, total - visibleCount]", () => {
    expect(clampWindowStart(0, -1, 11, 3)).toBe(0);
    expect(clampWindowStart(0, 1, 11, 3)).toBe(1);
    expect(clampWindowStart(7, 1, 11, 3)).toBe(8);
    expect(clampWindowStart(8, 1, 11, 3)).toBe(8);
    expect(clampWindowStart(2, -1, 11, 3)).toBe(1);
    expect(clampWindowStart(0, 1, 3, 3)).toBe(0);
    expect(clampWindowStart(0, 1, 2, 3)).toBe(0);
  });
});
