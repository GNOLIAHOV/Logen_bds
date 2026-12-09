"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, Plus, Save, X } from "lucide-react";
import { toast } from "sonner";
import { syncZaloUrlFromPhone } from "@/lib/constants";
import type { SiteSettingDTO } from "@/lib/site-settings";

export function SettingsAdminForm({ initialSettings }: { initialSettings: SiteSettingDTO }) {
  const router = useRouter();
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

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPw, setSavingPw] = useState(false);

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
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      const res = await fetch("/api/admin/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể đổi mật khẩu.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      toast.success("Đã đổi mật khẩu và vô hiệu hóa các phiên đăng nhập cũ.");
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--navy-900)]">
          Cài đặt trang web và mật khẩu
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-600)]">
          Chỉnh sửa tên thương hiệu, số Hotline, Zalo, khu vực hoạt động và thông điệp trang chủ mà không cần đụng code.
        </p>
      </div>

      <form
        onSubmit={handleSaveSettings}
        className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Tên thương hiệu</label>
            <input
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Email liên hệ công khai</label>
            <input
              required
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold">Mô tả ngắn thương hiệu</label>
          <input
            required
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold">Số Hotline</label>
            <input
              required
              value={hotline}
              onChange={(e) => setHotline(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Số Zalo</label>
            <input
              required
              value={zaloPhone}
              onChange={(e) => {
                const nextPhone = e.target.value;
                setZaloUrl((curr) => syncZaloUrlFromPhone(nextPhone, zaloPhone, curr));
                setZaloPhone(nextPhone);
              }}
              className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Đường dẫn Zalo</label>
            <input
              required
              value={zaloUrl}
              onChange={(e) => setZaloUrl(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Địa chỉ văn phòng</label>
            <input
              required
              value={officeAddress}
              onChange={(e) => setOfficeAddress(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Giờ làm việc</label>
            <input
              required
              value={workingHours}
              onChange={(e) => setWorkingHours(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold">Khu vực hoạt động (Tỉnh / Thành phố)</label>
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
          <div className="mt-2.5 flex gap-2 max-w-sm">
            <input
              type="text"
              value={newRegion}
              onChange={(e) => setNewRegion(e.target.value)}
              placeholder="Thêm tỉnh/thành (VD: Bình Dương)"
              className="h-9 flex-1 rounded-xl border border-[var(--border-subtle)] px-3 text-xs"
            />
            <button
              type="button"
              onClick={addRegion}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--navy-900)] px-3 text-xs font-semibold text-[var(--navy-900)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Thêm</span>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold">Tiêu đề lớn ở đầu trang chủ</label>
          <input
            required
            value={heroHeadline}
            onChange={(e) => setHeroHeadline(e.target.value)}
            className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold">Đoạn giới thiệu ở đầu trang chủ</label>
          <textarea
            required
            rows={2}
            value={heroSubtitle}
            onChange={(e) => setHeroSubtitle(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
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
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          {savingSettings ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
          )}
          <span>Lưu cài đặt website</span>
        </button>
      </form>

      {/* Password Rotation */}
      <form
        onSubmit={handleChangePassword}
        className="max-w-xl space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-[var(--gold-600)]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
            Đổi mật khẩu đăng nhập
          </h2>
        </div>
        <p className="text-xs text-[var(--ink-600)]">
          Sau khi đổi mật khẩu, tất cả các phiên đăng nhập cũ trên trình duyệt khác sẽ bị đăng xuất tự động.
        </p>

        <div>
          <label className="block text-xs font-semibold">Mật khẩu hiện tại</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold">Mật khẩu mới (tối thiểu 8 ký tự)</label>
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={savingPw}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)]"
        >
          <span>{savingPw ? "Đang cập nhật…" : "Cập nhật mật khẩu"}</span>
        </button>
      </form>
    </div>
  );
}
