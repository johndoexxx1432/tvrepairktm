export const sendWhatsAppMessage = async (
  toRaw: string | undefined,
  message: string,
  link?: string
): Promise<void> => {
  const to = (toRaw || "").replace(/\D/g, "");
  if (!to) {
    console.warn("WhatsApp message skipped: missing destination number");
    return;
  }

  const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL;
  const payload = { to, message, link };

  if (!webhookUrl) {
    console.log("[WhatsApp]", payload);
    return;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error("❌ WhatsApp webhook responded with status", response.status);
    }
  } catch (error) {
    console.error("❌ Failed to send WhatsApp message", error);
  }
};
