export interface NewsCategoryMeta {
  id: string;
  slug: string;
  label: string;
  summary: string;
  image: string;
}

export const NEWS_CATEGORIES: NewsCategoryMeta[] = [
  {
    id: "THI_TRUONG",
    slug: "thi-truong",
    label: "Thị trường",
    summary: "Hạ tầng, nguồn cung và mặt bằng giá theo khu vực.",
    image: "/images/seed/project-river-city.webp",
  },
  {
    id: "PHAP_LY",
    slug: "phap-ly-thu-tuc",
    label: "Pháp lý và thủ tục",
    summary: "Đặt cọc, công chứng, sang tên và kiểm tra hồ sơ nhà đất.",
    image: "/images/services/hero-signing.webp",
  },
  {
    id: "KINH_NGHIEM",
    slug: "kinh-nghiem",
    label: "Kinh nghiệm mua thuê",
    summary: "Kiểm tra thực tế, điều khoản cọc và cách tránh rủi ro.",
    image: "/images/services/couple-process.webp",
  },
];

/**
 * Normalizes query/slug category values into canonical Article.category codes.
 */
export function normalizeArticleCategory(raw?: string | null): string {
  const clean = (raw || "").trim().toLowerCase();
  if (!clean) return "";
  if (clean === "thi_truong" || clean === "thi-truong") return "THI_TRUONG";
  if (
    clean === "phap_ly" ||
    clean === "phap-ly" ||
    clean === "phap-ly-thu-tuc"
  ) {
    return "PHAP_LY";
  }
  if (clean === "kinh_nghiem" || clean === "kinh-nghiem") return "KINH_NGHIEM";
  return "";
}

/**
 * Splits a date into editorial ledger parts (2-digit day, "Tháng X", year, dd/mm/yyyy).
 */
export function formatArticleDateParts(input: Date | string): {
  day: string;
  monthLabel: string;
  year: string;
  fullDate: string;
} {
  const date = input instanceof Date ? input : new Date(input);
  const safe = Number.isNaN(date.getTime()) ? new Date() : date;
  const dayNum = safe.getDate();
  const monthNum = safe.getMonth() + 1;
  const yearNum = safe.getFullYear();

  const day = String(dayNum).padStart(2, "0");
  const month = String(monthNum).padStart(2, "0");

  return {
    day,
    monthLabel: `Tháng ${monthNum}`,
    year: String(yearNum),
    fullDate: `${day}/${month}/${yearNum}`,
  };
}

function stripMarkdownFormatting(line: string): string {
  return line
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Extracts concise key takeaways from markdown headings or list items, falling back to excerpt.
 */
export function extractArticleKeyTakeaways(
  content: string,
  excerpt: string,
  maxItems = 4,
): string[] {
  const items: string[] = [];
  const pushUnique = (raw: string) => {
    const clean = stripMarkdownFormatting(raw);
    if (clean.length < 8) return;
    if (!items.includes(clean) && items.length < maxItems) {
      items.push(clean);
    }
  };

  const lines = content.split(/\r?\n/);
  for (const rawLine of lines) {
    if (items.length >= maxItems) break;
    const line = rawLine.trim();
    if (line.startsWith("## ") || line.startsWith("### ")) {
      pushUnique(line.replace(/^#{2,3}\s+/, ""));
    }
  }

  if (items.length < maxItems) {
    for (const rawLine of lines) {
      if (items.length >= maxItems) break;
      const line = rawLine.trim();
      if (/^[-*]\s+/.test(line)) {
        pushUnique(line.replace(/^[-*]\s+/, ""));
      } else if (/^\d+\.\s+/.test(line)) {
        pushUnique(line.replace(/^\d+\.\s+/, ""));
      }
    }
  }

  if (items.length === 0 && excerpt.trim()) {
    const sentences = excerpt
      .split(/[.!?]+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 8);
    for (const s of sentences) {
      pushUnique(s);
    }
  }

  return items.slice(0, maxItems);
}

/**
 * Maps an article category to the most relevant service/catalog card in the sticky sidebar.
 */
export function getRelatedServiceByCategory(category: string): {
  title: string;
  subtitle: string;
  ctaLabel: string;
  href: string;
  image: string;
} {
  if (category === "THI_TRUONG") {
    return {
      title: "Danh mục dự án đang mở",
      subtitle: "Xem thông tin pháp lý, tiến độ và bảng giá các dự án đã rà soát.",
      ctaLabel: "Xem danh mục dự án",
      href: "/du-an",
      image: "/images/seed/project-river-city.webp",
    };
  }

  if (category === "KINH_NGHIEM") {
    return {
      title: "Sản phẩm đã kiểm duyệt",
      subtitle: "Căn hộ, nhà phố và đất nền ghi rõ diện tích thực và tình trạng sổ.",
      ctaLabel: "Xem giỏ hàng",
      href: "/san-pham",
      image: "/images/seed/listing-townhouse.webp",
    };
  }

  return {
    title: "Dịch vụ pháp lý & công chứng",
    subtitle: "Kiểm tra sổ, soạn hợp đồng đặt cọc và hoàn tất thủ tục sang tên.",
    ctaLabel: "Tư vấn pháp lý",
    href: "/dich-vu#nhom-tu-van-phap-ly",
    image: "/images/services/legal-review.webp",
  };
}
