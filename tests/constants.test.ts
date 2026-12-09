import { describe, expect, it } from "vitest";
import {
  mergeRegionOptions,
  parseLatLngInput,
  syncProjectPriceLabel,
  syncZaloUrlFromPhone,
} from "../src/lib/constants";

describe("mergeRegionOptions", () => {
  it("preserves configured regions first and appends missing existing regions without duplicates", () => {
    expect(
      mergeRegionOptions(["TP.HCM", "Bình Dương"], ["TP.HCM", "Đồng Nai", "Đồng Nai"]),
    ).toEqual(["TP.HCM", "Bình Dương", "Đồng Nai"]);
  });

  it("handles a single extra string and trims blanks", () => {
    expect(mergeRegionOptions(["TP.HCM"], "  Long An ")).toEqual(["TP.HCM", "Long An"]);
    expect(mergeRegionOptions(["TP.HCM"], "   ")).toEqual(["TP.HCM"]);
  });
});

describe("syncZaloUrlFromPhone", () => {
  it("auto-updates default zalo.me URL when zaloPhone changes", () => {
    expect(
      syncZaloUrlFromPhone("0988 777 666", "0901234567", "https://zalo.me/0901234567"),
    ).toBe("https://zalo.me/0988777666");
  });

  it("preserves custom non-standard zalo URLs when user entered an OA/custom link", () => {
    expect(
      syncZaloUrlFromPhone("0988777666", "0901234567", "https://zalo.me/congtybatdongsan"),
    ).toBe("https://zalo.me/congtybatdongsan");
  });
});

describe("syncProjectPriceLabel", () => {
  it("auto-updates default priceLabel when priceFromMillion changes", () => {
    expect(syncProjectPriceLabel(4200, 5000, "Từ 5 tỷ")).toBe("Từ 4,2 tỷ");
    expect(syncProjectPriceLabel(850, 4200, "Từ 4,2 tỷ")).toBe("Từ 850 triệu");
    expect(syncProjectPriceLabel(null, 850, "Từ 850 triệu")).toBe("Liên hệ");
    expect(syncProjectPriceLabel(6500, null, "")).toBe("Từ 6,5 tỷ");
  });

  it("preserves custom price range labels written by admin", () => {
    expect(syncProjectPriceLabel(6000, 5000, "Từ 5 - 8 tỷ")).toBe("Từ 5 - 8 tỷ");
    expect(syncProjectPriceLabel(null, 5000, "Dự kiến mở bán Q4")).toBe("Dự kiến mở bán Q4");
  });
});

describe("parseLatLngInput", () => {
  it("extracts latitude and longitude from coordinate pairs and Google Maps URLs", () => {
    expect(parseLatLngInput("10.776889, 106.700806")).toEqual({
      lat: "10.776889",
      lng: "106.700806",
    });
    expect(
      parseLatLngInput("https://www.google.com/maps/place/Saigon/@10.7756587,106.7004238,17z"),
    ).toEqual({
      lat: "10.7756587",
      lng: "106.7004238",
    });
    expect(parseLatLngInput("https://maps.google.com/?q=10.8012,106.7423")).toEqual({
      lat: "10.8012",
      lng: "106.7423",
    });
  });

  it("returns null for out-of-range or invalid strings", () => {
    expect(parseLatLngInput("95.0, 106.7")).toBeNull();
    expect(parseLatLngInput("10.7, 210.0")).toBeNull();
    expect(parseLatLngInput("TP Thủ Đức")).toBeNull();
  });
});
