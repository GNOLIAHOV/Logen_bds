import {
  ARTICLE_CATEGORY_LABELS,
  formatPriceMillion,
  PROJECT_STATUS_LABELS,
  TRANSACTION_LABELS,
} from "@/lib/format";
import type { SiteSettingDTO } from "@/lib/site-settings";

export interface AgentProjectSummary {
  slug: string;
  code: string;
  name: string;
  status: string;
  region: string;
  district: string;
  address: string;
  propertyType: string;
  priceLabel: string;
  areaScale: string;
  legalStatus: string;
  handoverTime: string;
  summary: string;
  featured: boolean;
}

export interface AgentListingSummary {
  slug: string;
  code: string;
  title: string;
  transactionType: string;
  propertyType: string;
  region: string;
  district: string;
  address: string;
  priceMillion: number | null;
  areaSqm: number;
  bedrooms: number | null;
  bathrooms: number | null;
  legalStatus: string;
  featured: boolean;
}

export interface AgentArticleSummary {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  readingMinutes: number;
  publishedAtIso: string;
}

export interface AgentMarkdownContext {
  baseUrl: string;
  settings: SiteSettingDTO;
  projects: AgentProjectSummary[];
  listings: AgentListingSummary[];
  articles: AgentArticleSummary[];
}

function parseQualityFactor(params: string[]): number {
  for (const part of params) {
    const trimmed = part.trim().toLowerCase();
    if (trimmed.startsWith("q=")) {
      const q = Number(trimmed.slice(2));
      if (Number.isFinite(q)) {
        return Math.max(0, Math.min(1, q));
      }
      return 0;
    }
  }
  return 1;
}

/**
 * Returns true when the HTTP Accept header explicitly prefers text/markdown over text/html.
 */
export function prefersMarkdown(acceptHeader: string | null | undefined): boolean {
  if (!acceptHeader) return false;
  let markdownQ = 0;
  let htmlQ = 0;

  for (const item of acceptHeader.split(",")) {
    const parts = item.split(";");
    const mediaType = (parts[0] || "").trim().toLowerCase();
    if (!mediaType) continue;
    const q = parseQualityFactor(parts.slice(1));
    if (mediaType === "text/markdown" || mediaType === "text/x-markdown") {
      markdownQ = Math.max(markdownQ, q);
    } else if (mediaType === "text/html" || mediaType === "application/xhtml+xml") {
      htmlQ = Math.max(htmlQ, q);
    }
  }

  return markdownQ > 0 && markdownQ >= htmlQ;
}

/**
 * Generates llms.txt guidance with concrete When-to-use workflows and canonical URLs.
 */
