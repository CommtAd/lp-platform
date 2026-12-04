// メール送信（Brevo）と、メール本文で使う小さな整形関数。
// form-submit と booking-manage で共有する。

const BREVO_API_KEY = Deno.env.get("BREVO_API_KEY") ?? "";
const EMAIL_FROM_ADDRESS = Deno.env.get("EMAIL_FROM_ADDRESS") ?? "no-reply@mail.commitad.com";

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Brevo (旧Sendinblue) Transactional Email API 経由でメール送信。失敗時は throw。 */
export async function sendBrevoEmail(params: {
  toEmail: string;
  toName?: string;
  fromName: string;
  subject: string;
  htmlContent: string;
  /** Plain-text alternative. Optional; mail clients fall back to the HTML when omitted. */
  textContent?: string;
}): Promise<void> {
  if (!BREVO_API_KEY) {
    console.log("[form-submit] BREVO_API_KEY not configured — skipping email send");
    return;
  }
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
      "api-key": BREVO_API_KEY,
    },
    body: JSON.stringify({
      sender: { name: params.fromName, email: EMAIL_FROM_ADDRESS },
      to: [{ email: params.toEmail, name: params.toName || undefined }],
      subject: params.subject,
      htmlContent: params.htmlContent,
      ...(params.textContent ? { textContent: params.textContent } : {}),
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Brevo API responded ${res.status}: ${detail}`);
  }
}

/** "2026-06-01" + "12:00" -> "2026年6月1日(月) 12:00" (JST calendar date, no TZ conversion). */
export function formatJaDateTime(dateStr: string, timeStr?: string): string | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!m) return undefined;
  const [, y, mo, d] = m;
  const weekday = ["日", "月", "火", "水", "木", "金", "土"][
    new Date(Number(y), Number(mo) - 1, Number(d)).getDay()
  ];
  const base = `${y}年${Number(mo)}月${Number(d)}日(${weekday})`;
  return timeStr ? `${base} ${timeStr}` : base;
}
