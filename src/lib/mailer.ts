import nodemailer from "nodemailer";

export type EmailTransportProvider =
  | "RESEND"
  | "GMAIL_SMTP"
  | "SMTP"
  | "WEBHOOK"
  | "UNCONFIGURED";

export interface EmailTransportSummary {
  configured: boolean;
  provider: EmailTransportProvider;
  label: string;
}

export type TransactionalEmailChannel =
  | "RESEND"
  | "GMAIL_SMTP"
  | "SMTP"
  | "WEBHOOK"
  | "EMAIL_UNCONFIGURED"
  | "EMAIL_FAILED";

export interface TransactionalEmailResult {
  attempted: boolean;
  delivered: boolean;
  channel: TransactionalEmailChannel;
  detail: string;
}

interface ResolvedConfig {
  provider: EmailTransportProvider;
  resendKey?: string;
  gmailUser?: string;
  gmailPass?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpSecure?: boolean;
  smtpUser?: string;
  smtpPass?: string;
  webhookUrl?: string;
}

function resolveTransportConfig(): ResolvedConfig {
  const mode = (process.env.EMAIL_PROVIDER || "auto").trim().toLowerCase();
  const resendKey = process.env.RESEND_API_KEY?.trim() || "";
  const gmailUser = process.env.GMAIL_USER?.trim() || "";
  const gmailPass = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "").trim();
  const smtpHost = process.env.SMTP_HOST?.trim() || "";
  const smtpPortRaw = Number(process.env.SMTP_PORT || "587");
  const smtpPort = Number.isFinite(smtpPortRaw) && smtpPortRaw > 0 ? smtpPortRaw : 587;
  const smtpSecure = process.env.SMTP_SECURE?.trim().toLowerCase() === "true" || smtpPort === 465;
  const smtpUser = process.env.SMTP_USER?.trim() || "";
  const smtpPass = process.env.SMTP_PASS?.trim() || "";
  const webhookUrl = process.env.EMAIL_WEBHOOK_URL?.trim() || "";

  const canResend = Boolean(resendKey);
  const canGmail = Boolean(gmailUser && gmailPass);
  const canSmtp = Boolean(smtpHost && smtpUser && smtpPass);
  const canWebhook = Boolean(webhookUrl);

  if (mode === "resend") {
    return canResend ? { provider: "RESEND", resendKey } : { provider: "UNCONFIGURED" };
  }
  if (mode === "smtp") {
    if (canGmail) return { provider: "GMAIL_SMTP", gmailUser, gmailPass };
    if (canSmtp) {
      return { provider: "SMTP", smtpHost, smtpPort, smtpSecure, smtpUser, smtpPass };
    }
    return { provider: "UNCONFIGURED" };
  }
  if (mode === "webhook") {
    return canWebhook ? { provider: "WEBHOOK", webhookUrl } : { provider: "UNCONFIGURED" };
  }

  if (canResend) return { provider: "RESEND", resendKey };
  if (canGmail) return { provider: "GMAIL_SMTP", gmailUser, gmailPass };
  if (canSmtp) {
    return { provider: "SMTP", smtpHost, smtpPort, smtpSecure, smtpUser, smtpPass };
  }
  if (canWebhook) return { provider: "WEBHOOK", webhookUrl };
  return { provider: "UNCONFIGURED" };
}

export function getEmailTransportSummary(): EmailTransportSummary {
  const cfg = resolveTransportConfig();
  switch (cfg.provider) {
    case "RESEND":
      return {
        configured: true,
        provider: "RESEND",
        label: "Đang dùng Resend API",
      };
    case "GMAIL_SMTP":
      return {
        configured: true,
        provider: "GMAIL_SMTP",
        label: "Đang dùng Gmail SMTP (App Password)",
      };
    case "SMTP":
      return {
        configured: true,
        provider: "SMTP",
        label: "Đang dùng máy chủ SMTP",
      };
    case "WEBHOOK":
      return {
        configured: true,
        provider: "WEBHOOK",
        label: "Đang dùng Email Webhook",
      };
    default:
      return {
        configured: false,
        provider: "UNCONFIGURED",
        label: "Chưa cấu hình Resend hoặc Gmail SMTP (bật xem thử OTP cục bộ)",
      };
  }
}

