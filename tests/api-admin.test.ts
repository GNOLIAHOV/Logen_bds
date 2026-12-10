import { describe, it, expect, afterAll } from "vitest";
import { prisma } from "@/lib/db";
import { GET as getPrivateFile } from "@/app/api/admin/private-files/[...path]/route";
import { POST as adminLogin } from "@/app/api/admin/auth/login/route";
import { POST as requestPasswordOtp } from "@/app/api/admin/auth/password/request-otp/route";
import { POST as changePassword } from "@/app/api/admin/auth/password/route";
import { GET as getAdminSettings } from "@/app/api/admin/settings/route";
import { PATCH as patchAdminListing } from "@/app/api/admin/listings/[id]/route";
import { DELETE as deleteAdminArticle } from "@/app/api/admin/articles/[id]/route";
import { DELETE as deleteAdminLead } from "@/app/api/admin/leads/[id]/route";
import { SESSION_COOKIE_NAME } from "@/lib/session-token";
import { hashPassword } from "@/lib/password";

let tempAdminListingId: string | null = null;
const adminEmail = process.env.ADMIN_EMAIL || "admin@logen.vn";
const adminPassword = process.env.ADMIN_PASSWORD || "LogenAdmin@2026";

function extractCookie(setCookieHeader: string | null): string {
  if (!setCookieHeader) return "";
  const pair = setCookieHeader.split(";")[0];
  return pair || "";
}

afterAll(async () => {
  if (tempAdminListingId) {
    await prisma.listing.delete({ where: { id: tempAdminListingId } }).catch(() => {});
  }
  await prisma.adminOtpChallenge.deleteMany({}).catch(() => {});
  await prisma.adminUser.update({
    where: { email: adminEmail },
    data: { passwordHash: hashPassword(adminPassword), sessionVersion: 1 },
  });
});

