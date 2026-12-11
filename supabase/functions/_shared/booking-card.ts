// カード形式の予約メール（rusk-reservation の lib/notifications/templates.ts と同じ見た目:
// グレー地・白カード・「見出し＋値」の行・黒ボタン1つ）。
// 予約完了は form-submit、日程変更・キャンセルは booking-manage が使う。

import { escapeHtml, formatJaDateTime } from "./mail.ts";

export interface BookingCardMeta {
  /** Shown in the 「メニュー」 row, e.g. 「オンライン無料相談」. */
  menu: string;
  /** Shown in the 「所要時間」 row, e.g. 「30分」. Also used to print the end time when `durationMinutes` is set. */
  durationLabel: string;
  durationMinutes?: number;
  /** Shown in the 「場所」 row, e.g. 「オンライン（Google Meet）」. */
  place?: string;
  /** form_data rows shown right under 「日時」 — what staff should see first (e.g. ご相談内容). */
  leadFields?: { name: string; label: string }[];
  /** Extra form_data rows shown under the fixed ones, in this order (label/value like the rest). */
  inputFields?: { name: string; label: string }[];
  /** Customer mail: the note block under the button (heading + lines). */
  noteTitle?: string;
  noteLines?: string[];
}

/* ── カード形式の予約メール（rusk-reservation の lib/notifications/templates.ts と同じ見た目） ── */

