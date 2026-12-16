import { checkAccess } from "./_auth.js";

async function fetchWithTimeout(url, opts, timeoutMs = 5000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  if (!checkAccess(req, res)) return;

  const tgToken = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const tgChat = (process.env.TELEGRAM_CHAT_ID || "").trim();
  const webhookUrl = (process.env.ALERT_WEBHOOK_URL || "").trim();

  if (req.method === "GET") {
    return res.status(200).json({
      service: "sky-schedule",
      telegramConfigured: Boolean(tgToken && tgChat),
      webhookConfigured: Boolean(webhookUrl)
    });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const message = String(body?.message || "[SKY SCHEDULE] 항공편 스케줄 알림입니다.").slice(0, 3500);

  if (!tgToken && !webhookUrl) {
    return res.status(200).json({
      sent: false,
      reason: "not_configured",
      hint: "Vercel 환경변수에 TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID를 등록하면 텔레그램 알림이 전송됩니다."
    });
  }

  const deliveries = [];
  if (tgToken && tgChat) {
    try {
      const r = await fetchWithTimeout(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: tgChat, text: message, disable_web_page_preview: true })
      }, 5000);
      deliveries.push({ channel: "telegram", ok: r.ok, status: r.status });
    } catch (e) {
      deliveries.push({ channel: "telegram", ok: false, error: String(e?.message || e) });
    }
  }

  if (webhookUrl) {
    try {
      const r = await fetchWithTimeout(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message, content: message, source: "SKY SCHEDULE" })
      }, 5000);
      deliveries.push({ channel: "webhook", ok: r.ok, status: r.status });
    } catch (e) {
      deliveries.push({ channel: "webhook", ok: false, error: String(e?.message || e) });
    }
  }

  return res.status(200).json({
    sent: deliveries.some((d) => d.ok),
    deliveries,
    sentAt: new Date().toISOString()
  });
}
