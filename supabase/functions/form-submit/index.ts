// form-submit Edge Function
//   1. validate payload -> INSERT into submissions
//   2. POST to CommitAd webhook (HMAC-signed). If env unset -> skip + log only.
//   3. on delivery failure -> enqueue into pending_webhooks
//   4. (form_submit のみ) Brevo経由でメール通知: 管理者宛の新規送信通知 +
//      入力者宛の確認メール（form_data.emailがある場合のみ）。
//      いずれも失敗しても本処理は継続する（best-effort、リトライなし）。
//   0. (confirmation_meta.calendar が有効なクライアントの予約のみ) 担当者の Google
//      カレンダーで空きを確かめ、Meet 付きの予定を作る。埋まっていたら 409 で弾く
//      （submission は記録しない）。Google 側の失敗では予約を落とさない。
// See docs/lp-platform-spec.md §7. CommitAd's receiving side is a separate session.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import {
  CALENDAR_CONFIGURED,
  createMeetEvent,
  eventIdFor,
  freeBusy,
  getEvent,
  overlaps,
} from "../_shared/google-calendar.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const COMMITAD_WEBHOOK_URL = Deno.env.get("COMMITAD_WEBHOOK_URL") ?? "";
const COMMITAD_WEBHOOK_SECRET = Deno.env.get("COMMITAD_WEBHOOK_SECRET") ?? "";
const BREVO_API_KEY = Deno.env.get("BREVO_API_KEY") ?? "";
const EMAIL_FROM_ADDRESS = Deno.env.get("EMAIL_FROM_ADDRESS") ?? "no-reply@mail.commitad.com";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const EVENT_TYPES = ["form_submit", "tel_tap", "line_tap"] as const;
type EventType = (typeof EVENT_TYPES)[number];

interface Payload {
  event_id: string;
  client_slug: string;
  event_type: EventType;
  form_data: Record<string, string>;
  utm: Record<string, string>;
  referrer?: string;
  /** Full URL of the LP page the form was submitted from. */
  page_url?: string;
  occurred_at: string;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...CORS },
  });
}

