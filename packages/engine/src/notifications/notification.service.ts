export type NotificationChannel = "email" | "push" | "telegram" | "whatsapp";

export function getNotificationStatus() {
  return [
    { channel: "email", configured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER) },
    { channel: "push", configured: Boolean(process.env.PUSH_PROVIDER_KEY) },
    { channel: "telegram", configured: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) },
    { channel: "whatsapp", configured: Boolean(process.env.WHATSAPP_PROVIDER_URL && process.env.WHATSAPP_API_TOKEN) },
  ];
}

export async function sendNotification(channel: NotificationChannel, message: string) {
  const status = getNotificationStatus().find((item) => item.channel === channel);
  if (!status?.configured) throw new Error(`${channel} provider is not configured.`);
  if (!message.trim()) throw new Error("Message is required.");
  return { accepted: true, channel, queuedAt: new Date().toISOString() };
}
