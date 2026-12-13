import { describe, expect, it } from "vitest";
import { GET as getAgentMarkdown } from "@/app/api/agent/markdown/route";
import { GET as getLlmsTxt } from "@/app/llms.txt/route";
import { prefersMarkdown } from "@/lib/agent-markdown";
import { getSiteSettings } from "@/lib/site-settings";
import { buildHomeOrganizationJsonLd, serializeJsonLd } from "@/lib/structured-data";

describe("Agent readiness helpers & routes", () => {
  it("parses Accept header for Markdown content negotiation accurately", () => {
    expect(prefersMarkdown("text/markdown")).toBe(true);
    expect(prefersMarkdown("text/markdown, text/html;q=0.8")).toBe(true);
    expect(prefersMarkdown("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")).toBe(
      false,
    );
    expect(prefersMarkdown("text/html;q=0.9, text/markdown;q=0.5")).toBe(false);
    expect(prefersMarkdown("text/markdown;q=0")).toBe(false);
    expect(prefersMarkdown(null)).toBe(false);
  });

  it("builds valid Schema.org RealEstateAgent + Organization JSON-LD and escapes HTML safely", async () => {
    const settings = await getSiteSettings();
    const jsonLd = buildHomeOrganizationJsonLd(settings, "https://logen-bds.vercel.app");
    const graph = jsonLd["@graph"] as Array<Record<string, unknown>>;

    expect(Array.isArray(graph)).toBe(true);
    const org = graph[0];
    expect(org["@type"]).toEqual(["RealEstateAgent", "Organization"]);
    expect(org.name).toBe(settings.brandName);
    expect(org.telephone).toBe(settings.hotline);
    expect(org.email).toBe(settings.contactEmail);
    expect((org.address as Record<string, unknown>)["@type"]).toBe("PostalAddress");
    expect((org.address as Record<string, unknown>).streetAddress).toBe(settings.officeAddress);
    expect(org.serviceType).toBe("Bất động sản");
    expect(org.keywords).toEqual(expect.arrayContaining(["bất động sản", "dự án bất động sản"]));
    expect(org.knowsAbout).toEqual(expect.arrayContaining(["pháp lý bất động sản"]));
    expect(Array.isArray(org.makesOffer)).toBe(true);
    expect((org.makesOffer as unknown[]).length).toBe(3);

    const escaped = serializeJsonLd({ test: "<script>alert(1)</script>" });
    expect(escaped).not.toContain("<script>");
    expect(escaped).toContain("\\u003cscript>");
  });

  it("serves /llms.txt with When-to-use guidance and canonical paths", async () => {
    const res = await getLlmsTxt();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/markdown");

    const text = await res.text();
    expect(text).toContain("## When to use");
    expect(text).toContain("/du-an");
    expect(text).toContain("/san-pham");
    expect(text).toContain("/sitemap.xml");
  });

  it("serves 200 Markdown for homepage and 404 Markdown with discovery links for unknown paths", async () => {
    const homeRes = await getAgentMarkdown(
      new Request("https://logen-bds.vercel.app/api/agent/markdown?path=/"),
    );
    expect(homeRes.status).toBe(200);
    expect(homeRes.headers.get("content-type")).toContain("text/markdown");
    expect(homeRes.headers.get("vary")).toContain("Accept");
    const homeText = await homeRes.text();
    expect(homeText.length).toBeGreaterThan(200);
    expect(homeText).toContain("/du-an");

    const notFoundRes = await getAgentMarkdown(
      new Request(
        "https://logen-bds.vercel.app/api/agent/markdown?path=/__ora-404-probe-test",
      ),
    );
    expect(notFoundRes.status).toBe(404);
    expect(notFoundRes.headers.get("content-type")).toContain("text/markdown");
    expect(notFoundRes.headers.get("vary")).toContain("Accept");
    const notFoundText = await notFoundRes.text();
    expect(notFoundText.length).toBeGreaterThan(20);
    expect(notFoundText).toContain("/llms.txt");
    expect(notFoundText).toContain("/sitemap.xml");
  });
});
