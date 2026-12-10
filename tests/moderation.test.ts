import { afterAll, describe, expect, it } from "vitest";
import { POST as adminLogin } from "@/app/api/admin/auth/login/route";
import { PATCH as patchAdminListing } from "@/app/api/admin/listings/[id]/route";
import { POST as lookupSubmission } from "@/app/api/submissions/lookup/route";
import { POST as submitListing } from "@/app/api/submissions/route";
import { PATCH as resubmitTrack } from "@/app/api/submissions/track/route";
import { sendCustomerModerationEmail } from "@/lib/customer-email";
import { prisma } from "@/lib/db";
import {
  buildCustomerNotificationMessage,
  buildCustomerZaloLink,
  signSubmissionToken,
  verifySubmissionToken,
} from "@/lib/moderation";

const createdIds: string[] = [];
const adminEmail = process.env.ADMIN_EMAIL || "admin@logen.vn";
const adminPassword = process.env.ADMIN_PASSWORD || "LogenAdmin@2026";

function extractCookie(setCookieHeader: string | null): string {
  if (!setCookieHeader) return "";
  return setCookieHeader.split(";")[0] || "";
}

afterAll(async () => {
  if (createdIds.length > 0) {
    await prisma.listing.deleteMany({ where: { id: { in: createdIds } } });
  }
});

