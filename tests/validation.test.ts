import { describe, it, expect } from "vitest";
import { ownerSubmissionSchema, leadCreateSchema } from "@/lib/validation";

describe("ownerSubmissionSchema", () => {
  const validPayload = {
    transactionType: "BUY",
    propertyType: "Căn hộ",
    region: "TP.HCM",
    district: "TP. Thủ Đức",
    address: "123 Đường Số 5, An Phú",
    areaSqm: 78,
    bedrooms: 2,
    bathrooms: 2,
    orientation: "Đông Nam",
    priceMillion: 4800,
    title: "Bán căn hộ 2PN thoáng mát An Phú",
    legalStatus: "Sổ hồng riêng",
    description: "Căn góc tầng trung, nội thất đầy đủ.",
    images: ["/api/uploads/2026/12/a.png"],
    privateDocImages: ["2026/12/doc.png"],
    ownerName: "Nguyễn Văn A",
    ownerPhone: "0901234567",
    ownerEmail: "a@example.com",
    consent: true,
    website: "",
  };

  it("accepts a valid owner submission", () => {
    const parsed = ownerSubmissionSchema.safeParse(validPayload);
    expect(parsed.success).toBe(true);
  });

  it("rejects invalid Vietnamese phone number and honeypot spam", () => {
    const badPhone = ownerSubmissionSchema.safeParse({
      ...validPayload,
      ownerPhone: "12345",
    });
    expect(badPhone.success).toBe(false);

    const botSpam = ownerSubmissionSchema.safeParse({
      ...validPayload,
      website: "https://spam.example",
    });
    expect(botSpam.success).toBe(false);
  });

  it("requires consent to be true", () => {
    const noConsent = ownerSubmissionSchema.safeParse({
      ...validPayload,
      consent: false,
    });
    expect(noConsent.success).toBe(false);
  });
});

describe("leadCreateSchema", () => {
  it("accepts valid lead and rejects missing consent or invalid phone", () => {
    const ok = leadCreateSchema.safeParse({
      type: "VIEWING",
      topic: "Đặt lịch xem nhà",
      fullName: "Trần Thị B",
      phone: "+84912345678",
      consent: true,
      website: "",
    });
    expect(ok.success).toBe(true);

    const bad = leadCreateSchema.safeParse({
      type: "CONSULTATION",
      topic: "Tư vấn pháp lý",
      fullName: "B",
      phone: "0912345678",
      consent: false,
    });
    expect(bad.success).toBe(false);
  });
});
