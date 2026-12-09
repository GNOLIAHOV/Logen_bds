import { describe, expect, it } from "vitest";
import { mergeRegionOptions, syncZaloUrlFromPhone } from "../src/lib/constants";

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
