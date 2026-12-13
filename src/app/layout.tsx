import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Be_Vietnam_Pro } from "next/font/google";
import { Toaster } from "sonner";
import { SavedCompareProvider } from "@/components/providers/SavedCompareProvider";
import { getSiteSettings } from "@/lib/site-settings";
import { getPublicBaseUrl } from "@/lib/structured-data";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = getPublicBaseUrl();
  const defaultTitle = `${settings.brandName} | Dự án, Bất động sản & Pháp lý Giao dịch`;
  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: defaultTitle,
      template: `%s | ${settings.brandName}`,
    },
    description: settings.tagline,
    keywords: [
      "bất động sản",
      "dự án bất động sản",
      "pháp lý bất động sản",
      "tư vấn pháp lý",
      "căn hộ",
      "nhà phố",
      "biệt thự",
      settings.brandName,
    ],
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: baseUrl,
      siteName: settings.brandName,
      title: defaultTitle,
      description: settings.tagline,
      images: [
        {
          url: "/images/seed/hero-tower.webp",
          width: 1440,
          height: 900,
          alt: `Dự án và bất động sản ${settings.brandName}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description: settings.tagline,
      images: ["/images/seed/hero-tower.webp"],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${plusJakarta.variable} ${beVietnam.variable}`}>
      <body className="min-h-screen antialiased">
        <SavedCompareProvider>
          {children}
          <Toaster richColors position="bottom-right" />
        </SavedCompareProvider>
      </body>
    </html>
  );
}
