export type CustomerNotifyChannel =
  | "EMAIL_SENT"
  | "EMAIL_WEBHOOK_SENT"
  | "EMAIL_UNCONFIGURED"
  | "ZALO_ONLY"
  | "EMAIL_FAILED";

export interface CustomerEmailResult {
  attempted: boolean;
  delivered: boolean;
  channel: CustomerNotifyChannel;
  detail: string;
}

export async function sendCustomerModerationEmail(params: {
  to: string;
  brandName: string;
  subject: string;
  text: string;
  trackingUrl: string;
  submissionCode: string;
  status: string;
}): Promise<CustomerEmailResult> {
  const to = params.to.trim();
  if (!to) {
    return {
      attempted: false,
      delivered: false,
      channel: "ZALO_ONLY",
      detail: "Khách hàng không cung cấp email, hãy gửi qua Zalo hoặc gọi trực tiếp.",
    };
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM?.trim() || `${params.brandName} <onboarding@resend.dev>`,
          to: [to],
          subject: params.subject,
          text: params.text,
        }),
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        return {
          attempted: true,
          delivered: true,
          channel: "EMAIL_SENT",
          detail: `Đã tự động gửi email thông báo tới ${to}.`,
        };
      }
      return {
        attempted: true,
        delivered: false,
        channel: "EMAIL_FAILED",
        detail: `Không gửi được email qua Resend (mã HTTP ${res.status}). Hãy dùng nút gửi Zalo bên dưới.`,
      };
    } catch {
      return {
        attempted: true,
        delivered: false,
        channel: "EMAIL_FAILED",
        detail: "Lỗi kết nối dịch vụ gửi email. Hãy dùng nút gửi Zalo bên dưới.",
      };
    }
  }

  const emailWebhook = process.env.EMAIL_WEBHOOK_URL?.trim();
  if (emailWebhook) {
    try {
      const res = await fetch(emailWebhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to,
          subject: params.subject,
          text: params.text,
          trackingUrl: params.trackingUrl,
          submissionCode: params.submissionCode,
          status: params.status,
          brandName: params.brandName,
        }),
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        return {
          attempted: true,
          delivered: true,
          channel: "EMAIL_WEBHOOK_SENT",
          detail: `Đã chuyển email thông báo tới ${to} qua webhook.`,
        };
      }
      return {
        attempted: true,
        delivered: false,
        channel: "EMAIL_FAILED",
        detail: `Webhook email phản hồi lỗi (HTTP ${res.status}). Hãy dùng nút gửi Zalo bên dưới.`,
      };
    } catch {
      return {
        attempted: true,
        delivered: false,
        channel: "EMAIL_FAILED",
        detail: "Không kết nối được webhook email. Hãy dùng nút gửi Zalo bên dưới.",
      };
    }
  }

  return {
    attempted: true,
    delivered: false,
    channel: "EMAIL_UNCONFIGURED",
    detail: `Khách có email (${to}) nhưng máy chủ chưa cấu hình RESEND_API_KEY hoặc EMAIL_WEBHOOK_URL trong .env. Hãy dùng nút gửi Zalo bên dưới.`,
  };
}
