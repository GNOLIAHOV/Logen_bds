import { describe, expect, it } from "vitest";
import {
  buildLegalConsultationNote,
  LEGAL_SCENARIOS,
} from "../src/lib/legal-dossier-data";

describe("buildLegalConsultationNote", () => {
  const buyTitled = LEGAL_SCENARIOS[0];

  it("lists all documents as missing when none are checked", () => {
    const note = buildLegalConsultationNote(buyTitled, []);
    expect(note).toContain(`Tình huống: ${buyTitled.label}`);
    expect(note).toContain("Giấy tờ còn thiếu / cần tư vấn thêm:");
    expect(note).not.toContain("Giấy tờ đã có");
  });

  it("summarizes both checked and missing documents when partially checked", () => {
    const note = buildLegalConsultationNote(buyTitled, ["bt-1", "bt-2"]);
    expect(note).toContain("Giấy tờ đã có (2/5):");
    expect(note).toContain("Bản chính Sổ hồng / Sổ đỏ");
    expect(note).toContain("Giấy tờ còn thiếu / cần tư vấn thêm:");
    expect(note).toContain("Giấy xác nhận tình trạng hôn nhân / Đăng ký kết hôn");
  });

  it("confirms readiness when all documents in the scenario are checked", () => {
    const allIds = buyTitled.documents.map((d) => d.id);
    const note = buildLegalConsultationNote(buyTitled, allIds);
    expect(note).toContain(`Đã chuẩn bị đủ ${allIds.length}/${allIds.length} giấy tờ cơ bản`);
    expect(note).not.toContain("Giấy tờ còn thiếu");
  });

  it("provides dedicated static image and alt text for every scenario", () => {
    expect(LEGAL_SCENARIOS.length).toBeGreaterThanOrEqual(4);
    for (const scenario of LEGAL_SCENARIOS) {
      expect(scenario.image.startsWith("/images/")).toBe(true);
      expect(scenario.imageAlt.trim().length).toBeGreaterThan(5);
    }
  });
});
