import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { StickyContactBar } from "@/components/layout/StickyContactBar";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader brandName={settings.brandName} />
      <main id="main-content" className="flex-1 pb-16 md:pb-0">
        {children}
      </main>
      <SiteFooter settings={settings} />
      <StickyContactBar settings={settings} />
    </div>
  );
}