export async function sendTransactionalEmail(params: {
  to: string;
  brandName: string;
  subject: string;
  text: string;
  html?: string;
  webhookMeta?: Record<string, unknown>;
}): Promise<TransactionalEmailResult> {
  const to = params.to.trim();
  const cfg = resolveTransportConfig();

  if (cfg.provider === "RESEND" && cfg.resendKey) {
    try {
      const from =
        process.env.EMAIL_FROM?.trim() || `${params.brandName} <onboarding@resend.dev>`;
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cfg.resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [to],
          subject: params.subject,
          text: params.text,
          ...(params.html ? { html: params.html } : {}),
        }),
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        return {
          attempted: true,
          delivered: true,
          channel: "RESEND",
          detail: `Đã tự động gửi email tới ${to} qua Resend.`,
        };
      }
      return {
        attempted: true,
        delivered: false,
        channel: "EMAIL_FAILED",
        detail: `Không gửi được email qua Resend (mã HTTP ${res.status}).`,
      };
    } catch {
      return {
        attempted: true,
        delivered: false,
        channel: "EMAIL_FAILED",
        detail: "Lỗi kết nối dịch vụ gửi email Resend.",
      };
    }
  }

  if (cfg.provider === "GMAIL_SMTP" && cfg.gmailUser && cfg.gmailPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: cfg.gmailUser,
          pass: cfg.gmailPass,
        },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
      });
      const from =
        process.env.EMAIL_FROM?.trim() || `${params.brandName} <${cfg.gmailUser}>`;
      await transporter.sendMail({
        from,
        to,
        subject: params.subject,
        text: params.text,
        ...(params.html ? { html: params.html } : {}),
      });
      return {
        attempted: true,
        delivered: true,
        channel: "GMAIL_SMTP",
        detail: `Đã gửi email tới ${to} qua Gmail SMTP.`,
      };
    } catch {
      return {
        attempted: true,
        delivered: false,
        channel: "EMAIL_FAILED",
        detail: "Không gửi được email qua Gmail SMTP. Kiểm tra lại GMAIL_USER và GMAIL_APP_PASSWORD.",
      };
    }
  }

  if (cfg.provider === "SMTP" && cfg.smtpHost && cfg.smtpUser && cfg.smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: cfg.smtpHost,
        port: cfg.smtpPort ?? 587,
        secure: Boolean(cfg.smtpSecure),
        auth: {
          user: cfg.smtpUser,
          pass: cfg.smtpPass,
        },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
      });
      const from =
        process.env.EMAIL_FROM?.trim() || `${params.brandName} <${cfg.smtpUser}>`;
      await transporter.sendMail({
        from,
        to,
        subject: params.subject,
        text: params.text,
        ...(params.html ? { html: params.html } : {}),
      });
      return {
        attempted: true,
        delivered: true,
        channel: "SMTP",
        detail: `Đã gửi email tới ${to} qua máy chủ SMTP.`,
      };
    } catch {
      return {
        attempted: true,
        delivered: false,
        channel: "EMAIL_FAILED",
        detail: "Không gửi được email qua máy chủ SMTP. Kiểm tra lại thông số kết nối SMTP.",
      };
    }
  }

  if (cfg.provider === "WEBHOOK" && cfg.webhookUrl) {
    try {
      const res = await fetch(cfg.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to,
          subject: params.subject,
          text: params.text,
          brandName: params.brandName,
          ...(params.webhookMeta || {}),
        }),
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        return {
          attempted: true,
          delivered: true,
          channel: "WEBHOOK",
          detail: `Đã chuyển email tới ${to} qua webhook.`,
        };
      }
      return {
        attempted: true,
        delivered: false,
        channel: "EMAIL_FAILED",
        detail: `Webhook email phản hồi lỗi (HTTP ${res.status}).`,
      };
    } catch {
      return {
        attempted: true,
        delivered: false,
        channel: "EMAIL_FAILED",
        detail: "Không kết nối được webhook email.",
      };
    }
  }

  return {
    attempted: true,
    delivered: false,
    channel: "EMAIL_UNCONFIGURED",
    detail:
      "Máy chủ chưa cấu hình RESEND_API_KEY, Gmail SMTP (GMAIL_USER/GMAIL_APP_PASSWORD) hoặc EMAIL_WEBHOOK_URL trong .env.",
  };
}