describe("Moderation token, Zalo/Email helpers, and customer self-fix API lifecycle", () => {
  it("signs and verifies HMAC submission tracking tokens cleanly", () => {
    const token = signSubmissionToken("LG-SUB-261209-B202", "0919 333 444");
    expect(verifySubmissionToken("LG-SUB-261209-B202", "+84919333444", token)).toBe(true);
    expect(verifySubmissionToken("lg-sub-261209-b202", "0919333444", token)).toBe(true);
    expect(verifySubmissionToken("LG-SUB-261209-B202", "0919333445", token)).toBe(false);
    expect(verifySubmissionToken("LG-SUB-261209-WRONG", "0919333444", token)).toBe(false);
    expect(verifySubmissionToken("LG-SUB-261209-B202", "0919333444", "tampered")).toBe(false);
  });

  it("builds Zalo deep-links and clean Vietnamese notification messages without em/en-dashes", () => {
    expect(buildCustomerZaloLink("+84 919 333 444")).toBe("https://zalo.me/0919333444");
    const msg = buildCustomerNotificationMessage({
      brandName: "LOGEN",
      ownerName: "Chị Hương",
      submissionCode: "LG-SUB-261209-B202",
      title: "Cho thuê nhà phố Biên Hòa",
      status: "NEEDS_INFO",
      issueIds: ["MISSING_REAL_PHOTOS", "INCOMPLETE_DESCRIPTION"],
      moderationNote: "Nhờ chị bổ sung ảnh bếp và tiền cọc.",
      trackingUrl: "http://localhost:3001/tra-cuu-tin?ma=LG-SUB-261209-B202&token=abc",
      hotline: "0901 234 567",
    });

    expect(msg).not.toMatch(/[—–]/);
    expect(msg).toContain("LG-SUB-261209-B202");
    expect(msg).toContain("Thiếu ảnh chụp thực tế rõ nét");
    expect(msg).toContain("Nhờ chị bổ sung ảnh bếp và tiền cọc.");
    expect(msg).toContain("http://localhost:3001/tra-cuu-tin?ma=LG-SUB-261209-B202&token=abc");
  });

  it("reports ZALO_ONLY or EMAIL_UNCONFIGURED accurately when sending email", async () => {
    const noEmail = await sendCustomerModerationEmail({
      to: "",
      brandName: "LOGEN",
      subject: "Test",
      text: "Body",
      trackingUrl: "http://localhost:3001/tra-cuu-tin",
      submissionCode: "LG-SUB-1",
      status: "NEEDS_INFO",
    });
    expect(noEmail.channel).toBe("ZALO_ONLY");
    expect(noEmail.delivered).toBe(false);

    const prevResend = process.env.RESEND_API_KEY;
    const prevWebhook = process.env.EMAIL_WEBHOOK_URL;
    const prevGmailUser = process.env.GMAIL_USER;
    const prevGmailPass = process.env.GMAIL_APP_PASSWORD;
    const prevSmtpHost = process.env.SMTP_HOST;
    const prevProvider = process.env.EMAIL_PROVIDER;
    delete process.env.RESEND_API_KEY;
    delete process.env.EMAIL_WEBHOOK_URL;
    delete process.env.GMAIL_USER;
    delete process.env.GMAIL_APP_PASSWORD;
    delete process.env.SMTP_HOST;
    delete process.env.EMAIL_PROVIDER;

    const noProvider = await sendCustomerModerationEmail({
      to: "khach@example.com",
      brandName: "LOGEN",
      subject: "Test",
      text: "Body",
      trackingUrl: "http://localhost:3001/tra-cuu-tin",
      submissionCode: "LG-SUB-1",
      status: "NEEDS_INFO",
    });
    expect(noProvider.channel).toBe("EMAIL_UNCONFIGURED");
    expect(noProvider.delivered).toBe(false);
    expect(noProvider.detail).not.toContain(".env");
    expect(noProvider.detail).not.toContain("RESEND_API_KEY");

    if (prevResend !== undefined) process.env.RESEND_API_KEY = prevResend;
    if (prevWebhook !== undefined) process.env.EMAIL_WEBHOOK_URL = prevWebhook;
    if (prevGmailUser !== undefined) process.env.GMAIL_USER = prevGmailUser;
    if (prevGmailPass !== undefined) process.env.GMAIL_APP_PASSWORD = prevGmailPass;
    if (prevSmtpHost !== undefined) process.env.SMTP_HOST = prevSmtpHost;
    if (prevProvider !== undefined) process.env.EMAIL_PROVIDER = prevProvider;
  });

  it("completes full owner submit -> admin NEEDS_INFO notify -> guest lookup & self-fix -> admin publish lock", async () => {
    const submitRes = await submitListing(
      new Request("http://localhost:3001/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.1.1" },
        body: JSON.stringify({
          transactionType: "RENT",
          propertyType: "Căn hộ",
          region: "TP.HCM",
          district: "Quận 7",
          address: "45 Nguyễn Hữu Thọ",
          areaSqm: 72,
          bedrooms: 2,
          bathrooms: 2,
          orientation: "Nam",
          priceMillion: 16,
          title: "Cho thuê căn hộ 2PN Sunrise City",
          legalStatus: "Sổ hồng riêng",
          description: "Thiếu thông tin cọc",
          images: ["/images/seed/listing-apt-living.webp"],
          privateDocImages: ["seed/sample-redacted-doc.png"],
          ownerName: "Anh Nam",
          ownerPhone: "0905123456",
          ownerEmail: "nam@example.com",
          consent: true,
          website: "",
        }),
      }),
    );
    expect(submitRes.status).toBe(201);
    const submitData = await submitRes.json();
    createdIds.push(submitData.id);
    expect(submitData.trackingToken).toBeTruthy();
    expect(submitData.trackingPath).toContain(submitData.submissionCode);

    const loginRes = await adminLogin(
      new Request("http://localhost:3001/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: adminEmail, password: adminPassword }),
      }),
    );
    const cookie = extractCookie(loginRes.headers.get("set-cookie"));

    const needsInfoRes = await patchAdminListing(
      new Request(`http://localhost:3001/api/admin/listings/${submitData.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", cookie },
        body: JSON.stringify({
          status: "NEEDS_INFO",
          moderationIssues: ["MISSING_REAL_PHOTOS", "INCOMPLETE_DESCRIPTION"],
          moderationNote: "Bổ sung ảnh bếp và ghi rõ tiền cọc 2 tháng.",
        }),
      }),
      { params: Promise.resolve({ id: submitData.id }) },
    );
    expect(needsInfoRes.status).toBe(200);
    const needsInfoData = await needsInfoRes.json();
    expect(needsInfoData.item.status).toBe("NEEDS_INFO");
    expect(needsInfoData.item.customerNotifiedAt).toBeTruthy();
    expect(needsInfoData.notification.zaloLink).toBe("https://zalo.me/0905123456");
    expect(needsInfoData.notification.message).toContain(submitData.submissionCode);

    // Wrong phone is rejected cleanly with 404
    const badLookup = await lookupSubmission(
      new Request("http://localhost:3001/api/submissions/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.1.2" },
        body: JSON.stringify({
          submissionCode: submitData.submissionCode,
          ownerPhone: "0905000000",
        }),
      }),
    );
    expect(badLookup.status).toBe(404);

    // Valid phone unlocks dossier and feedback
    const goodLookup = await lookupSubmission(
      new Request("http://localhost:3001/api/submissions/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.1.3" },
        body: JSON.stringify({
          submissionCode: submitData.submissionCode,
          ownerPhone: "0905 123 456",
        }),
      }),
    );
    expect(goodLookup.status).toBe(200);
    const lookupData = await goodLookup.json();
    expect(lookupData.item.status).toBe("NEEDS_INFO");
    expect(lookupData.item.moderationIssues).toEqual([
      "MISSING_REAL_PHOTOS",
      "INCOMPLETE_DESCRIPTION",
    ]);
    expect(lookupData.item.canEdit).toBe(true);

    // Guest self-fixes and sends forbidden fields (status: PUBLISHED, featured: true)
    const resubmitRes = await resubmitTrack(
      new Request("http://localhost:3001/api/submissions/track", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.1.4" },
        body: JSON.stringify({
          submissionCode: submitData.submissionCode,
          token: lookupData.item.editToken,
          transactionType: "RENT",
          propertyType: "Căn hộ",
          region: "TP.HCM",
          district: "Quận 7",
          address: "45 Nguyễn Hữu Thọ, Tân Hưng",
          areaSqm: 72,
          bedrooms: 2,
          bathrooms: 2,
          orientation: "Nam",
          priceMillion: 16,
          title: "Cho thuê căn hộ 2PN Sunrise City đủ nội thất",
          legalStatus: "Sổ hồng riêng",
          description: "Đủ nội thất, cọc 2 tháng, hợp đồng tối thiểu 1 năm.",
          images: ["/images/seed/listing-apt-living.webp", "/images/seed/hero-tower.webp"],
          privateDocImages: ["seed/sample-redacted-doc.png"],
          ownerName: "Anh Nam",
          ownerEmail: "nam@example.com",
          status: "PUBLISHED",
          featured: true,
        }),
      }),
    );
    expect(resubmitRes.status).toBe(200);
    const resubmitData = await resubmitRes.json();
    expect(resubmitData.item.status).toBe("PENDING");
    expect(resubmitData.item.moderationIssues).toEqual([]);

    // Confirm DB ignored forbidden status/featured injection
    const dbAfterFix = await prisma.listing.findUnique({ where: { id: submitData.id } });
    expect(dbAfterFix?.status).toBe("PENDING");
    expect(dbAfterFix?.featured).toBe(false);

    // Admin approves -> PUBLISHED
    const publishRes = await patchAdminListing(
      new Request(`http://localhost:3001/api/admin/listings/${submitData.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", cookie },
        body: JSON.stringify({ status: "PUBLISHED" }),
      }),
      { params: Promise.resolve({ id: submitData.id }) },
    );
    expect(publishRes.status).toBe(200);

    // Once PUBLISHED, guest cannot edit via tracking endpoint (409)
    const lockedResubmit = await resubmitTrack(
      new Request("http://localhost:3001/api/submissions/track", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.1.5" },
        body: JSON.stringify({
          submissionCode: submitData.submissionCode,
          token: lookupData.item.editToken,
          transactionType: "RENT",
          propertyType: "Căn hộ",
          region: "TP.HCM",
          district: "Quận 7",
          address: "45 Nguyễn Hữu Thọ",
          areaSqm: 72,
          legalStatus: "Sổ hồng riêng",
          ownerName: "Anh Nam",
        }),
      }),
    );
    expect(lockedResubmit.status).toBe(409);
  });
});