export function buildLlmsTxt(ctx: AgentMarkdownContext): string {
  const base = ctx.baseUrl.replace(/\/+$/, "");
  const regions = ctx.settings.regions.join(", ");
  const featuredProjects = ctx.projects.slice(0, 6);
  const featuredListings = ctx.listings.slice(0, 8);

  const lines: string[] = [
    `# ${ctx.settings.brandName}`,
    "",
    `> ${ctx.settings.tagline}`,
    "",
    `${ctx.settings.brandName} operates verified real-estate project brokerage, apartment/house buy-sell-rent listings, and transaction legal/notary dossier services in ${regions}, Vietnam.`,
    "",
    "## When to use",
    "",
    `Use ${ctx.settings.brandName} when a user asks for:`,
    `- Vetted residential projects, apartments, townhouses, villas, or residential land plots in ${regions} with explicit legal status (Sổ hồng riêng, HĐMB, Giấy phép xây dựng).`,
    "- Checking Vietnamese real-estate transaction paperwork requirements, deposit verification, notary handover steps, or mortgage estimation before signing.",
    "- Comparing up to 3 curated listings side by side or submitting an owner property for legal moderation before public listing.",
    `- Contacting a Vietnam real-estate advisor directly via hotline (${ctx.settings.hotline}), Zalo (${ctx.settings.zaloUrl}), email (${ctx.settings.contactEmail}), or consultation intake.`,
    "",
    `Do not use ${ctx.settings.brandName} for properties outside Vietnam or non-real-estate commerce.`,
    "",
    "## Core public pages",
    "",
    `- [Trang chủ (${ctx.settings.brandName})](${base}/): Featured real-estate catalog, projects, news, and quick filter.`,
    `- [Giới thiệu / About](${base}/about): Company overview, 4 operating principles, and regional footprint ([/gioi-thieu](${base}/gioi-thieu)).`,
    `- [Danh mục dự án](${base}/du-an): ${ctx.projects.length} projects with location, price range, legal progress, and floorplans.`,
    `- [Sản phẩm mua bán & cho thuê](${base}/san-pham): ${ctx.listings.length} active published listings with legal verification status.`,
    `- [Dịch vụ pháp lý & công chứng](${base}/dich-vu): Interactive legal document checklist and notary/title-transfer support.`,
    `- [Đăng tin chủ nhà](${base}/dang-tin): Property submission portal for homeowners and tracking via [/tra-cuu-tin](${base}/tra-cuu-tin).`,
    `- [Tin tức & kinh nghiệm](${base}/tin-tuc): ${ctx.articles.length} market and legal guides.`,
    `- [Liên hệ / Contact](${base}/contact): Consultation intake form and office contact details ([/lien-he](${base}/lien-he)).`,
    `- [Chính sách bảo mật / Privacy](${base}/privacy): Data handling policy for customer contacts and private legal documents ([/chinh-sach-bao-mat](${base}/chinh-sach-bao-mat)).`,
    `- [Sitemap](${base}/sitemap.xml): Full XML sitemap of public routes and items.`,
    "",
    "## Contact details",
    "",
    `- Brand: ${ctx.settings.brandName}`,
    `- Hotline: ${ctx.settings.hotline}`,
    `- Email: ${ctx.settings.contactEmail}`,
    `- Zalo: ${ctx.settings.zaloUrl}`,
    `- Office: ${ctx.settings.officeAddress}`,
    `- Hours: ${ctx.settings.workingHours}`,
  ];

  if (featuredProjects.length > 0) {
    lines.push("", "## Featured projects", "");
    for (const p of featuredProjects) {
      lines.push(
        `- [${p.name}](${base}/du-an/${p.slug}): ${p.propertyType} in ${p.district}, ${p.region}, ${p.priceLabel}, legal: ${p.legalStatus}.`,
      );
    }
  }

  if (featuredListings.length > 0) {
    lines.push("", "## Open listings sample", "");
    for (const l of featuredListings) {
      const price = formatPriceMillion(l.priceMillion, l.transactionType);
      lines.push(
        `- [${l.title}](${base}/san-pham/${l.slug}): ${l.propertyType} (${TRANSACTION_LABELS[l.transactionType] || l.transactionType}), ${l.areaSqm} m², ${price}, legal: ${l.legalStatus}.`,
      );
    }
  }

  return `${lines.join("\n")}\n`;
}

/**
 * Generates clean Markdown representation for the Logen homepage when requested with Accept: text/markdown.
 */
