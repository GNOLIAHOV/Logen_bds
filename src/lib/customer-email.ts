import { sendTransactionalEmail } from "@/lib/mailer";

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

  const res = await sendTransactionalEmail({
    to,
    brandName: params.brandName,
    subject: params.subject,
    text: params.text,
    webhookMeta: {
      trackingUrl: params.trackingUrl,
      submissionCode: params.submissionCode,
      status: params.status,
    },
  });

  if (res.channel === "RESEND" || res.channel === "GMAIL_SMTP" || res.channel === "SMTP") {
    return {
      attempted: true,
      delivered: true,
      channel: "EMAIL_SENT",
      detail: `Đã tự động gửi email thông báo tới ${to}.`,
    };
  }

  if (res.channel === "WEBHOOK") {
    return {
      attempted: true,
      delivered: true,
      channel: "EMAIL_WEBHOOK_SENT",
      detail: `Đã chuyển email thông báo tới ${to} qua webhook.`,
    };
  }

  if (res.channel === "EMAIL_UNCONFIGURED") {
    return {
      attempted: true,
      delivered: false,
      channel: "EMAIL_UNCONFIGURED",
      detail: `Khách có email (${to}) nhưng máy chủ chưa cấu hình RESEND_API_KEY, Gmail SMTP hoặc EMAIL_WEBHOOK_URL trong .env. Hãy dùng nút gửi Zalo bên dưới.`,
    };
  }

  return {
    attempted: true,
    delivered: false,
    channel: "EMAIL_FAILED",
    detail: `${res.detail} Hãy dùng nút gửi Zalo bên dưới.`,
  };
}
