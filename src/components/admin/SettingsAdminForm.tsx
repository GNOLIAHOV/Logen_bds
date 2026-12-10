"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Globe, Loader2, Plus, Save, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD,
  ADMIN_INPUT,
  ADMIN_TEXTAREA,
  AdminPageHeader,
} from "@/components/admin/AdminPageHeader";
import { AdminSecuritySection } from "@/components/admin/AdminSecuritySection";
import { syncZaloUrlFromPhone } from "@/lib/constants";
import type { EmailTransportSummary } from "@/lib/mailer";
import type { SiteSettingDTO } from "@/lib/site-settings";

interface SettingsAdminFormProps {
  initialSettings: SiteSettingDTO;
  adminEmail: string;
  emailTransport: EmailTransportSummary;
  initialTab?: "site" | "security";
}

export function SettingsAdminForm({
  initialSettings,
  adminEmail,
  emailTransport,
  initialTab = "site",
}: SettingsAdminFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"site" | "security">(initialTab);
  const [brandName, setBrandName] = useState(initialSettings.brandName);
  const [tagline, setTagline] = useState(initialSettings.tagline);
  const [hotline, setHotline] = useState(initialSettings.hotline);
  const [zaloPhone, setZaloPhone] = useState(initialSettings.zaloPhone);
  const [zaloUrl, setZaloUrl] = useState(initialSettings.zaloUrl);
  const [contactEmail, setContactEmail] = useState(initialSettings.contactEmail);
  const [officeAddress, setOfficeAddress] = useState(initialSettings.officeAddress);
  const [workingHours, setWorkingHours] = useState(initialSettings.workingHours);
  const [regions, setRegions] = useState<string[]>(initialSettings.regions);
  const [newRegion, setNewRegion] = useState("");
  const [heroHeadline, setHeroHeadline] = useState(initialSettings.heroHeadline);
  const [heroSubtitle, setHeroSubtitle] = useState(initialSettings.heroSubtitle);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setBrandName(initialSettings.brandName);
    setTagline(initialSettings.tagline);
    setHotline(initialSettings.hotline);
    setZaloPhone(initialSettings.zaloPhone);
    setZaloUrl(initialSettings.zaloUrl);
    setContactEmail(initialSettings.contactEmail);
    setOfficeAddress(initialSettings.officeAddress);
    setWorkingHours(initialSettings.workingHours);
    setRegions(initialSettings.regions);
    setHeroHeadline(initialSettings.heroHeadline);
    setHeroSubtitle(initialSettings.heroSubtitle);
  }, [initialSettings]);

  const switchTab = (next: "site" | "security") => {
    setActiveTab(next);
    if (typeof window !== "undefined") {
      const targetUrl = next === "security" ? "/admin/cai-dat?tab=tai-khoan" : "/admin/cai-dat";
      window.history.replaceState(null, "", targetUrl);
    }
  };

  const removedRegionMentionedInSubtitle = initialSettings.regions.some(
    (orig) => !regions.includes(orig) && heroSubtitle.toLowerCase().includes(orig.toLowerCase()),
  );

  const addRegion = () => {
    const val = newRegion.trim();
    if (!val || regions.includes(val)) return;
    setRegions([...regions, val]);
    setNewRegion("");
  };

  const removeRegion = (r: string) => {
    if (regions.length <= 1) {
      toast.warning("Cần giữ ít nhất 1 khu vực hoạt động.");
      return;
    }
    setRegions(regions.filter((x) => x !== r));
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName,
          tagline,
          hotline,
          zaloPhone,
          zaloUrl,
          contactEmail,
          officeAddress,
          workingHours,
          regions,
          heroHeadline,
          heroSubtitle,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể lưu cài đặt.");
        return;
      }
      toast.success("Đã cập nhật cài đặt website.");
      router.refresh();
    } catch {
      toast.error("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Cài đặt"
        subtitle="Quản lý thông tin thương hiệu, kênh liên hệ và bảo mật tài khoản."
      />

      {/* 2-Tab Navigation */}
      <div
        role="tablist"
        aria-label="Phân mục cài đặt"
        className="inline-flex flex-wrap gap-1.5 rounded-full bg-[var(--surface-card)] p-1.5 shadow-sm"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "site"}
          onClick={() => switchTab("site")}
          className={`inline-flex whitespace-nowrap items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === "site"
              ? "bg-[var(--navy-900)] text-white"
              : "text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
          }`}
        >
          <Globe className="h-4 w-4" aria-hidden="true" />
          <span>Thông tin website</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "security"}
          onClick={() => switchTab("security")}
          className={`inline-flex whitespace-nowrap items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === "security"
              ? "bg-[var(--navy-900)] text-white"
              : "text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
          }`}
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>Tài khoản & mật khẩu</span>
        </button>
      </div>

      {activeTab === "site" ? (
        <form onSubmit={handleSaveSettings} className={`space-y-5 ${ADMIN_CARD}`}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--navy-900)]">Tên thương hiệu</label>
              <input
                required
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--navy-900)]">Email liên hệ công khai</label>
              <input
                required
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--navy-900)]">Mô tả ngắn thương hiệu</label>
            <input
              required
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className={ADMIN_INPUT}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--navy-900)]">Số Hotline</label>
              <input
                required
                value={hotline}
                onChange={(e) => setHotline(e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--navy-900)]">Số Zalo</label>
              <input
                required
                value={zaloPhone}
                onChange={(e) => {
                  const nextPhone = e.target.value;
                  setZaloUrl((curr) => syncZaloUrlFromPhone(nextPhone, zaloPhone, curr));
                  setZaloPhone(nextPhone);
                }}
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--navy-900)]">Đường dẫn Zalo</label>
              <input
                required
                value={zaloUrl}
                onChange={(e) => setZaloUrl(e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--navy-900)]">Địa chỉ văn phòng</label>
              <input
                required
                value={officeAddress}
                onChange={(e) => setOfficeAddress(e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--navy-900)]">Giờ làm việc</label>
              <input
                required
                value={workingHours}
                onChange={(e) => setWorkingHours(e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--navy-900)]">Khu vực hoạt động (Tỉnh / Thành phố)</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {regions.map((r) => (
                <span
                  key={r}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--gold-100)] px-3 py-1 text-xs font-semibold text-[var(--navy-900)]"
                >
                  <span>{r}</span>
                  <button type="button" onClick={() => removeRegion(r)} aria-label={`Xóa ${r}`}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-2.5 flex max-w-sm gap-2">
              <input
                type="text"
                value={newRegion}
                onChange={(e) => setNewRegion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addRegion();
                  }
                }}
                placeholder="Thêm tỉnh/thành (VD: Bình Dương)"
                className="h-9 flex-1 rounded-xl bg-[var(--surface-bg)] px-3 text-xs text-[var(--ink-900)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]"
              />
              <button
                type="button"
                onClick={addRegion}
                className={ADMIN_BTN_SECONDARY}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--navy-900)]">Tiêu đề lớn ở đầu trang chủ</label>
            <input
              required
              value={heroHeadline}
              onChange={(e) => setHeroHeadline(e.target.value)}
              className={ADMIN_INPUT}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--navy-900)]">Đoạn giới thiệu ở đầu trang chủ</label>
            <textarea
              required
              rows={2}
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
              className={ADMIN_TEXTAREA}
            />
            {removedRegionMentionedInSubtitle && (
              <p className="mt-1 text-xs text-[var(--warning-700)]">
                Lưu ý: đoạn giới thiệu trên đang nhắc tên khu vực bạn vừa gỡ bỏ. Nhớ sửa lại câu mô tả cho khớp với danh sách mới ({regions.join(", ")}).
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className={ADMIN_BTN_PRIMARY}
          >
            {savingSettings ? (
              <Loader2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
            )}
            <span>Lưu cài đặt website</span>
          </button>
        </form>
      ) : (
        <AdminSecuritySection initialAdminEmail={adminEmail} emailTransport={emailTransport} />
      )}
    </div>
  );
}