describe("Admin API routes", () => {
  it("protects /api/admin/private-files with 401 when unauthenticated and serves 200 with valid cookie", async () => {
    const unauthReq = new Request(
      "http://localhost/api/admin/private-files/seed/sample-redacted-doc.png",
    );
    const unauthRes = await getPrivateFile(unauthReq, {
      params: Promise.resolve({ path: ["seed", "sample-redacted-doc.png"] }),
    });
    expect(unauthRes.status).toBe(401);

    const loginReq = new Request("http://localhost/api/admin/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminEmail, password: adminPassword }),
    });
    const loginRes = await adminLogin(loginReq);
    expect(loginRes.status).toBe(200);
    const cookie = extractCookie(loginRes.headers.get("set-cookie"));
    expect(cookie).toContain(`${SESSION_COOKIE_NAME}=`);

    const authReq = new Request(
      "http://localhost/api/admin/private-files/seed/sample-redacted-doc.png",
      { headers: { cookie } },
    );
    const authRes = await getPrivateFile(authReq, {
      params: Promise.resolve({ path: ["seed", "sample-redacted-doc.png"] }),
    });
    expect(authRes.status).toBe(200);
    expect(authRes.headers.get("content-type")).toBe("image/png");
  });

  it("approves a PENDING listing and sets publishedAt", async () => {
    const created = await prisma.listing.create({
      data: {
        slug: "test-pending-approval-" + Date.now(),
        code: "LG-MB-TEST1",
        title: "Tin chờ duyệt thử nghiệm",
        transactionType: "BUY",
        propertyType: "Căn hộ",
        region: "TP.HCM",
        district: "Quận 7",
        address: "Test address",
        priceMillion: 3500,
        areaSqm: 65,
        legalStatus: "Sổ hồng riêng",
        status: "PENDING",
        source: "OWNER_SUBMISSION",
      },
    });
    tempAdminListingId = created.id;

    const loginRes = await adminLogin(
      new Request("http://localhost/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: adminEmail, password: adminPassword }),
      }),
    );
    const cookie = extractCookie(loginRes.headers.get("set-cookie"));

    const patchRes = await patchAdminListing(
      new Request(`http://localhost/api/admin/listings/${created.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", cookie },
        body: JSON.stringify({ status: "PUBLISHED", title: "Tin đã chuẩn hóa" }),
      }),
      { params: Promise.resolve({ id: created.id }) },
    );
    expect(patchRes.status).toBe(200);
    const updated = await patchRes.json();
    expect(updated.item.status).toBe("PUBLISHED");
    expect(updated.item.publishedAt).toBeTruthy();
  });

  it("returns 404 when deleting non-existent article or lead IDs", async () => {
    const loginRes = await adminLogin(
      new Request("http://localhost/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.8.1" },
        body: JSON.stringify({ email: adminEmail, password: adminPassword }),
      }),
    );
    expect(loginRes.status).toBe(200);
    const cookie = extractCookie(loginRes.headers.get("set-cookie"));

    const articleRes = await deleteAdminArticle(
      new Request("http://localhost/api/admin/articles/non-existent-id", {
        method: "DELETE",
        headers: { cookie },
      }),
      { params: Promise.resolve({ id: "non-existent-id" }) },
    );
    expect(articleRes.status).toBe(404);

    const leadRes = await deleteAdminLead(
      new Request("http://localhost/api/admin/leads/non-existent-id", {
        method: "DELETE",
        headers: { cookie },
      }),
      { params: Promise.resolve({ id: "non-existent-id" }) },
    );
    expect(leadRes.status).toBe(404);
  });

  it("revokes old session cookies immediately when Admin changes password via 2-step OTP", async () => {
    await prisma.adminOtpChallenge.deleteMany({});

    const loginRes = await adminLogin(
      new Request("http://localhost/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.9.1" },
        body: JSON.stringify({ email: adminEmail, password: adminPassword }),
      }),
    );
    const oldCookie = extractCookie(loginRes.headers.get("set-cookie"));

    // Without OTP must be rejected cleanly
    const blockedRes = await changePassword(
      new Request("http://localhost/api/admin/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: oldCookie, "x-forwarded-for": "10.0.9.2" },
        body: JSON.stringify({
          email: adminEmail,
          currentPassword: adminPassword,
          newPassword: "NewLogenPass@2026",
        }),
      }),
    );
    expect(blockedRes.status).toBe(400);

    // Step 1: check email exists and request OTP
    const otpReqRes = await requestPasswordOtp(
      new Request("http://localhost/api/admin/auth/password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: oldCookie, "x-forwarded-for": "10.0.9.3" },
        body: JSON.stringify({
          email: adminEmail,
          currentPassword: adminPassword,
        }),
      }),
    );
    expect(otpReqRes.status).toBe(200);
    const otpData = await otpReqRes.json();
    expect(otpData.emailExists).toBe(true);
    expect(otpData.devOtpPreview).toMatch(/^\d{6}$/);

    // Step 2: verify OTP and rotate password
    const rotateRes = await changePassword(
      new Request("http://localhost/api/admin/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: oldCookie, "x-forwarded-for": "10.0.9.4" },
        body: JSON.stringify({
          email: adminEmail,
          currentPassword: adminPassword,
          newPassword: "NewLogenPass@2026",
          otpCode: otpData.devOtpPreview,
          challengeId: otpData.challengeId,
        }),
      }),
    );
    expect(rotateRes.status).toBe(200);
    const newCookie = extractCookie(rotateRes.headers.get("set-cookie"));

    const oldSessionRes = await getAdminSettings(
      new Request("http://localhost/api/admin/settings", {
        headers: { cookie: oldCookie },
      }),
    );
    expect(oldSessionRes.status).toBe(401);

    const newSessionRes = await getAdminSettings(
      new Request("http://localhost/api/admin/settings", {
        headers: { cookie: newCookie },
      }),
    );
    expect(newSessionRes.status).toBe(200);
  });
});
