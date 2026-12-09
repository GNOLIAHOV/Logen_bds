import { describe, it, expect, afterAll } from "vitest";
import { prisma } from "@/lib/db";
import { POST as submitListing } from "@/app/api/submissions/route";
import { POST as submitLead } from "@/app/api/leads/route";
import { GET as batchListings } from "@/app/api/listings/batch/route";

const createdListingIds: string[] = [];
const createdLeadIds: string[] = [];

afterAll(async () => {
  if (createdLeadIds.length > 0) {
    await prisma.lead.deleteMany({ where: { id: { in: createdLeadIds } } });
  }
  if (createdListingIds.length > 0) {
    await prisma.listing.deleteMany({ where: { id: { in: createdListingIds } } });
  }
});

describe("Public API routes", () => {
  it("POST /api/submissions creates PENDING owner submission with tracking code and blocks honeypot", async () => {
    const req = new Request("http://localhost/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
      body: JSON.stringify({
        transactionType: "BUY",
        propertyType: "Căn hộ",
        region: "TP.HCM",
        district: "Quận 7",
        address: "99 Nguyễn Thị Thập, Tân Phú",
        areaSqm: 75,
        bedrooms: 2,
        bathrooms: 2,
        orientation: "Nam",
        priceMillion: 4200,
        title: "Test căn hộ Quận 7 chính chủ",
        legalStatus: "Sổ hồng riêng",
        description: "Nội thất cơ bản",
        images: ["/images/seed/listing-apt-living.webp"],
        privateDocImages: ["seed/sample-redacted-doc.png"],
        ownerName: "Nguyễn Test",
        ownerPhone: "0909888777",
        ownerEmail: "test@example.com",
        consent: true,
        website: "",
      }),
    });

    const res = await submitListing(req);
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.submissionCode).toMatch(/^LG-SUB-/);
    createdListingIds.push(data.id);

    const dbRow = await prisma.listing.findUnique({ where: { id: data.id } });
    expect(dbRow?.status).toBe("PENDING");
    expect(dbRow?.source).toBe("OWNER_SUBMISSION");

    const spamReq = new Request("http://localhost/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
      body: JSON.stringify({
        transactionType: "BUY",
        propertyType: "Căn hộ",
        region: "TP.HCM",
        district: "Quận 7",
        address: "99 Nguyễn Thị Thập",
        areaSqm: 75,
        legalStatus: "Sổ hồng riêng",
        ownerName: "Bot",
        ownerPhone: "0909888777",
        consent: true,
        website: "http://bot.spam",
      }),
    });
    const spamRes = await submitListing(spamReq);
    expect(spamRes.status).toBe(400);
  });

  it("POST /api/leads persists lead with LG-LD code", async () => {
    const req = new Request("http://localhost/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.3" },
      body: JSON.stringify({
        type: "VIEWING",
        topic: "Đặt lịch xem nhà",
        fullName: "Khách Test",
        phone: "0911222333",
        preferredDate: "Thứ 6, 15:00",
        consent: true,
        website: "",
      }),
    });
    const res = await submitLead(req);
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.code).toMatch(/^LG-LD-/);
    createdLeadIds.push(data.id);
  });

  it("GET /api/listings/batch returns only public listings without private fields", async () => {
    const req = new Request(
      "http://localhost/api/listings/batch?slugs=ban-can-ho-2pn-view-song-logen-river-city,chu-nha-gui-ban-can-ho-2pn-binh-trung-dong,ban-can-ho-studio-thao-dien-da-giao-dich",
    );
    const res = await batchListings(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data.items)).toBe(true);
    const slugs = data.items.map((x: { slug: string }) => x.slug);
    expect(slugs).toContain("ban-can-ho-2pn-view-song-logen-river-city");
    expect(slugs).toContain("ban-can-ho-studio-thao-dien-da-giao-dich");
    expect(slugs).not.toContain("chu-nha-gui-ban-can-ho-2pn-binh-trung-dong");

    for (const item of data.items) {
      expect(item.ownerPhone).toBeUndefined();
      expect(item.ownerEmail).toBeUndefined();
      expect(item.ownerName).toBeUndefined();
      expect(item.privateDocImagesJson).toBeUndefined();
      expect(item.moderationNote).toBeUndefined();
    }
  });
});
