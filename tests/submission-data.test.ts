import { describe, expect, it } from "vitest";
import {
  getSubmissionChecklistStatus,
  PHOTO_ANGLE_GUIDES,
  SUBMISSION_DOC_TABS,
  SUBMISSION_WORKFLOW_STEPS,
} from "../src/lib/submission-data";

describe("submission-data helpers", () => {
  it("defines 4 workflow steps, 4 doc tabs, and 4 photo angle guides", () => {
    expect(SUBMISSION_WORKFLOW_STEPS).toHaveLength(4);
    expect(SUBMISSION_DOC_TABS).toHaveLength(4);
    expect(PHOTO_ANGLE_GUIDES).toHaveLength(4);

    for (const guide of PHOTO_ANGLE_GUIDES) {
      expect(guide.image.startsWith("/images/")).toBe(true);
    }
  });

  it("reports missing fields for incomplete submission input", () => {
    const rows = getSubmissionChecklistStatus({
      district: "",
      address: "",
      areaSqm: "0",
      legalStatus: "Sổ hồng riêng",
      imagesCount: 0,
      ownerName: "",
      ownerPhone: "123",
      consent: false,
    });

    expect(rows[0].ready).toBe(false);
    expect(rows[0].summary).toContain("quận/huyện");
    expect(rows[0].summary).toContain("địa chỉ");
    expect(rows[0].summary).toContain("diện tích");

    expect(rows[1].ready).toBe(true);
    expect(rows[1].summary).toContain("Sổ hồng riêng");

    expect(rows[2].ready).toBe(false);
    expect(rows[2].summary).toContain("họ tên");
    expect(rows[2].summary).toContain("số điện thoại");
    expect(rows[2].summary).toContain("xác nhận quyền đăng");
  });

  it("marks all 3 clusters ready when valid owner submission input is present", () => {
    const rows = getSubmissionChecklistStatus({
      district: "Quận 7",
      address: "18 Nguyễn Lương Bằng",
      areaSqm: "82",
      legalStatus: "Sổ hồng riêng",
      imagesCount: 3,
      ownerName: "Nguyễn Văn A",
      ownerPhone: "0938031979",
      consent: true,
    });

    expect(rows.every((r) => r.ready)).toBe(true);
    expect(rows[1].summary).toContain("3 ảnh thực tế");
  });
});
