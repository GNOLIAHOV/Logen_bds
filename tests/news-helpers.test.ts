import { describe, expect, it } from "vitest";
import {
  extractArticleKeyTakeaways,
  formatArticleDateParts,
  getRelatedServiceByCategory,
  normalizeArticleCategory,
} from "../src/lib/news-helpers";

describe("news-helpers", () => {
  it("normalizes category parameters and sub-slugs", () => {
    expect(normalizeArticleCategory("THI_TRUONG")).toBe("THI_TRUONG");
    expect(normalizeArticleCategory("thi-truong")).toBe("THI_TRUONG");
    expect(normalizeArticleCategory("PHAP_LY")).toBe("PHAP_LY");
    expect(normalizeArticleCategory("phap-ly-thu-tuc")).toBe("PHAP_LY");
    expect(normalizeArticleCategory("KINH_NGHIEM")).toBe("KINH_NGHIEM");
    expect(normalizeArticleCategory("kinh-nghiem")).toBe("KINH_NGHIEM");
    expect(normalizeArticleCategory("khac")).toBe("");
    expect(normalizeArticleCategory(null)).toBe("");
  });

  it("formats article dates into day, Vietnamese month label, year, and full date", () => {
    const parts = formatArticleDateParts(new Date(2026, 11, 3));
    expect(parts).toEqual({
      day: "03",
      monthLabel: "Tháng 12",
      year: "2026",
      fullDate: "03/12/2026",
    });
  });

  it("extracts key takeaways from headings, list items, or excerpt fallback", () => {
    const md = `
Đoạn mở bài.

## Bốn thứ xem trên hồ sơ của tài sản
- **Giấy chứng nhận**: đối chiếu số thửa và diện tích
- Người đứng tên và tình trạng thế chấp

## Ba điều khoản trong hợp đồng cọc

1. Thời hạn ký công chứng
`;
    const takeaways = extractArticleKeyTakeaways(md, "Tóm tắt.", 4);
    expect(takeaways).toEqual([
      "Bốn thứ xem trên hồ sơ của tài sản",
      "Ba điều khoản trong hợp đồng cọc",
      "Giấy chứng nhận: đối chiếu số thửa và diện tích",
      "Người đứng tên và tình trạng thế chấp",
    ]);

    const fallback = extractArticleKeyTakeaways(
      "Đoạn văn ngắn không có tiêu đề.",
      "Kiểm tra bản chính sổ hồng. Đối chiếu quy hoạch trước khi đặt cọc.",
      4,
    );
    expect(fallback).toEqual([
      "Kiểm tra bản chính sổ hồng",
      "Đối chiếu quy hoạch trước khi đặt cọc",
    ]);
  });

  it("returns appropriate related service/catalog targets per category", () => {
    expect(getRelatedServiceByCategory("PHAP_LY").href).toBe("/dich-vu#nhom-tu-van-phap-ly");
    expect(getRelatedServiceByCategory("THI_TRUONG").href).toBe("/du-an");
    expect(getRelatedServiceByCategory("KINH_NGHIEM").href).toBe("/san-pham");
  });
});