/** Hex HMAC-SHA256 of `body` keyed by the shared secret. */
async function sign(body: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function validate(p: unknown): { ok: true; value: Payload } | { ok: false; error: string } {
  if (typeof p !== "object" || p === null) return { ok: false, error: "body must be an object" };
  const b = p as Record<string, unknown>;
  if (typeof b.event_id !== "string" || !b.event_id) return { ok: false, error: "event_id required" };
  if (typeof b.client_slug !== "string" || !b.client_slug) return { ok: false, error: "client_slug required" };
  if (!EVENT_TYPES.includes(b.event_type as EventType)) return { ok: false, error: "invalid event_type" };
  if (typeof b.form_data !== "object" || b.form_data === null) return { ok: false, error: "form_data required" };
  return {
    ok: true,
    value: {
      event_id: b.event_id,
      client_slug: b.client_slug,
      event_type: b.event_type as EventType,
      form_data: b.form_data as Record<string, string>,
      utm: (b.utm as Record<string, string>) ?? {},
      referrer: typeof b.referrer === "string" ? b.referrer : undefined,
      page_url: typeof b.page_url === "string" ? b.page_url : undefined,
      occurred_at: typeof b.occurred_at === "string" ? b.occurred_at : new Date().toISOString(),
    },
  };
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * 行の配列をHTMLの改行に変換する（エスケープ込み）。
 *
 * `white-space: pre-wrap` + 生の改行では **Outlook（Windows版）で改行が消える**。
 * Outlook は HTML を Word のレンダリングエンジンで描画するため pre-wrap を
 * 解釈せず、改行が空白に潰れて全文が1行に繋がる（実際に発生）。
 * Gmail は pre-wrap を解釈するので、この崩れはOutlookでだけ起きる。
 * `<br>` は Word エンジンでも確実に効くので明示的に入れる。
 *
 * テキストエリアの入力値のように、1要素の中に改行を含む行もあるため、
 * 要素側の改行も分解してから繋ぐ。
 */
function linesToHtml(lines: string[]): string {
  return lines
    .flatMap((line) => line.split("\n"))
    .map(escapeHtml)
    .join("<br>");
}

/** Brevo (旧Sendinblue) Transactional Email API 経由でメール送信。失敗時は throw。 */
async function sendBrevoEmail(params: {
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

/** "2026-06-01" + "13:00" -> "2026年06月01日 13:00" (zero-padded, no weekday — admin email style). */
function formatJaDateTimeAdmin(dateStr: string, timeStr?: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!m) return dateStr;
  const [, y, mo, d] = m;
  return timeStr ? `${y}年${mo}月${d}日 ${timeStr}` : `${y}年${mo}月${d}日`;
}

/** Fields already rendered explicitly by buildAdminNotificationHtml — anything else is appended as-is so nothing is silently dropped. */
const ADMIN_KNOWN_FORM_KEYS = new Set([
  "name",
  "email",
  "tel",
  "store",
  "date1",
  "time1",
  "date2",
  "time2",
  "note",
]);

function buildAdminNotificationHtml(params: {
  formData: Record<string, string>;
  utm: Record<string, string>;
  meta: ConfirmationMeta;
  pageUrl?: string;
}): string {
  const name = params.formData.name ?? "";
  const email = params.formData.email ?? "";
  const tel = params.formData.tel ?? "";
  const note = params.formData.note ?? "";

  const storeValue = params.formData.store;
  const storeLabel = storeValue ? params.meta.stores?.[storeValue]?.label ?? storeValue : "";

  const dt1 = params.formData.date1
    ? formatJaDateTimeAdmin(params.formData.date1, params.formData.time1)
    : "";
  const dt2 = params.formData.date2
    ? formatJaDateTimeAdmin(params.formData.date2, params.formData.time2)
    : "";

  const utmLine = (key: string) => `utm_${key}: ${params.utm[key] ?? ""}`;

  const greeting = renderLetterLine(params.meta.adminGreeting ?? DEFAULT_ADMIN_GREETING, { name });

  const footer = ["", "===========", `このメールは ${params.pageUrl ?? ""} から送信されました`];

  // Explicit field list: render exactly the form's own fields, so nothing shows
  // up as an empty 予約-shaped row or a raw `key: value` extras line.
  const formFields = params.meta.formFields;
  if (formFields && formFields.length > 0) {
    const undeclared = undeclaredFormEntries(formFields, params.formData);
    const lines = [
      greeting,
      "",
      "===========",
      "",
      "お問い合わせ内容",
      "",
      ...renderFormFieldRows(formFields, params.formData),
      ...(undeclared.length ? ["", ...undeclared.map(([k, v]) => `${k}: ${v}`)] : []),
      ...footer,
    ];
    return `<div style="font-family: sans-serif; font-size: 14px; color: #222;">${linesToHtml(
      lines,
    )}</div>`;
  }

  const extras = Object.entries(params.formData).filter(
    ([k, v]) => !ADMIN_KNOWN_FORM_KEYS.has(k) && v,
  );

  const lines = params.meta.adminSimple
    ? [
        greeting,
        "",
        "===========",
        "",
        "お問い合わせ内容",
        "",
        `お名前：${name} 様`,
        `メールアドレス：${email}`,
        `電話番号：${tel}`,
        `体験日時：${dt1}`,
        `ご質問・ご相談内容: ${note}`,
        ...(extras.length ? ["", ...extras.map(([k, v]) => `${k}: ${v}`)] : []),
        "",
        "===========",
        `このメールは ${params.pageUrl ?? ""} から送信されました`,
      ]
    : [
        greeting,
        "",
        "===========",
        "",
        "お問い合わせ内容",
        "",
        `お名前: ${name} 様`,
        `メールアドレス: ${email}`,
        `電話番号: ${tel}`,
        ...(params.meta.adminHideStore ? [] : [`店舗名: ${storeLabel}`]),
        `体験希望日 第一希望: ${dt1}`,
        `体験希望日 第ニ希望: ${dt2}`,
        `ご質問・ご相談内容: ${note}`,
        ...(extras.length ? ["", ...extras.map(([k, v]) => `${k}: ${v}`)] : []),
        "",
        "===========",
        "アトリビューション情報",
        "",
        utmLine("source"),
        utmLine("medium"),
        utmLine("content"),
        utmLine("creative"),
        utmLine("campaign"),
        utmLine("adset"),
        utmLine("term"),
        utmLine("id"),
        `fbclid: ${params.utm.fbclid ?? ""}`,
        "",
        "===========",
        `このメールは ${params.pageUrl ?? ""} から送信されました`,
      ];

  return `<div style="font-family: sans-serif; font-size: 14px; color: #222;">${linesToHtml(
    lines,
  )}</div>`;
}

/** Subject line for the admin notification email. */
function buildAdminNotificationSubject(
  formData: Record<string, string>,
  meta: ConfirmationMeta,
): string {
  const name = formData.name;
  if (meta.adminSubject) return renderLetterLine(meta.adminSubject, { name: name ?? "" });
  return name ? `${name}様から予約申し込みがあります` : "新規のお申し込みがあります";
}

interface ConfirmationMeta {
  menu?: string;
  duration?: string;
  stores?: Record<string, { label?: string; address?: string }>;
  /**
   * Full custom confirmation letter (takes priority over the store/menu/duration
   * rows format above).
   */
  letter?: {
    menu: string;
    storeLabel: string;
    storeAddressLines: string[];
    items: string[];
    directionsNote: string;
    /**
     * Prose lines shown before the "■ ご予約内容" block. Supports
     * {{name}}/{{datetime}}/{{menu}} placeholders. Defaults to the original
     * wording (written for Beat Pilates) if omitted — set this per-client to
     * use different wording without touching the shared default.
     */
    introLines?: string[];
    /**
     * Prose lines shown after the 当日のお持ち物/道案内 block, before the
     * final sign-off. Same placeholders as `introLines`. Defaults to the
     * original wording if omitted.
     */
    closingLines?: string[];
  };
  /** Use a pared-down admin notification (no store line, single date, no UTM block) — for single-location clients where that info is always empty noise. */
  adminSimple?: boolean;
  /**
   * Drop the 「店舗名」 row from the full admin format (the default one, with
   * both 希望日 rows and the UTM block). For single-location LPs whose form has
   * no store field, where that row is always blank. Defaults to false.
   */
  adminHideStore?: boolean;
  /**
   * Override for the admin notification's greeting line (used by every
   * format). Supports the {{name}} placeholder. Defaults to the original
   * wording if omitted — set this per-client to use different wording without
   * touching the shared default.
   */
  adminGreeting?: string;
  /** Override for the admin notification's subject line. Supports the {{name}} placeholder. */
  adminSubject?: string;
  /**
   * Override for the **submitter** confirmation email's subject line.
   * Supports the {{name}} placeholder. Takes priority over the 予約完了 formats,
   * so only set it on clients whose form is not a 予約 (e.g. pilates'
   * simulation). Defaults to 「【{clientName}】お申し込みを受け付けました」.
   */
  confirmationSubject?: string;
  /**
   * Prose lines for the **submitter** confirmation email, replacing the default
   * 「〜へのお申し込み・お問い合わせを受け付けました／担当より追ってご連絡いたします」
   * paragraph. One entry per line (joined with <br>). Supports {{name}} and
   * {{clientName}}.
   *
   * Only applies to the generic fallback format — the `letter` and
   * 店舗/日時 formats have their own wording and ignore this.
   */
  confirmationLines?: string[];
  /**
   * Override for the grey footer note of the generic fallback confirmation,
   * replacing the default 「※このメールは送信専用です。…」. Set it when
   * `confirmationLines` already carries its own closing note, so the mail
   * doesn't end with two ※ lines.
   */
  confirmationFooter?: string;
  /**
   * The LP form's own fields, in display order — mirrors `config.ts`'s
   * `form.fields`. Drives the 「お問い合わせ内容」 block of BOTH notification
   * emails:
   *   - admin: takes priority over the `adminSimple` and full formats
   *   - submitter: appends the block to the generic fallback confirmation
   *
   * Set this whenever the LP's form is not the 予約 shape the admin formats
   * assume (name/tel/email/store/date/time/note): they hard-code 体験日時 and
   * 店舗名 rows that render as empty noise, and push every other field into the
   * `extras` block as a raw `key: value` line.
   */
  formFields?: FormFieldMeta[];
  /**
   * Set to false to keep `formFields` out of the **submitter** confirmation —
   * for clients whose confirmation wording is fixed by the customer and must
   * not grow an 「お問い合わせ内容」 block. The admin notification still uses
   * `formFields`. Defaults to true.
   */
  confirmationEcho?: boolean;
  /**
   * Fields echoed back in the **submitter** confirmation only, in place of
   * `formFields`. Unlike `formFields` it does not switch the admin notification
   * to the field-list format, so the admin mail keeps its 希望日/UTM layout.
   */
  echoFields?: FormFieldMeta[];
  /** Heading of the submitter's echo block. Defaults to 「お問い合わせ内容」. */
  echoHeading?: string;
  /**
   * Overrides applied only to submissions that carry a booked slot
   * (`form_data.date1`). For LPs that send twice — a lead form first, then a
   * booking from the same visitor — so the booking mails can say 「予約確定」
   * while the lead mails keep their own wording. Keys set here replace the
   * top-level ones; anything omitted falls back to them. No effect when unset.
   */
  scheduled?: Omit<ConfirmationMeta, "scheduled">;
  /**
   * Book submissions that carry a slot (`form_data.date1` + `time1`, JST) into
   * the staff member's Google Calendar with a Meet link — see
   * `_shared/google-calendar.ts`. The Meet URL is added to the submission as
   * `form_data.meet_url`, so declare it in `formFields` to show it in the mails.
   */
  /**
   * Card-style booking mails (the rusk-reservation layout: grey page, white
   * card, label/value rows, one black button) for submissions with a booked
   * slot. Replaces both the admin notification and the submitter confirmation
   * for those submissions; everything else keeps the regular format. Usually
   * set inside `scheduled`.
   */
  bookingCard?: BookingCardMeta;
  calendar?: {
    enabled: boolean;
    /** Length of the meeting; must match the LP's slot length. */
    durationMinutes: number;
    /** Event title. Supports {{company}} and {{name}}. */
    summary: string;
  };
}

/** `confirmation_meta` with `scheduled` merged in when this submission booked a slot. */
function resolveMeta(meta: ConfirmationMeta | null, formData: Record<string, string>): ConfirmationMeta {
  const base = meta ?? {};
  if (!base.scheduled || !formData.date1) return base;
  return { ...base, ...base.scheduled };
}

interface FormFieldMeta {
  /** `form_data` key, i.e. the field's `name` in `config.ts`. */
  name: string;
  /** Label shown in the email — mirror the form field's Japanese label. */
  label: string;
  /**
   * For select/toggle fields: option value → label, so a submitted "unset"
   * renders as "未定" rather than the raw value. Values with no entry here
   * fall through unchanged.
   */
  valueLabels?: Record<string, string>;
  /**
   * For date fields: the `name` of the time field that goes with it. The row
   * then renders as one 「2026年11月3日(火) 10:00」 value, and the time field
   * needs no row of its own.
   */
  time?: string;
}

/**
 * 「お問い合わせ内容」 rows for `formFields`, in the declared order. A blank
 * submitted value still gets its row, so a skipped optional field reads as
 * deliberately empty rather than as a missing line.
 */
function renderFormFieldRows(
  fields: FormFieldMeta[],
  formData: Record<string, string>,
): string[] {
  return fields.map((f) => {
    const raw = formData[f.name] ?? "";
    if (f.time) {
      return `${f.label}：${raw ? formatJaDateTime(raw, formData[f.time]) ?? raw : ""}`;
    }
    return `${f.label}：${raw ? f.valueLabels?.[raw] ?? raw : ""}`;
  });
}

/**
 * Entries not covered by `formFields` — a field added to `config.ts` but not to
 * `formFields` still has to reach the inbox, so it falls back to its raw key
 * rather than being dropped silently.
 */
function undeclaredFormEntries(
  fields: FormFieldMeta[],
  formData: Record<string, string>,
): [string, string][] {
  const declared = new Set(fields.flatMap((f) => (f.time ? [f.name, f.time] : [f.name])));
  return Object.entries(formData).filter(([k, v]) => !declared.has(k) && v);
}

/** Default `letter.introLines` — the original wording, written for Beat Pilates. */
const DEFAULT_LETTER_INTRO_LINES = [
  "この度は、体験レッスンへのお申し込みをいただき誠にありがとうございます。",
  "{{name}}のご予約を確定させていただきましたのでご案内いたします。",
  "こちらの内容で確定とさせていただきます。",
];

/**
 * Default `confirmationLines` — the original wording, shared by every client
 * until overridden. Written for the 予約/問い合わせ shape, where the visitor
 * submits and then waits for a callback.
 */
const DEFAULT_CONFIRMATION_LINES = [
  "{{clientName}} へのお申し込み・お問い合わせを受け付けました。",
  "担当より追ってご連絡いたしますので、今しばらくお待ちください。",
];

/** Default `confirmationFooter` — the original wording, shared by every client until overridden. */
const DEFAULT_CONFIRMATION_FOOTER = "※このメールは送信専用です。返信いただいてもご対応できません。";

/** Default `adminGreeting` — the original wording, shared by every client until overridden. */
const DEFAULT_ADMIN_GREETING = "{{name}}様から予約申し込みを承りました。担当者はご対応をお願いいたします。";

/** Default `letter.closingLines` — the original wording, written for Beat Pilates. */
const DEFAULT_LETTER_CLOSING_LINES = [
  "当日は、{{name}}の体調やお悩みに合わせて心地よく身体を動かせるよう、心を込めてサポートさせていただきます。",
  "ピラティスが初めての場合でも、どうぞリラックスしてお越しくださいませ。",
  "",
  "もし事前にご不明な点や、お身体について相談したいことなどがございましたら、お気軽にお問い合わせください。",
  "",
  "万が一、日時の変更やキャンセルが発生する場合は、お早めにご連絡いただけますようお願いいたします。",
  "それでは、{{datetime}}に{{name}}にお会いできることを、スタッフ一同楽しみにお待ちしております。",
  "どうぞよろしくお願いいたします。",
];

/** Substitutes {{name}}/{{datetime}}/{{menu}} placeholders in a letter prose line. */
function renderLetterLine(line: string, vars: Record<string, string>): string {
  return line.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? "");
}

/** "2026-06-01" + "12:00" -> "2026年6月1日(月) 12:00" (JST calendar date, no TZ conversion). */
function formatJaDateTime(dateStr: string, timeStr?: string): string | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!m) return undefined;
  const [, y, mo, d] = m;
  const weekday = ["日", "月", "火", "水", "木", "金", "土"][
    new Date(Number(y), Number(mo) - 1, Number(d)).getDay()
  ];
  const base = `${y}年${Number(mo)}月${Number(d)}日(${weekday})`;
  return timeStr ? `${base} ${timeStr}` : base;
}

