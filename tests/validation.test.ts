import { describe, it, expect } from "vitest";
import {
  adminArticleSchema,
  adminListingSchema,
  adminProjectSchema,
  leadCreateSchema,
  ownerSubmissionSchema,
} from "@/lib/validation";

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

describe("admin media validation schemas", () => {
  it("rejects unsafe image strings and private doc keys across admin schemas", () => {
    const badListing = adminListingSchema.safeParse({
      title: "Căn hộ test hợp lệ",
      transactionType: "BUY",
      propertyType: "Căn hộ",
      region: "TP.HCM",
      district: "Quận 1",
      address: "10 Nguyễn Huệ",
      areaSqm: 70,
      legalStatus: "Sổ hồng riêng",
      status: "PUBLISHED",
      images: ["javascript:alert(1)"],
      privateDocImages: ["../secret.png"],
    });
    expect(badListing.success).toBe(false);

    const badProject = adminProjectSchema.safeParse({
      name: "Dự án mẫu",
      status: "OPENING",
      region: "TP.HCM",
      district: "TP. Thủ Đức",
      address: "Đường Số 1",
      propertyType: "Căn hộ",
      priceLabel: "Từ 4 tỷ",
      areaScale: "2 ha",
      legalStatus: "Sổ hồng",
      handoverTime: "2027",
      summary: "Tóm tắt đủ dài cho dự án mẫu.",
      description: "Mô tả đủ dài cho dự án mẫu hợp lệ.",
      floorplans: [
        {
          id: "fp-1",
          label: "2PN",
          bedrooms: 2,
          areaSqm: 70,
          priceHint: "4 tỷ",
          image: "https://evil.test/fp.png",
        },
      ],
      images: ["/api/uploads/2026/12/ok.webp"],
    });
    expect(badProject.success).toBe(false);

    const badArticle = adminArticleSchema.safeParse({
      title: "Bài viết mẫu hợp lệ",
      category: "THI_TRUONG",
      excerpt: "Tóm tắt đủ 10 ký tự.",
      content: "Nội dung đủ hai mươi ký tự để kiểm tra.",
      coverImage: "https://evil.test/cover.png",
    });
    expect(badArticle.success).toBe(false);
  });

  it("accepts uploaded/seed image paths and empty optional floorplan image", () => {
    const okProject = adminProjectSchema.safeParse({
      name: "Dự án mẫu",
      status: "OPENING",
      region: "TP.HCM",
      district: "TP. Thủ Đức",
      address: "Đường Số 1",
      propertyType: "Căn hộ",
      priceLabel: "Từ 4 tỷ",
      areaScale: "2 ha",
      legalStatus: "Sổ hồng",
      handoverTime: "2027",
      summary: "Tóm tắt đủ dài cho dự án mẫu.",
      description: "Mô tả đủ dài cho dự án mẫu hợp lệ.",
      floorplans: [
        {
          id: "fp-1",
          label: "2PN",
          bedrooms: 2,
          areaSqm: 70,
          priceHint: "4 tỷ",
          image: "",
        },
      ],
      images: ["/api/uploads/2026/12/ok.webp", "/images/seed/hero-tower.webp"],
    });
    expect(okProject.success).toBe(true);

    const okArticle = adminArticleSchema.safeParse({
      title: "Bài viết mẫu hợp lệ",
      category: "THI_TRUONG",
      excerpt: "Tóm tắt đủ 10 ký tự.",
      content: "Nội dung đủ hai mươi ký tự để kiểm tra.",
      coverImage: "/images/seed/news-architecture.webp",
    });
    expect(okArticle.success).toBe(true);
  });
});
