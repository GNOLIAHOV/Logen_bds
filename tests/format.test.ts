import { describe, it, expect } from "vitest";
import {
  formatPriceMillion,
  formatPricePerSqm,
  slugifyVi,
  generateCode,
  safeParseJsonArray,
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