function buildConfirmationHtml(params: {
  clientName: string;
  submitterName?: string;
  formData: Record<string, string>;
  meta: ConfirmationMeta;
  /** Full URL of the submitting LP page — shown in the 問い合わせ内容 footer. */
  pageUrl?: string;
}): string {
  const letter = params.meta.letter;
  const letterDt1 = params.formData.date1
    ? formatJaDateTime(params.formData.date1, params.formData.time1)
    : undefined;
  if (letter && letterDt1) {
    const name = params.submitterName ? `${params.submitterName}様` : "お客様";
    const vars = { name, datetime: letterDt1, menu: letter.menu };
    const introLines = (letter.introLines ?? DEFAULT_LETTER_INTRO_LINES).map((l) =>
      renderLetterLine(l, vars),
    );
    const closingLines = (letter.closingLines ?? DEFAULT_LETTER_CLOSING_LINES).map((l) =>
      renderLetterLine(l, vars),
    );
    const lines = [
      name,
      "",
      ...introLines,
      "━━━━━━━━━━━━━━━━━━━━━",
      "■ ご予約内容",
      "━━━━━━━━━━━━━━━━━━━━━",
      `日時：${letterDt1}`,
      `メニュー： ${letter.menu}`,
      "場所：",
      letter.storeLabel,
      ...letter.storeAddressLines,
      "━━━━━━━━━━━━━━━━━━━━━",
      "■ 当日のお持ち物",
      "━━━━━━━━━━━━━━━━━━━━━",
      ...letter.items,
      "",
      "※道に迷われた際のお願い※",
      letter.directionsNote,
      "",
      ...closingLines,
    ];
    return `<div style="font-family: sans-serif; font-size: 14px; color: #222;">${linesToHtml(
      lines,
    )}</div>`;
  }

  const greeting = params.submitterName ? `${escapeHtml(params.submitterName)} 様` : "この度は";

  const storeValue = params.formData.store;
  const storeInfo = storeValue ? params.meta.stores?.[storeValue] : undefined;
  const storeLabel = storeInfo?.label
    ? `${params.clientName} ${storeInfo.label}`
    : undefined;

  const date1 = params.formData.date1;
  const dt1 = date1 ? formatJaDateTime(date1, params.formData.time1) : undefined;
  const date2 = params.formData.date2;
  const dt2 = date2 ? formatJaDateTime(date2, params.formData.time2) : undefined;

  // メニュー/所要時間/店舗名が揃っている場合のみ詳細フォーマットを使う。
  // 揃わない（未設定クライアント・想定外のフォーム構成）場合は簡易文言にフォールバック。
  if (storeLabel && dt1 && params.meta.duration && params.meta.menu) {
    const rows: [string, string][] = [["店舗", storeLabel], ["第1希望日時", dt1]];
    if (dt2) rows.push(["第2希望日時", dt2]);
    rows.push(["所要時間", params.meta.duration], ["メニュー", `・${params.meta.menu}`]);

    const rowsHtml = rows
      .map(
        ([label, value]) =>
          `<p style="margin:16px 0 0;color:#666;font-size:12px;">${escapeHtml(label)}</p>` +
          `<p style="margin:2px 0 0;font-size:14px;">${escapeHtml(value)}</p>`,
      )
      .join("");

    const addressHtml = storeInfo?.address
      ? `<p style="margin:20px 0 0;">${escapeHtml(storeLabel)}<br>${escapeHtml(storeInfo.address)}</p>`
      : "";

    return `
      <div style="font-family: sans-serif; font-size: 14px; color: #222;">
        <p>ご予約ありがとうございます</p>
        <p style="margin-top:16px;">${greeting} 以下の内容で予約申込みを承りました。24時間以内に担当者より予約確定についてご連絡いたします。</p>
        ${rowsHtml}
        ${addressHtml}
      </div>
    `;
  }

  // Echo the submission back to the sender so they keep a record of what they
  // sent — this fallback is the 問い合わせ-shaped path (no store/date/menu), so
  // without it the mail says nothing about the enquiry itself.
  const echoFields =
    params.meta.confirmationEcho === false
      ? undefined
      : params.meta.echoFields ?? params.meta.formFields;
  const echoHtml =
    echoFields && echoFields.length > 0
      ? `<div style="margin-top:24px;">${linesToHtml([
          "===========",
          params.meta.echoHeading ?? "お問い合わせ内容",
          ...renderFormFieldRows(echoFields, params.formData),
          ...undeclaredFormEntries(echoFields, params.formData)
            .filter(([k]) => !STAFF_ONLY_KEYS.has(k))
            .map(
            ([k, v]) => `${k}: ${v}`,
          ),
          "===========",
          `このメールは ${params.pageUrl ?? ""} から送信されました`,
        ])}</div>`
      : "";

  const proseHtml = (params.meta.confirmationLines ?? DEFAULT_CONFIRMATION_LINES)
    .map((line) =>
      escapeHtml(
        renderLetterLine(line, {
          name: params.submitterName ?? "",
          clientName: params.clientName,
        }),
      ),
    )
    .join("<br>\n      ");

  return `
    <div style="font-family: sans-serif; font-size: 14px; color: #222;">
      <p>${greeting}</p>
      <p>${proseHtml}</p>
      ${echoHtml}
      <p style="color:#999; font-size:12px; margin-top:24px;">
        ${escapeHtml(params.meta.confirmationFooter ?? DEFAULT_CONFIRMATION_FOOTER)}
      </p>
    </div>
  `;
}

