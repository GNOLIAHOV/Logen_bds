import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Be_Vietnam_Pro } from "next/font/google";
import { Toaster } from "sonner";
import { SavedCompareProvider } from "@/components/providers/SavedCompareProvider";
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

export const metadata: Metadata = {
  title: {
    default: "LOGEN | Dự án, Bất động sản & Pháp lý Giao dịch",
    template: "%s | LOGEN",
  },
  description:
    "Nền tảng giới thiệu dự án, mua bán cho thuê bất động sản đã kiểm duyệt hồ sơ và tư vấn pháp lý giao dịch minh bạch tại TP.HCM và Đồng Nai.",
};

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
