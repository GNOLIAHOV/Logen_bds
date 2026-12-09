import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Be_Vietnam_Pro } from "next/font/google";
import { Toaster } from "sonner";
import { SavedCompareProvider } from "@/components/providers/SavedCompareProvider";
import { getSiteSettings } from "@/lib/site-settings";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: {
      default: `${settings.brandName} | Dự án, Bất động sản & Pháp lý Giao dịch`,
      template: `%s | ${settings.brandName}`,
    },
    description: settings.tagline,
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
          <Toaster richColors position="top-right" />
        </SavedCompareProvider>
      </body>
    </html>
  );
}