/** Subject line for the customer confirmation email — rich format when store/date info is available. */
function buildConfirmationSubject(params: {
  clientName: string;
  formData: Record<string, string>;
  meta: ConfirmationMeta;
}): string {
  if (params.meta.confirmationSubject) {
    return renderLetterLine(params.meta.confirmationSubject, {
      name: typeof params.formData.name === "string" ? params.formData.name : "",
      clientName: params.clientName,
    });
  }

  const dt1 = params.formData.date1
    ? formatJaDateTime(params.formData.date1, params.formData.time1)
    : undefined;
  if (params.meta.letter && dt1) return `【ご予約完了】${params.meta.letter.storeLabel} ${dt1}`;

  const storeValue = params.formData.store;
  const storeInfo = storeValue ? params.meta.stores?.[storeValue] : undefined;
  const storeLabel = storeInfo?.label ? `${params.clientName}${storeInfo.label}` : undefined;
  if (storeLabel && dt1) return `【ご予約完了】${storeLabel} ${dt1}`;
  return `【${params.clientName}】お申し込みを受け付けました`;
}

interface BookingCardMeta {
  /** Shown in the 「メニュー」 row, e.g. 「オンライン無料相談」. */
  menu: string;
  /** Shown in the 「所要時間」 row, e.g. 「30分」. Also used to print the end time when `durationMinutes` is set. */
  durationLabel: string;
  durationMinutes?: number;
  /** Shown in the 「場所」 row, e.g. 「オンライン（Google Meet）」. */
  place?: string;
  /** Extra form_data rows shown under the fixed ones, in this order (label/value like the rest). */
  inputFields?: FormFieldMeta[];
  /** Customer mail: the note block under the button (heading + lines). */
  noteTitle?: string;
  noteLines?: string[];
}