export function cardWrap(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#f6f6f6;font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue','Hiragino Sans','Yu Gothic',Meiryo,sans-serif;color:#1f1f1f;">
<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background:#f6f6f6;">
  <tr><td align="center" style="padding:24px 12px;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width:560px;background:#ffffff;border-radius:8px;border:1px solid #e5e5e5;">
      <tr><td style="padding:24px;">
        ${body}
      </td></tr>
    </table>
    <p style="margin:16px 0 0;font-size:11px;color:#999;">
      このメールは予約システムから自動送信されています
    </p>
  </td></tr>
</table>
</body>
</html>`;
}

export function cardButton(href: string, label: string): string {
  return `<p style="text-align:center;margin:24px 0;">
  <a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 24px;background:#111;color:#fff;border-radius:6px;text-decoration:none;font-weight:600;font-size:14px;">${escapeHtml(label)}</a>
</p>`;
}

/** 2つ目以降のボタン（白地・枠線）。rusk-reservation の「Googleマップで開く」と同じ控えめな見た目。 */
export function cardSubButton(href: string, label: string): string {
  return `<p style="text-align:center;margin:-8px 0 24px;">
  <a href="${escapeHtml(href)}" style="display:inline-block;padding:10px 20px;background:#f1f3f5;color:#333;border:1px solid #ddd;border-radius:6px;text-decoration:none;font-size:13px;">${escapeHtml(label)}</a>
</p>`;
}

function noteBlock(meta: BookingCardMeta): { html: string; text: string } {
  if (!meta.noteLines?.length) return { html: "", text: "" };
  const title = meta.noteTitle ?? "【予約の変更・キャンセルについて】";
  return {
    html: `<p style="margin:0;font-size:12px;color:#666;line-height:1.7;">
  <strong style="color:#111;">${escapeHtml(title)}</strong><br />
  ${meta.noteLines.map(escapeHtml).join("<br />\n  ")}
</p>`,
    text: `\n${title}\n${meta.noteLines.join("\n")}\n`,
  };
}

export interface CardBooking {
  /** rows の先頭から何行を太字・大きめにするか。 */
  strong: number;
  clientName: string;
  when: string;
  rows: [string, string][];
  meetUrl: string;
}

export function cardBooking(meta: BookingCardMeta, clientName: string, formData: Record<string, string>): CardBooking {
  const start = formatJaDateTime(formData.date1, formData.time1) ?? formData.date1;
  let when = start;
  if (meta.durationMinutes && /^\d{2}:\d{2}$/.test(formData.time1 ?? "")) {
    const [h, m] = formData.time1.split(":").map(Number);
    const end = h * 60 + m + meta.durationMinutes;
    when = `${start}〜${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`;
  }
  const fieldRows = (fields?: { name: string; label: string }[]) =>
    (fields ?? [])
      .map((f) => [f.label, formData[f.name] ?? ""] as [string, string])
      .filter(([, v]) => v);
  const rows: [string, string][] = [
    ["日時", when],
    ...fieldRows(meta.leadFields),
    ["所要時間", meta.durationLabel],
    ["メニュー", meta.menu],
    ...(meta.place ? [["場所", meta.place] as [string, string]] : []),
    ...fieldRows(meta.inputFields),
  ];
  // 太字にする行数: 日時 + 日時のすぐ下に出す項目（予約先は cardDetailsHtml 側で数える）。
  const strong = 1 + fieldRows(meta.leadFields).length;
  return { clientName, when: start, rows, meetUrl: formData.meet_url ?? "", strong };
}

export function cardDetailsHtml(b: CardBooking): string {
  const rows = [["予約先", b.clientName] as [string, string], ...b.rows]
    .map(
      ([label, value], i) => `
    <p style="margin:0 0 6px;font-size:12px;color:#888;">${escapeHtml(label)}</p>
    <p style="margin:0 0 12px;font-size:${i <= b.strong ? "15px;font-weight:600" : "14px"};white-space:pre-wrap;">${escapeHtml(value)}</p>`,
    )
    .join("");
  return `
<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="border:1px solid #eee;border-radius:6px;margin:16px 0;">
  <tr><td style="padding:14px;">${rows}
  </td></tr>
</table>`;
}

export function cardDetailsText(b: CardBooking): string {
  return [["予約先", b.clientName] as [string, string], ...b.rows]
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
}

export function buildCardCustomerMail(
  meta: BookingCardMeta,
  clientName: string,
  formData: Record<string, string>,
  /** 予約の確認・変更・キャンセルページ（booking-manage）。無ければボタンを出さない。 */
  manageUrl?: string,
): { subject: string; html: string; text: string } {
  const b = cardBooking(meta, clientName, formData);
  const name = formData.name ?? "";
  const subject = `【ご予約完了】${clientName} ${b.when}`;
  const note = noteBlock(meta);
  const html = cardWrap(
    subject,
    `
<h1 style="margin:0 0 8px;font-size:18px;">ご予約ありがとうございます</h1>
<p style="margin:0 0 16px;font-size:14px;line-height:1.7;">
  ${escapeHtml(name)} 様<br />
  以下の内容で予約を承りました。お時間になりましたら、下のボタンからご参加ください。
</p>
${cardDetailsHtml(b)}
${b.meetUrl ? cardButton(b.meetUrl, "Google Meet に参加する") : ""}
${manageUrl ? cardSubButton(manageUrl, "予約の確認・変更・キャンセル") : ""}
${note.html}
`,
  );
  const text = `${name} 様

このたびはご予約ありがとうございます。
以下の内容で予約を承りました。

${cardDetailsText(b)}
${b.meetUrl ? `\n▼ Google Meet（お時間になりましたらこちらからご参加ください）\n${b.meetUrl}\n` : ""}${
    manageUrl ? `\n▼ 予約の確認・変更・キャンセル\n${manageUrl}\n` : ""
  }${note.text}`;
  return { subject, html, text };
}

/**
 * 日程変更・キャンセルのメール（お客様宛と担当者宛の組）。
 * rusk-reservation の customerReservationRescheduled / Cancelled ・ shopReservation* と同じ件名の付け方。
 */
export function buildCardChangeMails(params: {
  kind: "rescheduled" | "cancelled";
  meta: BookingCardMeta;
  clientName: string;
  /** 変更後（キャンセルなら取り消した予約）の form_data。 */
  formData: Record<string, string>;
  /** 日程変更のときの、変更前の日時（表示用）。 */
  previousWhen?: string;
  manageUrl?: string;
}): {
  customer: { subject: string; html: string; text: string };
  admin: { subject: string; html: string; text: string };
} {
  const { kind, meta, clientName, formData, previousWhen, manageUrl } = params;
  const b = cardBooking(meta, clientName, formData);
  const name = formData.name ?? "";
  const tel = formData.tel ?? "";
  const email = formData.email ?? "";
  const cancelled = kind === "cancelled";
  const previousHtml = previousWhen
    ? `<p style="margin:0 0 16px;font-size:13px;color:#666;">変更前: <s>${escapeHtml(previousWhen)}</s></p>`
    : "";
  const previousText = previousWhen ? `変更前: ${previousWhen}\n` : "";

  const customerSubject = cancelled
    ? `【予約キャンセル完了】${clientName}`
    : `【予約変更完了】${clientName} ${b.when}`;
  const customerHtml = cardWrap(
    customerSubject,
    `
<h1 style="margin:0 0 8px;font-size:18px;">${cancelled ? "ご予約をキャンセルしました" : "ご予約の日時を変更しました"}</h1>
<p style="margin:0 0 16px;font-size:14px;line-height:1.7;">
  ${escapeHtml(name)} 様<br />
  ${cancelled ? "以下のご予約のキャンセルを承りました。またのご利用をお待ちしております。" : "以下の日時に変更いたしました。Google Meet のURLは変わりません。"}
</p>
${previousHtml}
${cardDetailsHtml(b)}
${!cancelled && b.meetUrl ? cardButton(b.meetUrl, "Google Meet に参加する") : ""}
${!cancelled && manageUrl ? cardSubButton(manageUrl, "予約の確認・変更・キャンセル") : ""}
`,
  );
  const customerText = `${name} 様

${cancelled ? "以下のご予約のキャンセルを承りました。" : "以下の日時に変更いたしました。Google Meet のURLは変わりません。"}

${previousText}${cardDetailsText(b)}
${!cancelled && b.meetUrl ? `\n▼ Google Meet\n${b.meetUrl}\n` : ""}${
    !cancelled && manageUrl ? `\n▼ 予約の確認・変更・キャンセル\n${manageUrl}\n` : ""
  }`;

  const adminSubject = cancelled
    ? `【予約キャンセル】${name}様 ${b.when}`
    : `【予約変更】${name}様 ${b.when}`;
  const adminHtml = cardWrap(
    adminSubject,
    `
<h1 style="margin:0 0 8px;font-size:18px;">${cancelled ? "予約がキャンセルされました" : "予約の日時が変更されました"}</h1>
<p style="margin:0 0 16px;font-size:13px;color:#666;line-height:1.7;">
  お客様がご自身で${cancelled ? "キャンセル" : "日時を変更"}しました。Googleカレンダーの予定は${cancelled ? "削除" : "新しい日時に移動"}済みです。
</p>
${previousHtml}
${cardDetailsHtml(b)}
<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="border:1px solid #eee;border-radius:6px;margin:16px 0;">
  <tr><td style="padding:14px;font-size:13px;line-height:1.8;">
    <strong>お客様情報</strong><br />
    ${formData.company ? `企業名: ${escapeHtml(formData.company)}<br />` : ""}氏名: ${escapeHtml(name)}<br />
    電話: ${tel ? `<a href="tel:${escapeHtml(tel)}">${escapeHtml(tel)}</a>` : "未登録"}<br />
    メール: ${email ? `<a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>` : "未登録"}
  </td></tr>
</table>
${!cancelled && b.meetUrl ? cardButton(b.meetUrl, "Google Meet を開く") : ""}
`,
  );
  const adminText = `${cancelled ? "予約がキャンセルされました。" : "予約の日時が変更されました。"}

${previousText}${cardDetailsText(b)}

▼ お客様情報
${formData.company ? `企業名:  ${formData.company}\n` : ""}氏名:    ${name}
電話:    ${tel || "未登録"}
メール:  ${email || "未登録"}
`;

  return {
    customer: { subject: customerSubject, html: customerHtml, text: customerText },
    admin: { subject: adminSubject, html: adminHtml, text: adminText },
  };
}

export function buildCardAdminMail(
  meta: BookingCardMeta,
  clientName: string,
  formData: Record<string, string>,
  pageUrl?: string,
): { subject: string; html: string; text: string } {
  const b = cardBooking(meta, clientName, formData);
  const name = formData.name ?? "";
  const tel = formData.tel ?? "";
  const email = formData.email ?? "";
  const company = formData.company ?? "";
  const subject = `【新規予約】${name}様 ${b.when}`;
  const calendarError = formData.calendar_error
    ? `<p style="margin:0 0 16px;padding:10px 12px;font-size:13px;line-height:1.7;color:#b42318;background:#fef3f2;border:1px solid #fecdca;border-radius:6px;">
  ⚠ ${escapeHtml(formData.calendar_error)}
</p>`
    : "";
  const html = cardWrap(
    subject,
    `
<h1 style="margin:0 0 8px;font-size:18px;">新規予約が入りました</h1>
${calendarError}
${cardDetailsHtml(b)}
<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="border:1px solid #eee;border-radius:6px;margin:16px 0;">
  <tr><td style="padding:14px;font-size:13px;line-height:1.8;">
    <strong>お客様情報</strong><br />
    ${company ? `企業名: ${escapeHtml(company)}<br />` : ""}氏名: ${escapeHtml(name)}<br />
    電話: ${tel ? `<a href="tel:${escapeHtml(tel)}">${escapeHtml(tel)}</a>` : "未登録"}<br />
    メール: ${email ? `<a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>` : "未登録"}
  </td></tr>
</table>
${b.meetUrl ? cardButton(b.meetUrl, "Google Meet を開く") : ""}
${pageUrl ? `<p style="margin:0;font-size:11px;color:#999;">送信元: ${escapeHtml(pageUrl)}</p>` : ""}
`,
  );
  const text = `新規予約が入りました。
${formData.calendar_error ? `\n⚠ ${formData.calendar_error}\n` : ""}
${cardDetailsText(b)}

▼ お客様情報
${company ? `企業名:  ${company}\n` : ""}氏名:    ${name}
電話:    ${tel || "未登録"}
メール:  ${email || "未登録"}
${b.meetUrl ? `\n▼ Google Meet\n${b.meetUrl}\n` : ""}${pageUrl ? `\n送信元: ${pageUrl}\n` : ""}`;
  return { subject, html, text };
}

