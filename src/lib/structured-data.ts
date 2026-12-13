import type { SiteSettingDTO } from "@/lib/site-settings";

const DEFAULT_PUBLIC_BASE_URL = "https://logen-bds.vercel.app";

/**
 * Returns the canonical public base URL without a trailing slash.
 */
export function getPublicBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return DEFAULT_PUBLIC_BASE_URL;
  return raw.replace(/\/+$/, "") || DEFAULT_PUBLIC_BASE_URL;
}

/**
 * Builds complete Schema.org JSON-LD graph for the Logen real-estate homepage.
 */
export function buildHomeOrganizationJsonLd(
  settings: SiteSettingDTO,
  baseUrl: string = getPublicBaseUrl(),
): Record<string, unknown> {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const orgId = `${cleanBase}/#organization`;
  const websiteId = `${cleanBase}/#website`;
  const heroImageUrl = `${cleanBase}/images/seed/hero-tower.webp`;
  const logoUrl = `${cleanBase}/icon.svg`;

  const sameAs = settings.zaloUrl ? [settings.zaloUrl] : [];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["RealEstateAgent", "Organization"],
        "@id": orgId,
        name: settings.brandName,
        url: cleanBase,
        logo: logoUrl,
        image: heroImageUrl,
        description: settings.tagline,
        telephone: settings.hotline,
        email: settings.contactEmail,
        address: {
          "@type": "PostalAddress",
          streetAddress: settings.officeAddress,
          addressLocality: "TP.HCM",
          addressCountry: "VN",
        },
        contactPoint: {
          "@type": "ContactPoint",
          telephone: settings.hotline,
          email: settings.contactEmail,
          contactType: "customer service",
          areaServed: "VN",
          availableLanguage: ["vi"],
        },
        areaServed: settings.regions,
        serviceType: "Bất động sản",
        keywords: [
          "bất động sản",
          "dự án bất động sản",
          "pháp lý bất động sản",
          "tư vấn pháp lý",
          "căn hộ",
          "nhà phố",
          "biệt thự",
        ],
        knowsAbout: [
          "bất động sản",
          "dự án bất động sản",
          "pháp lý bất động sản",
          "tư vấn pháp lý",
          "căn hộ",
          "nhà phố",
          "biệt thự",
        ],
        makesOffer: [
          {
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: "Dự án bất động sản" },
          },
          {
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: "Pháp lý bất động sản" },
          },
          {
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: "Tư vấn pháp lý" },
          },
        ],
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: cleanBase,
        name: settings.brandName,
        description: settings.tagline,
        inLanguage: "vi-VN",
        publisher: {
          "@id": orgId,
        },
      },
    ],
  };
}

/**
 * Serializes JSON-LD safely for embedding inside a script tag without HTML injection.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