export function buildHomeMarkdown(ctx: AgentMarkdownContext): string {
  const base = ctx.baseUrl.replace(/\/+$/, "");
  const regions = ctx.settings.regions.join(", ");

  const lines: string[] = [
    `# ${ctx.settings.brandName} | ${ctx.settings.heroHeadline}`,
    "",
    ctx.settings.heroSubtitle,
    "",
    `- Areas served: ${regions}`,
    `- Active projects: ${ctx.projects.length}`,
    `- Published listings: ${ctx.listings.length}`,
    `- Published guides: ${ctx.articles.length}`,
    "",
    "## Core services",
    "",
    `- [Dự án nổi bật](${base}/du-an): Curated apartment, villa, and townhouse projects with legal status and handover schedule.`,
    `- [Sản phẩm mua bán & cho thuê](${base}/san-pham): Vetted properties across ${regions}.`,
    `- [Dịch vụ pháp lý & công chứng](${base}/dich-vu): Paperwork verification, deposit review, and title transfer support.`,
    `- [Gửi tin chính chủ](${base}/dang-tin): Submit property photos and private legal documents for review.`,
    "",
    "## Featured projects",
    "",
  ];

  for (const p of ctx.projects.slice(0, 4)) {
    const statusLabel = PROJECT_STATUS_LABELS[p.status] || p.status;
    lines.push(
      `- [${p.name}](${base}/du-an/${p.slug}) (${statusLabel}, ${p.district}, ${p.region}) | ${p.priceLabel} | Pháp lý: ${p.legalStatus}`,
    );
  }

  lines.push("", "## Open listings", "");
  for (const l of ctx.listings.slice(0, 4)) {
    const price = formatPriceMillion(l.priceMillion, l.transactionType);
    lines.push(
      `- [${l.title}](${base}/san-pham/${l.slug}) (${l.district}, ${l.region}) | ${l.areaSqm} m² | ${price} | Pháp lý: ${l.legalStatus}`,
    );
  }

  lines.push("", "## Latest news & guides", "");
  for (const a of ctx.articles.slice(0, 3)) {
    const catLabel = ARTICLE_CATEGORY_LABELS[a.category] || a.category;
    lines.push(
      `- [${a.title}](${base}/tin-tuc/${a.slug}) (${catLabel}, ${a.readingMinutes} phút đọc)`,
    );
  }

  lines.push(
    "",
    "## Contact & trust pages",
    "",
    `- Hotline: ${ctx.settings.hotline} | Email: ${ctx.settings.contactEmail}`,
    `- Office: ${ctx.settings.officeAddress}`,
    `- [About (${ctx.settings.brandName})](${base}/about) | [Contact](${base}/contact) | [Privacy Policy](${base}/privacy)`,
    `- Agent instructions: [llms.txt](${base}/llms.txt) | Sitemap: [sitemap.xml](${base}/sitemap.xml)`,
  );

  return `${lines.join("\n")}\n`;
}

/**
 * Generates clean Markdown for known public static routes or detail pages; returns null if not found.
 */
