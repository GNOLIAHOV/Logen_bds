export function notifyAdminNonBlocking(event: {
  kind: "SUBMISSION" | "LEAD";
  code: string;
  summary: string;
  brandName?: string;
}): void {
  const webhookUrl = process.env.ADMIN_NOTIFY_WEBHOOK_URL?.trim();
  if (!webhookUrl) return;

  const { brandName, ...rest } = event;

  void fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      source: brandName || "LOGEN",
      ...rest,
      timestamp: new Date().toISOString(),
    }),
  }).catch(() => {
    // Non-blocking notification failure must never break customer form submission
  });
}
