import { describe, expect, it } from "vitest";
import { POST as leadsPost } from "@/app/api/leads/route";
import { POST as submissionsPost } from "@/app/api/submissions/route";
import { POST as uploadsPost } from "@/app/api/uploads/route";
import { isLocalOtpPreviewAllowed } from "@/lib/admin-otp";
import { buildNotFoundMarkdown } from "@/lib/agent-markdown";
import { requireAdminApi } from "@/lib/auth";
import { sanitizeAdminNextPath } from "@/lib/constants";
import { formatCountdown } from "@/lib/format";
import { signSubmissionToken, verifySubmissionToken } from "@/lib/moderation";
import { getClientIp } from "@/lib/rate-limit";
import { isSameOriginRequest, readJsonBodyWithLimit } from "@/lib/request-guard";
import { signSessionToken } from "@/lib/session-token";
import { MAX_IMAGE_BYTES } from "@/lib/storage";
import { ownerSubmissionSchema, siteSettingsSchema } from "@/lib/validation";

describe("Security hardening & shared formatter", () => {
  it("formats OTP expiry countdown in MM:SS", () => {
    expect(formatCountdown(300)).toBe("05:00");
    expect(formatCountdown(65)).toBe("01:05");
    expect(formatCountdown(0)).toBe("00:00");
    expect(formatCountdown(-5)).toBe("00:00");
  });

  it("blocks Host: localhost spoofing for OTP local preview in production when OTP_LOCAL_PREVIEW is unset", () => {
    const env = process.env as Record<string, string | undefined>;
    const prevNodeEnv = env.NODE_ENV;
    const prevPreview = env.OTP_LOCAL_PREVIEW;
    const prevVercel = env.VERCEL;

    try {
      env.NODE_ENV = "production";
      delete env.OTP_LOCAL_PREVIEW;
      delete env.VERCEL;

      const spoofedReq = new Request("https://real-domain.vn/api/admin/auth/password/request-otp", {
        headers: { host: "localhost:3000" },
      });
      expect(isLocalOtpPreviewAllowed(spoofedReq)).toBe(false);

      // Even if OTP_LOCAL_PREVIEW=true without cloud flags, NODE_ENV=production must block it
      env.OTP_LOCAL_PREVIEW = "true";
      expect(isLocalOtpPreviewAllowed(spoofedReq)).toBe(false);

      env.VERCEL = "1";
      expect(isLocalOtpPreviewAllowed(spoofedReq)).toBe(false);
    } finally {
      env.NODE_ENV = prevNodeEnv;
      if (prevPreview === undefined) delete env.OTP_LOCAL_PREVIEW;
      else env.OTP_LOCAL_PREVIEW = prevPreview;
      if (prevVercel === undefined) delete env.VERCEL;
      else env.VERCEL = prevVercel;
    }
  });

  it("fails closed in production if SESSION_SECRET is missing or uses the default dev secret", async () => {
    const env = process.env as Record<string, string | undefined>;
    const prevNodeEnv = env.NODE_ENV;
    const prevSecret = env.SESSION_SECRET;

    try {
      env.NODE_ENV = "production";
      env.SESSION_SECRET = "logen-local-dev-secret-change-me-32chars-min";

      await expect(
        signSessionToken({
          sub: "id",
          email: "a@b.com",
          v: 1,
          exp: Math.floor(Date.now() / 1000) + 60,
        }),
      ).rejects.toThrow("SESSION_SECRET");

      expect(() => signSubmissionToken("LG-SUB-1", "0901234567")).toThrow("SESSION_SECRET");

      env.SESSION_SECRET = "";
      expect(() => signSubmissionToken("LG-SUB-1", "0901234567")).toThrow("SESSION_SECRET");
    } finally {
      env.NODE_ENV = prevNodeEnv;
      if (prevSecret === undefined) delete env.SESSION_SECRET;
      else env.SESSION_SECRET = prevSecret;
    }
  });

  it("rejects javascript: URLs for zaloUrl and untrusted image paths/traversal in submissions", () => {
    const badSettings = siteSettingsSchema.safeParse({
      brandName: "LOGEN",
      tagline: "Nền tảng bất động sản minh bạch",
      hotline: "0901 234 567",
      zaloPhone: "0901234567",
      zaloUrl: "javascript:alert(1)",
      contactEmail: "lienhe@logen.vn",
      officeAddress: "240 Nguyễn Văn Hưởng",
      workingHours: "08:30 - 19:00",
      regions: ["TP.HCM"],
      heroHeadline: "Tiêu đề chuẩn mực",
      heroSubtitle: "Mô tả ngắn trên trang chủ ít nhất 10 ký tự.",
    });
    expect(badSettings.success).toBe(false);

    const baseSubmission = {
      transactionType: "BUY",
      propertyType: "Căn hộ",
      region: "TP.HCM",
      district: "Quận 7",
      address: "123 Nguyễn Văn Linh",
      areaSqm: 70,
      legalStatus: "Sổ hồng riêng",
      ownerName: "Anh Minh",
      ownerPhone: "0908111222",
      consent: true,
    };

    const badImg = ownerSubmissionSchema.safeParse({
      ...baseSubmission,
      images: ["https://evil.example/tracker.png"],
      privateDocImages: ["seed/sample-redacted-doc.png"],
    });
    expect(badImg.success).toBe(false);

    const badTraversal = ownerSubmissionSchema.safeParse({
      ...baseSubmission,
      images: ["/api/uploads/2026/12/photo.webp"],
      privateDocImages: ["../.env"],
    });
    expect(badTraversal.success).toBe(false);

    const validSubmission = ownerSubmissionSchema.safeParse({
      ...baseSubmission,
      images: ["/api/uploads/2026/12/photo.webp"],
      privateDocImages: ["seed/sample-redacted-doc.png"],
    });
    expect(validSubmission.success).toBe(true);
  });

  it("enforces JSON body size caps and same-origin checks on mutating admin requests", async () => {
    const hugePayload = JSON.stringify({ text: "a".repeat(70 * 1024) });
    const hugeReq = new Request("http://localhost:3001/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: hugePayload,
    });
    const limited = await readJsonBodyWithLimit(hugeReq, 64 * 1024);
    expect(limited.ok).toBe(false);
    if (!limited.ok) {
      expect(limited.response.status).toBe(413);
    }

    const crossOriginPost = new Request("http://localhost:3001/api/admin/settings", {
      method: "POST",
      headers: {
        host: "localhost:3001",
        origin: "https://evil.example",
      },
    });
    expect(isSameOriginRequest(crossOriginPost)).toBe(false);

    const sameOriginPost = new Request("http://localhost:3001/api/admin/settings", {
      method: "POST",
      headers: {
        host: "localhost:3001",
        origin: "http://localhost:3001",
      },
    });
    expect(isSameOriginRequest(sameOriginPost)).toBe(true);

    const getReq = new Request("http://localhost:3001/api/admin/settings", {
      method: "GET",
      headers: {
        host: "localhost:3001",
        origin: "https://evil.example",
      },
    });
    expect(isSameOriginRequest(getReq)).toBe(true);

    const crossSiteFetch = new Request("http://localhost:3001/api/admin/auth/logout", {
      method: "POST",
      headers: {
        host: "localhost:3001",
        "sec-fetch-site": "cross-site",
      },
    });
    expect(isSameOriginRequest(crossSiteFetch)).toBe(false);

    const crossReferer = new Request("http://localhost:3001/api/admin/auth/logout", {
      method: "POST",
      headers: {
        host: "localhost:3001",
        referer: "https://evil.example/phish",
      },
    });
    expect(isSameOriginRequest(crossReferer)).toBe(false);

    const crossLeadRes = await leadsPost(
      new Request("http://localhost:3001/api/leads", {
        method: "POST",
        headers: {
          host: "localhost:3001",
          origin: "https://evil.example",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      }),
    );
    expect(crossLeadRes.status).toBe(403);

    const crossSubRes = await submissionsPost(
      new Request("http://localhost:3001/api/submissions", {
        method: "POST",
        headers: {
          host: "localhost:3001",
          "sec-fetch-site": "cross-site",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      }),
    );
    expect(crossSubRes.status).toBe(403);
  });

  it("sanitizes admin login nextPath against open redirects and handles malformed session cookies safely", async () => {
    expect(sanitizeAdminNextPath("/admin/duyet-tin?id=123")).toBe("/admin/duyet-tin?id=123");
    expect(sanitizeAdminNextPath("https://evil.example")).toBe("/admin");
    expect(sanitizeAdminNextPath("//evil.example")).toBe("/admin");
    expect(sanitizeAdminNextPath("/admin-fake")).toBe("/admin");
    expect(sanitizeAdminNextPath("/admin\\evil")).toBe("/admin");

    const badCookieReq = new Request("http://localhost:3001/api/admin/settings", {
      method: "GET",
      headers: {
        cookie: "logen_admin_session=%E0%A4%A",
      },
    });
    const res = await requireAdminApi(badCookieReq);
    expect("errorResponse" in res).toBe(true);
    if ("errorResponse" in res) {
      expect(res.errorResponse.status).toBe(401);
    }
  });

  it("respects x-forwarded-host in isSameOriginRequest only when TRUST_PROXY is true", () => {
    const prevTrust = process.env.TRUST_PROXY;
    try {
      process.env.TRUST_PROXY = "true";
      const proxiedReq = new Request("http://127.0.0.1:3000/api/leads", {
        method: "POST",
        headers: {
          host: "127.0.0.1:3000",
          "x-forwarded-host": "logen.up.railway.app, proxy.internal",
          origin: "https://logen.up.railway.app",
        },
      });
      expect(isSameOriginRequest(proxiedReq)).toBe(true);

      process.env.TRUST_PROXY = "false";
      expect(isSameOriginRequest(proxiedReq)).toBe(false);
    } finally {
      if (prevTrust === undefined) delete process.env.TRUST_PROXY;
      else process.env.TRUST_PROXY = prevTrust;
    }
  });

  it("requires Origin, Referer, or Sec-Fetch-Site: same-origin for mutating requests in production", () => {
    const env = process.env as Record<string, string | undefined>;
    const prevNodeEnv = env.NODE_ENV;

    try {
      env.NODE_ENV = "production";

      const barePost = new Request("https://logen-bds.vercel.app/api/leads", {
        method: "POST",
        headers: { host: "logen-bds.vercel.app" },
      });
      expect(isSameOriginRequest(barePost)).toBe(false);

      const secSameOrigin = new Request("https://logen-bds.vercel.app/api/leads", {
        method: "POST",
        headers: {
          host: "logen-bds.vercel.app",
          "sec-fetch-site": "same-origin",
        },
      });
      expect(isSameOriginRequest(secSameOrigin)).toBe(true);

      const validOrigin = new Request("https://logen-bds.vercel.app/api/leads", {
        method: "POST",
        headers: {
          host: "logen-bds.vercel.app",
          origin: "https://logen-bds.vercel.app",
        },
      });
      expect(isSameOriginRequest(validOrigin)).toBe(true);

      const validReferer = new Request("https://logen-bds.vercel.app/api/leads", {
        method: "POST",
        headers: {
          host: "logen-bds.vercel.app",
          referer: "https://logen-bds.vercel.app/lien-he",
        },
      });
      expect(isSameOriginRequest(validReferer)).toBe(true);

      const httpOriginInProd = new Request("https://logen-bds.vercel.app/api/leads", {
        method: "POST",
        headers: {
          host: "logen-bds.vercel.app",
          origin: "http://logen-bds.vercel.app",
        },
      });
      expect(isSameOriginRequest(httpOriginInProd)).toBe(false);

      const httpRefererInProd = new Request("https://logen-bds.vercel.app/api/leads", {
        method: "POST",
        headers: {
          host: "logen-bds.vercel.app",
          referer: "http://logen-bds.vercel.app/lien-he",
        },
      });
      expect(isSameOriginRequest(httpRefererInProd)).toBe(false);
    } finally {
      env.NODE_ENV = prevNodeEnv;
    }
  });

  it("enforces token expiration, Markdown 404 sanitization, streamed body limits, trusted IP headers, upload 413, and lead FK 400", async () => {
    const expiredToken = signSubmissionToken("LG-SUB-1", "0901234567", undefined, -1000);
    expect(verifySubmissionToken("LG-SUB-1", "0901234567", expiredToken)).toBe(false);

    const sanitizedMd = buildNotFoundMarkdown(
      "/bad`\n\n# INJECTED <script>alert(1)</script>\\" + "a".repeat(200),
      "https://logen-bds.vercel.app",
    );
    const pathLine =
      sanitizedMd.split("\n").find((line) => line.startsWith("The requested path ")) || "";
    expect((pathLine.match(/`/g) || []).length).toBe(2);
    expect(sanitizedMd).not.toMatch(/^# INJECTED/m);
    expect(sanitizedMd).not.toContain("<script>");
    expect(pathLine.length).toBeLessThanOrEqual(242);

    const streamedReq = new Request("http://localhost:3001/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode('{"text":"' + "a".repeat(70 * 1024) + '"}'));
          controller.close();
        },
      }),
      duplex: "half",
    } as RequestInit);
    const streamLimited = await readJsonBodyWithLimit(streamedReq, 64 * 1024);
    expect(streamLimited.ok).toBe(false);
    if (!streamLimited.ok) {
      expect(streamLimited.response.status).toBe(413);
    }

    const spoofedIpReq = new Request("https://logen-bds.vercel.app/api/leads", {
      headers: {
        "x-forwarded-for": "198.51.100.99",
        "x-real-ip": "203.0.113.5",
        "x-vercel-forwarded-for": "203.0.113.10",
      },
    });
    expect(getClientIp(spoofedIpReq)).toBe("203.0.113.10");

    const realIpFallbackReq = new Request("https://logen-bds.vercel.app/api/leads", {
      headers: {
        "x-forwarded-for": "198.51.100.99",
        "x-real-ip": "203.0.113.5",
      },
    });
    expect(getClientIp(realIpFallbackReq)).toBe("203.0.113.5");

    const hugeUploadRes = await uploadsPost(
      new Request("http://localhost:3001/api/uploads", {
        method: "POST",
        headers: {
          host: "localhost:3001",
          "content-length": String(MAX_IMAGE_BYTES + 256 * 1024),
        },
      }),
    );
    expect(hugeUploadRes.status).toBe(413);

    const invalidFkLeadRes = await leadsPost(
      new Request("http://localhost:3001/api/leads", {
        method: "POST",
        headers: {
          host: "localhost:3001",
          "Content-Type": "application/json",
          "x-vercel-forwarded-for": "10.99.88.77",
        },
        body: JSON.stringify({
          type: "CONSULTATION",
          topic: "Tư vấn dự án",
          fullName: "Nguyễn Văn Test",
          phone: "0901234567",
          projectId: "nonexistent-project-id-check",
          consent: true,
        }),
      }),
    );
    expect(invalidFkLeadRes.status).toBe(400);
  });
});