/* ── カード形式の予約メール（rusk-reservation の lib/notifications/templates.ts と同じ見た目） ── */

function cardWrap(title: string, body: string): string {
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

function cardButton(href: string, label: string): string {
  return `<p style="text-align:center;margin:24px 0;">
  <a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 24px;background:#111;color:#fff;border-radius:6px;text-decoration:none;font-weight:600;font-size:14px;">${escapeHtml(label)}</a>
</p>`;
}

interface CardBooking {
  clientName: string;
  when: string;
  rows: [string, string][];
  meetUrl: string;
}

function cardBooking(meta: BookingCardMeta, clientName: string, formData: Record<string, string>): CardBooking {
  const start = formatJaDateTime(formData.date1, formData.time1) ?? formData.date1;
  let when = start;
  if (meta.durationMinutes && /^\d{2}:\d{2}$/.test(formData.time1 ?? "")) {
    const [h, m] = formData.time1.split(":").map(Number);
    const end = h * 60 + m + meta.durationMinutes;
    when = `${start}〜${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`;
  }
  const rows: [string, string][] = [
    ["日時", when],
    ["所要時間", meta.durationLabel],
    ["メニュー", meta.menu],
    ...(meta.place ? [["場所", meta.place] as [string, string]] : []),
    ...(meta.inputFields ?? [])
      .map((f) => [f.label, formData[f.name] ?? ""] as [string, string])
      .filter(([, v]) => v),
  ];
  return { clientName, when: start, rows, meetUrl: formData.meet_url ?? "" };
}

function cardDetailsHtml(b: CardBooking): string {
  const rows = [["予約先", b.clientName] as [string, string], ...b.rows]
    .map(
      ([label, value], i) => `
    <p style="margin:0 0 6px;font-size:12px;color:#888;">${escapeHtml(label)}</p>
    <p style="margin:0 0 12px;font-size:${i < 2 ? "15px;font-weight:600" : "14px"};white-space:pre-wrap;">${escapeHtml(value)}</p>`,
    )
    .join("");
  return `
<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="border:1px solid #eee;border-radius:6px;margin:16px 0;">
  <tr><td style="padding:14px;">${rows}
  </td></tr>
</table>`;
}

function cardDetailsText(b: CardBooking): string {
  return [["予約先", b.clientName] as [string, string], ...b.rows]
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
}

function buildCardCustomerMail(
  meta: BookingCardMeta,
  clientName: string,
  formData: Record<string, string>,
): { subject: string; html: string; text: string } {
  const b = cardBooking(meta, clientName, formData);
  const name = formData.name ?? "";
  const subject = `【ご予約完了】${clientName} ${b.when}`;
  const noteHtml = meta.noteLines?.length
    ? `<p style="margin:0;font-size:12px;color:#666;line-height:1.7;">
  <strong style="color:#111;">${escapeHtml(meta.noteTitle ?? "【予約の変更・キャンセルについて】")}</strong><br />
  ${meta.noteLines.map(escapeHtml).join("<br />\n  ")}
</p>`
    : "";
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
${noteHtml}
`,
  );
  const text = `${name} 様

このたびはご予約ありがとうございます。
以下の内容で予約を承りました。

${cardDetailsText(b)}
${b.meetUrl ? `\n▼ Google Meet（お時間になりましたらこちらからご参加ください）\n${b.meetUrl}\n` : ""}${
    meta.noteLines?.length
      ? `\n${meta.noteTitle ?? "【予約の変更・キャンセルについて】"}\n${meta.noteLines.join("\n")}\n`
      : ""
  }`;
  return { subject, html, text };
}

function buildCardAdminMail(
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

class SlotTaken extends Error {}

/** form_data keys written for staff only — never echoed back to the submitter. */
const STAFF_ONLY_KEYS = new Set(["calendar_error"]);

/**
 * 予約を担当者の Google カレンダーに入れる（`confirmation_meta.calendar` が有効な
 * クライアントの、日時付きの送信のみ）。結果は form_data に書き足す:
 *   - meet_url       … 成功時の Google Meet のURL
 *   - calendar_error … Google 側で失敗したとき。予約そのものは落とさず、
 *                       管理者宛メールで手動対応を促す
 * 埋まっていた場合だけ "unavailable" を返し、呼び出し側が 409 で弾く。
 */
async function bookCalendar(
  meta: ConfirmationMeta | null,
  payload: Payload,
): Promise<"skipped" | "booked" | "unavailable"> {
  const cal = meta?.calendar;
  const { date1, time1 } = payload.form_data;
  if (!cal?.enabled || !date1 || !time1) return "skipped";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date1) || !/^\d{2}:\d{2}$/.test(time1)) return "skipped";

  if (!CALENDAR_CONFIGURED) {
    payload.form_data.calendar_error = "Googleカレンダー連携が未設定です。予定とMeetを手動で作成してください。";
    return "booked";
  }

  const start = new Date(`${date1}T${time1}:00+09:00`).toISOString();
  const end = new Date(Date.parse(start) + cal.durationMinutes * 60_000).toISOString();
  const eventId = eventIdFor(payload.event_id);
  const fields = resolveMeta(meta, payload.form_data).formFields ?? [];

  try {
    // 同じ送信の再試行なら、作成済みの予定をそのまま使う（自分の予定で「埋まっている」と判定しない）。
    let event = eventId ? await getEvent(eventId) : null;
    if (!event) {
      const busy = await freeBusy(start, end);
      if (busy.some((b) => overlaps(start, end, b))) throw new SlotTaken();
      const vars = { company: payload.form_data.company ?? "", name: payload.form_data.name ?? "" };
      event = await createMeetEvent({
        eventId,
        summary: cal.summary.replace(/\{\{(\w+)\}\}/g, (_, k: string) => vars[k as keyof typeof vars] ?? ""),
        description: [
          ...renderFormFieldRows(fields.filter((f) => f.name !== "meet_url"), payload.form_data),
          "",
          `送信元: ${payload.page_url ?? ""}`,
        ].join("\n"),
        start,
        end,
        attendeeEmail: payload.form_data.email?.trim() || undefined,
        attendeeName: payload.form_data.name,
      });
    }
    payload.form_data.meet_url = event.meetUrl;
    return "booked";
  } catch (e) {
    if (e instanceof SlotTaken) return "unavailable";
    console.error(`[form-submit] calendar booking failed: ${e}`);
    payload.form_data.calendar_error = "Googleカレンダーへの登録に失敗しました。予定とMeetを手動で作成してください。";
    return "booked";
  }
}

/** 管理者宛通知 + 入力者宛確認メールを送信する（form_submit イベントのみ呼ばれる想定）。 */
async function sendNotificationEmails(
  client: { name: string; notify_emails: string[]; confirmation_meta: ConfirmationMeta },
  payload: Payload,
): Promise<void> {
  const tasks: Promise<void>[] = [];
  const clientName = client.name || payload.client_slug;
  const meta = resolveMeta(client.confirmation_meta, payload.form_data);

  // 予約（日時付き）でカード形式が設定されていれば、両方のメールをそちらで送る。
  const card = meta.bookingCard && payload.form_data.date1 ? meta.bookingCard : undefined;
  if (card) {
    const admin = buildCardAdminMail(card, clientName, payload.form_data, payload.page_url);
    for (const notifyEmail of client.notify_emails ?? []) {
      tasks.push(
        sendBrevoEmail({
          toEmail: notifyEmail,
          fromName: `【予約通知】${clientName}`,
          subject: admin.subject,
          htmlContent: admin.html,
          textContent: admin.text,
        }).catch((e) => console.error(`[form-submit] admin booking email failed (${notifyEmail}): ${e}`)),
      );
    }
    const to = payload.form_data.email?.trim();
    if (to) {
      const customer = buildCardCustomerMail(card, clientName, payload.form_data);
      tasks.push(
        sendBrevoEmail({
          toEmail: to,
          toName: payload.form_data.name,
          fromName: clientName,
          subject: customer.subject,
          htmlContent: customer.html,
          textContent: customer.text,
        }).catch((e) => console.error(`[form-submit] customer booking email failed: ${e}`)),
      );
    }
    if (tasks.length > 0) await Promise.all(tasks);
    return;
  }

  // 通知先が複数ある場合、宛先同士がお互いのアドレスを見えないよう
  // 1通のメールにまとめず、宛先ごとに個別送信する。
  for (const notifyEmail of client.notify_emails ?? []) {
    tasks.push(
      sendBrevoEmail({
        toEmail: notifyEmail,
        fromName: `${clientName} LP通知`,
        subject: buildAdminNotificationSubject(
          payload.form_data,
          meta,
        ),
        htmlContent: buildAdminNotificationHtml({
          formData: payload.form_data,
          utm: payload.utm,
          meta,
          pageUrl: payload.page_url,
        }),
      }).catch((e) => console.error(`[form-submit] admin notify email failed (${notifyEmail}): ${e}`)),
    );
  }

  const submitterEmail =
    typeof payload.form_data.email === "string" ? payload.form_data.email.trim() : "";
  if (submitterEmail) {
    const submitterName =
      typeof payload.form_data.name === "string" ? payload.form_data.name : undefined;
    tasks.push(
      sendBrevoEmail({
        toEmail: submitterEmail,
        toName: submitterName,
        fromName: clientName,
        subject: buildConfirmationSubject({
          clientName,
          formData: payload.form_data,
          meta,
        }),
        htmlContent: buildConfirmationHtml({
          clientName,
          submitterName,
          formData: payload.form_data,
          meta,
          pageUrl: payload.page_url,
        }),
      }).catch((e) => console.error(`[form-submit] confirmation email failed: ${e}`)),
    );
  }

  if (tasks.length > 0) await Promise.all(tasks);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);

  let parsed: unknown;
  try {
    parsed = await req.json();
  } catch {
    return json({ error: "invalid JSON" }, 400);
  }

  const result = validate(parsed);
  if (!result.ok) return json({ error: result.error }, 400);
  const payload = result.value;

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });

  // Resolve the client by slug.
  const { data: client, error: clientErr } = await supabase
    .from("clients")
    .select("id, name, commitad_client_id, notify_emails, confirmation_meta")
    .eq("slug", payload.client_slug)
    .maybeSingle();

  if (clientErr) return json({ error: "client lookup failed" }, 500);
  if (!client) return json({ error: "unknown client_slug" }, 404);

  // 予約付きの送信は、記録より先にカレンダーを押さえる。埋まっていたら記録もしない。
  if (payload.event_type === "form_submit") {
    const booking = await bookCalendar(client.confirmation_meta, payload);
    if (booking === "unavailable") return json({ error: "slot unavailable" }, 409);
  }

  // Insert the submission. event_id is the idempotency key (PK), so a retried
  // POST with the same id is ignored rather than double-counted.
  // .select("id") lets us tell a genuine insert apart from an ignored duplicate
  // (ignored rows are omitted from the returned representation) — used below to
  // avoid re-sending notification emails on a retried request.
  const { data: insertedRows, error: insertErr } = await supabase
    .from("submissions")
    .upsert(
      {
        id: payload.event_id,
        client_id: client.id,
        event_type: payload.event_type,
        form_data: payload.form_data,
        utm: payload.utm,
        user_agent: req.headers.get("user-agent"),
        referrer: payload.referrer ?? null,
        occurred_at: payload.occurred_at,
      },
      { onConflict: "id", ignoreDuplicates: true },
    )
    .select("id");

  if (insertErr) return json({ error: "insert failed", detail: insertErr.message }, 500);
  const isNewSubmission = (insertedRows?.length ?? 0) > 0;

  // メール通知（form_submitのみ、かつ今回はじめて記録された送信のみ）。
  // 失敗しても本処理（Webhook配送・レスポンス）は継続する。
  if (isNewSubmission && payload.event_type === "form_submit") {
    try {
      await sendNotificationEmails(client, payload);
    } catch (e) {
      console.error(`[form-submit] notification emails threw: ${e}`);
    }
  }

  // Build the CommitAd webhook payload (spec §7).
  const webhookPayload = {
    submission_id: payload.event_id,
    commitad_client_id: client.commitad_client_id,
    lp_slug: payload.client_slug,
    event_type: payload.event_type,
    form_data: payload.form_data,
    utm: payload.utm,
    occurred_at: payload.occurred_at,
  };

  // If the webhook is not configured, skip delivery and only log.
  if (!COMMITAD_WEBHOOK_URL || !COMMITAD_WEBHOOK_SECRET) {
    console.log(
      `[form-submit] webhook not configured — skipped delivery for submission ${payload.event_id}`,
    );
    return json({ ok: true, submission_id: payload.event_id, webhook: "skipped" });
  }

  // Attempt delivery; on any failure enqueue for cron-driven retry.
  const body = JSON.stringify(webhookPayload);
  let delivered = false;
  try {
    const signature = await sign(body, COMMITAD_WEBHOOK_SECRET);
    const res = await fetch(COMMITAD_WEBHOOK_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "X-Signature": signature },
      body,
    });
    delivered = res.ok;
    if (!res.ok) console.error(`[form-submit] webhook responded ${res.status}`);
  } catch (e) {
    console.error(`[form-submit] webhook delivery threw: ${e}`);
  }

  if (!delivered) {
    await supabase.from("pending_webhooks").insert({
      submission_id: payload.event_id,
      payload: webhookPayload,
      attempts: 1,
      next_retry_at: new Date(Date.now() + 60_000).toISOString(),
      status: "pending",
    });
    return json({ ok: true, submission_id: payload.event_id, webhook: "queued" });
  }

  return json({ ok: true, submission_id: payload.event_id, webhook: "delivered" });
});
