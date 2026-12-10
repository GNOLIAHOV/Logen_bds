import { describe, expect, it } from "vitest";
import {
  composeContactLeadMessage,
  CONTACT_NEEDS,
  CONTACT_PROCESS_STEPS,
  resolveContactNeed,
} from "../src/lib/contact-data";

describe("contact-data helpers", () => {
  it("resolves supported ?need= query parameters and labels", () => {
    expect(resolveContactNeed("mua")?.label).toBe("Mua bất động sản");
    expect(resolveContactNeed("thue")?.label).toBe("Thuê bất động sản");
    expect(resolveContactNeed("du-an")?.leadType).toBe("CONSULTATION");
    expect(resolveContactNeed("tu-van-phap-ly")?.leadType).toBe("LEGAL");
    expect(resolveContactNeed("Hỗ trợ công chứng")?.id).toBe("ho-tro-cong-chung");
    expect(resolveContactNeed("thu-tuc-giay-to")?.leadType).toBe("LEGAL");
    expect(resolveContactNeed("unknown")).toBeNull();
    expect(resolveContactNeed("")).toBeNull();
  });

  it("composes optional interest and message cleanly", () => {
    expect(composeContactLeadMessage("River City", "Cần xem căn 2PN")).toBe(
      "Quan tâm: River City\nCần xem căn 2PN",
    );
    expect(composeContactLeadMessage("River City", "")).toBe("Quan tâm: River City");
    expect(composeContactLeadMessage("", "Hỏi thủ tục sang tên")).toBe(
      "Hỏi thủ tục sang tên",
    );
    expect(composeContactLeadMessage("   ", "   ")).toBe("");
  });

  it("defines 6 complete consultation needs and 3 process steps", () => {
    expect(CONTACT_NEEDS).toHaveLength(6);
    for (const need of CONTACT_NEEDS) {
      expect(need.prepHeading.length).toBeGreaterThan(5);
      expect(need.prepItems).toHaveLength(3);
    }

    expect(CONTACT_PROCESS_STEPS).toHaveLength(3);
    for (const step of CONTACT_PROCESS_STEPS) {
      expect(step.image.startsWith("/images/")).toBe(true);
      expect(step.brandDoes.length).toBeGreaterThan(10);
      expect(step.youPrepare.length).toBeGreaterThan(5);
    }
  });
});