export function buildPageMarkdownForPath(
  pathname: string,
  ctx: AgentMarkdownContext,
): string | null {
  const base = ctx.baseUrl.replace(/\/+$/, "");
  const clean = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");

  if (clean === "/") {
    return buildHomeMarkdown(ctx);
  }

  if (clean === "/gioi-thieu" || clean === "/about") {
    return [
      `# Giới thiệu về ${ctx.settings.brandName}`,
      "",
      ctx.settings.tagline,
      "",
      `- Khu vực hoạt động: ${ctx.settings.regions.join(", ")}`,
      `- Văn phòng: ${ctx.settings.officeAddress}`,
      `- Giờ làm việc: ${ctx.settings.workingHours}`,
      `- Hotline: ${ctx.settings.hotline} | Email: ${ctx.settings.contactEmail}`,
      "",
      "## Nguyên tắc làm việc",
      "",
      "- Pháp lý minh bạch: Ghi rõ tình trạng sổ hồng, hợp đồng mua bán ngay trên từng dự án và sản phẩm.",
      "- Thông tin đúng hiện trạng: Hình ảnh và diện tích khớp thực tế trước khi khách hẹn xem.",
      "- Chi phí báo trước: Liệt kê rõ thuế, phí công chứng trước khi đặt cọc.",
      "- Theo hồ sơ đến khi sang tên và bàn giao.",
      "",
      `Xem thêm: [Dự án](${base}/du-an) | [Liên hệ](${base}/contact) | [Chính sách bảo mật](${base}/privacy) | [llms.txt](${base}/llms.txt)`,
      "",
    ].join("\n");
  }

  if (clean === "/lien-he" || clean === "/contact") {
    return [
      `# Liên hệ ${ctx.settings.brandName}`,
      "",
      `Liên hệ trực tiếp để nhận tư vấn mua bán, cho thuê hoặc kiểm tra pháp lý bất động sản tại ${ctx.settings.regions.join(", ")}.`,
      "",
      `- Hotline: ${ctx.settings.hotline}`,
      `- Zalo: ${ctx.settings.zaloUrl}`,
      `- Email: ${ctx.settings.contactEmail}`,
      `- Địa chỉ văn phòng: ${ctx.settings.officeAddress}`,
      `- Giờ làm việc: ${ctx.settings.workingHours}`,
      "",
      `Trang gửi yêu cầu trực tuyến: ${base}/lien-he | [llms.txt](${base}/llms.txt)`,
      "",
    ].join("\n");
  }

  if (clean === "/chinh-sach-bao-mat" || clean === "/privacy") {
    return [
      `# Chính sách bảo mật thông tin | ${ctx.settings.brandName}`,
      "",
      `${ctx.settings.brandName} cam kết bảo mật thông tin cá nhân và hồ sơ pháp lý bất động sản do khách hàng cung cấp.`,
      "",
      "## Thông tin thu thập",
      "",
      "- Thông tin liên hệ tư vấn: họ tên, số điện thoại, email, khu vực quan tâm.",
      "- Thông tin ký gửi bất động sản: thông số tài sản, ảnh hiện trạng và ảnh giấy tờ pháp lý (Sổ hồng/Sổ đỏ/HĐMB).",
      "",
      "## Bảo vệ dữ liệu riêng tư",
      "",
      "- Ảnh giấy tờ pháp lý và số điện thoại chủ nhà được lưu tại phân vùng riêng tư, chỉ bộ phận quản trị đã xác thực mới xem được để đối chiếu hồ sơ.",
      "- Không chia sẻ, mua bán hoặc chuyển giao thông tin khách hàng cho bên thứ ba ngoài phạm vi hỗ trợ giao dịch được khách hàng đồng ý.",
      "",
      `## Yêu cầu chỉnh sửa hoặc xóa dữ liệu`,
      "",
      `- Hotline: ${ctx.settings.hotline} | Email: ${ctx.settings.contactEmail}`,
      `- Văn phòng: ${ctx.settings.officeAddress}`,
      "",
    ].join("\n");
  }

  if (clean === "/du-an") {
    const items = ctx.projects.map(
      (p) => `- [${p.name}](${base}/du-an/${p.slug}) | ${p.district}, ${p.region} | ${p.priceLabel} | ${p.legalStatus}`,
    );
    return [`# Danh mục dự án | ${ctx.settings.brandName}`, "", ...items, ""].join("\n");
  }

  if (clean === "/san-pham") {
    const items = ctx.listings.map((l) => {
      const price = formatPriceMillion(l.priceMillion, l.transactionType);
      return `- [${l.title}](${base}/san-pham/${l.slug}) | ${l.district}, ${l.region} | ${l.areaSqm} m² | ${price} | ${l.legalStatus}`;
    });
    return [`# Sản phẩm mua bán & cho thuê | ${ctx.settings.brandName}`, "", ...items, ""].join("\n");
  }

  if (clean === "/dich-vu") {
    return [
      `# Dịch vụ pháp lý, công chứng và giấy tờ | ${ctx.settings.brandName}`,
      "",
      "Hỗ trợ kiểm tra giấy tờ đặt cọc, rà soát quy hoạch/ngăn chặn, chuẩn bị hồ sơ công chứng chuyển nhượng và sang tên sổ hồng.",
      "",
      `Hotline hỗ trợ: ${ctx.settings.hotline} | [Liên hệ](${base}/lien-he) | [llms.txt](${base}/llms.txt)`,
      "",
    ].join("\n");
  }

  if (clean === "/tin-tuc") {
    const items = ctx.articles.map(
      (a) => `- [${a.title}](${base}/tin-tuc/${a.slug}) (${ARTICLE_CATEGORY_LABELS[a.category] || a.category})`,
    );
    return [`# Tin tức & kinh nghiệm | ${ctx.settings.brandName}`, "", ...items, ""].join("\n");
  }

  if (clean === "/dang-tin" || clean === "/tra-cuu-tin" || clean === "/so-sanh") {
    return [
      `# ${ctx.settings.brandName} | Tiện ích bất động sản`,
      "",
      `- [Gửi tin đăng mới](${base}/dang-tin)`,
      `- [Tra cứu & bổ sung hồ sơ](${base}/tra-cuu-tin)`,
      `- [Tin đã lưu & so sánh](${base}/so-sanh)`,
      "",
    ].join("\n");
  }

  if (clean.startsWith("/du-an/")) {
    const slug = clean.slice("/du-an/".length);
    const project = ctx.projects.find((p) => p.slug === slug);
    if (!project) return null;
    return [
      `# ${project.name}`,
      "",
      `- Mã dự án: ${project.code}`,
      `- Loại hình: ${project.propertyType}`,
      `- Khu vực: ${project.district}, ${project.region}`,
      `- Địa chỉ: ${project.address}`,
      `- Giá tham khảo: ${project.priceLabel}`,
      `- Quy mô: ${project.areaScale}`,
      `- Pháp lý: ${project.legalStatus}`,
      `- Bàn giao: ${project.handoverTime}`,
      "",
      project.summary,
      "",
      `[Xem toàn bộ dự án](${base}/du-an) | [Liên hệ tư vấn](${base}/lien-he)`,
      "",
    ].join("\n");
  }

  if (clean.startsWith("/san-pham/")) {
    const slug = clean.slice("/san-pham/".length);
    const listing = ctx.listings.find((l) => l.slug === slug);
    if (!listing) return null;
    const price = formatPriceMillion(listing.priceMillion, listing.transactionType);
    return [
      `# ${listing.title}`,
      "",
      `- Mã tin: ${listing.code}`,
      `- Nhu cầu: ${TRANSACTION_LABELS[listing.transactionType] || listing.transactionType}`,
      `- Loại hình: ${listing.propertyType}`,
      `- Khu vực: ${listing.district}, ${listing.region}`,
      `- Địa chỉ: ${listing.address}`,
      `- Diện tích: ${listing.areaSqm} m²`,
      `- Giá: ${price}`,
      `- Pháp lý: ${listing.legalStatus}`,
      "",
      `[Xem toàn bộ sản phẩm](${base}/san-pham) | [Liên hệ tư vấn](${base}/lien-he)`,
      "",
    ].join("\n");
  }

  if (clean.startsWith("/tin-tuc/")) {
    const slug = clean.slice("/tin-tuc/".length);
    const article = ctx.articles.find((a) => a.slug === slug);
    if (!article) return null;
    return [
      `# ${article.title}`,
      "",
      `- Chuyên mục: ${ARTICLE_CATEGORY_LABELS[article.category] || article.category}`,
      `- Thời gian đọc: ${article.readingMinutes} phút`,
      "",
      article.excerpt,
      "",
      `[Xem toàn bộ tin tức](${base}/tin-tuc) | [llms.txt](${base}/llms.txt)`,
      "",
    ].join("\n");
  }

  return null;
}

/**
 * Generates an agent-friendly 404 Markdown body with recovery links.
 */
export function buildNotFoundMarkdown(requestedPath: string, baseUrl: string): string {
  const base = baseUrl.replace(/\/+$/, "");
  const safePath =
    requestedPath
      .replace(/[\u0000-\u001f\u007f`<>\\]/g, "")
      .trim()
      .slice(0, 160) || "/";
  return [
    "# 404 - Page not found",
    "",
    `The requested path \`${safePath}\` does not exist or is not publicly available on this website.`,
    "",
    "Explore available resources:",
    `- [Homepage](${base}/)`,
    `- [Agent guide (llms.txt)](${base}/llms.txt)`,
    `- [XML Sitemap](${base}/sitemap.xml)`,
    "",
  ].join("\n");
}
