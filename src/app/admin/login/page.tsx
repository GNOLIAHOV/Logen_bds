import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminSession } from "@/lib/auth";
import { sanitizeAdminNextPath } from "@/lib/constants";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Đăng nhập Quản trị",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [admin, settings, sp] = await Promise.all([
    getAdminSession(),
    getSiteSettings(),
    searchParams,
  ]);
  if (admin) {
    redirect("/admin");
  }

  const nextPath = sanitizeAdminNextPath(typeof sp.next === "string" ? sp.next : null);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--navy-950)] px-4 py-12">
      <AdminLoginForm nextPath={nextPath} brandName={settings.brandName} />
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-white/75 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Quay lại trang công khai</span>
      </Link>
    </main>
  );
}
