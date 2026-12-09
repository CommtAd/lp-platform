// booking-manage Edge Function — お客様自身による予約の確認・日程変更・キャンセル。
//
//   GET  ?t=<booking_token>                         → 予約内容（表示用の最小限）
//   POST { t, action: "cancel" }                     → キャンセル
//   POST { t, action: "reschedule", date1, time1 }  → 日程変更（日本時間の "YYYY-MM-DD" / "HH:MM"）
//
// 予約は form-submit が作った submissions の1行（form_data に date1 / time1 /
// booking_token / calendar_event_id / meet_url）。トークンは予約完了メールの
// 「予約の確認・変更・キャンセル」リンクにだけ載る推測不能な値で、これが鍵になる。
//
// 締め切り: 開始の `confirmation_meta.calendar.changeDeadlineMinutes`（既定60）分前まで。
// それ以降はページ側で「担当者へご連絡ください」と出す。
//
// どちらの操作も、Google カレンダーの予定（削除 / 時間の移動・Meet はそのまま）→
// submissions の更新 → カード形式のメール（お客様宛・担当者宛）の順に行う。
// キャンセルした予約は form_data.booking_status = "cancelled" になり、
// get_booked_slots が返さなくなる（0045）。

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { type BookingCardMeta, buildCardChangeMails } from "../_shared/booking-card.ts";
import {
  CALENDAR_CONFIGURED,
  createMeetEvent,
  deleteEvent,
  eventIdFor,
  hasOtherEvents,
  moveEvent,
  renderEventSummary,
} from "../_shared/google-calendar.ts";
import { formatJaDateTime, sendBrevoEmail } from "../_shared/mail.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "content-type": "application/json", "cache-control": "no-store" },
  });
}

interface ClientRow {
  slug: string;
  name: string;
  notify_emails: string[] | null;
  confirmation_meta: {
    calendar?: { enabled: boolean; durationMinutes: number; summary: string; changeDeadlineMinutes?: number };
    scheduled?: { bookingCard?: BookingCardMeta };
  } | null;
}

interface Booking {
  id: string;
  formData: Record<string, string>;
  client: ClientRow;
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });

async function findBooking(token: string): Promise<Booking | null> {
  if (!/^[A-Za-z0-9_-]{24,64}$/.test(token)) return null;
  const { data: sub } = await supabase
    .from("submissions")
    .select("id, client_id, form_data")
    .eq("event_type", "form_submit")
    .eq("form_data->>booking_token", token)
    .maybeSingle();
  if (!sub) return null;
  const { data: client } = await supabase
    .from("clients")
    .select("slug, name, notify_emails, confirmation_meta")
    .eq("id", sub.client_id)
    .maybeSingle();
  if (!client?.confirmation_meta?.calendar?.enabled) return null;
  return { id: sub.id, formData: sub.form_data as Record<string, string>, client: client as ClientRow };
}

function startOf(date: string, time: string): number {
  return Date.parse(`${date}T${time}:00+09:00`);
}

function deadlineOf(b: Booking): number {
  const minutes = b.client.confirmation_meta?.calendar?.changeDeadlineMinutes ?? 60;
  return startOf(b.formData.date1, b.formData.time1) - minutes * 60_000;
}

function view(b: Booking) {
  const cal = b.client.confirmation_meta!.calendar!;
  const cancelled = b.formData.booking_status === "cancelled";
  const deadline = deadlineOf(b);
  return {
    slug: b.client.slug,
    clientName: b.client.name,
    date1: b.formData.date1,
    time1: b.formData.time1,
    durationMinutes: cal.durationMinutes,
    name: b.formData.name ?? "",
    company: b.formData.company ?? "",
    stance: b.formData.stance ?? "",
    meetUrl: cancelled ? "" : b.formData.meet_url ?? "",
    status: cancelled ? "cancelled" : "active",
    deadline: new Date(deadline).toISOString(),
    canModify: !cancelled && Date.now() < deadline,
  };
}

async function save(b: Booking, formData: Record<string, string>): Promise<void> {
  const { error } = await supabase.from("submissions").update({ form_data: formData }).eq("id", b.id);
  if (error) throw new Error(`submissions update failed: ${error.message}`);
}

/** 変更・キャンセルのメール。失敗しても操作自体は成功させる（Google と DB は更新済みのため）。 */
async function notify(
  b: Booking,
  kind: "rescheduled" | "cancelled",
  formData: Record<string, string>,
  previousWhen: string | undefined,
  manageUrl: string | undefined,
): Promise<void> {
  const card = b.client.confirmation_meta?.scheduled?.bookingCard;
  if (!card) return;
  const mails = buildCardChangeMails({ kind, meta: card, clientName: b.client.name, formData, previousWhen, manageUrl });
  const tasks: Promise<void>[] = [];
  for (const to of b.client.notify_emails ?? []) {
    tasks.push(
      sendBrevoEmail({
        toEmail: to,
        fromName: `【予約通知】${b.client.name}`,
        subject: mails.admin.subject,
        htmlContent: mails.admin.html,
        textContent: mails.admin.text,
      }).catch((e) => console.error(`[booking-manage] admin mail failed (${to}): ${e}`)),
    );
  }
  const customer = formData.email?.trim();
  if (customer) {
    tasks.push(
      sendBrevoEmail({
        toEmail: customer,
        toName: formData.name,
        fromName: b.client.name,
        subject: mails.customer.subject,
        htmlContent: mails.customer.html,
        textContent: mails.customer.text,
      }).catch((e) => console.error(`[booking-manage] customer mail failed: ${e}`)),
    );
  }
  await Promise.all(tasks);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });

  if (req.method === "GET") {
    const b = await findBooking(new URL(req.url).searchParams.get("t") ?? "");
    if (!b) return json({ error: "not_found" }, 404);
    return json(view(b));
  }

  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  let body: { t?: string; action?: string; date1?: string; time1?: string; manageUrl?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid JSON" }, 400);
  }

  const b = await findBooking(body.t ?? "");
  if (!b) return json({ error: "not_found" }, 404);
  if (b.formData.booking_status === "cancelled") return json({ error: "already_cancelled" }, 409);
  if (Date.now() >= deadlineOf(b)) return json({ error: "deadline_passed" }, 403);
  if (!CALENDAR_CONFIGURED) return json({ error: "calendar_not_configured" }, 503);

  const cal = b.client.confirmation_meta!.calendar!;
  const eventId = b.formData.calendar_event_id || eventIdFor(b.id) || "";
  const previousWhen = formatJaDateTime(b.formData.date1, b.formData.time1);
  // メール内の「予約の確認・変更・キャンセル」リンク。ページ側が自分の URL を渡す。
  const manageUrl = typeof body.manageUrl === "string" && /^https?:\/\//.test(body.manageUrl) ? body.manageUrl : undefined;

  try {
    if (body.action === "cancel") {
      if (eventId) await deleteEvent(eventId);
      const formData = { ...b.formData, booking_status: "cancelled", cancelled_at: new Date().toISOString() };
      await save(b, formData);
      await notify(b, "cancelled", formData, undefined, undefined);
      return json({ ...view({ ...b, formData }) });
    }

    if (body.action === "reschedule") {
      const { date1 = "", time1 = "" } = body;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date1) || !/^\d{2}:\d{2}$/.test(time1)) {
        return json({ error: "invalid_slot" }, 400);
      }
      if (date1 === b.formData.date1 && time1 === b.formData.time1) return json({ error: "same_slot" }, 400);
      const startMs = startOf(date1, time1);
      // 新しい日時も、締め切り（開始の○分前）より先でないと受けない。
      if (startMs - (cal.changeDeadlineMinutes ?? 60) * 60_000 <= Date.now()) {
        return json({ error: "too_soon" }, 400);
      }
      const start = new Date(startMs).toISOString();
      const end = new Date(startMs + cal.durationMinutes * 60_000).toISOString();
      if (await hasOtherEvents(start, end, eventId)) return json({ error: "slot_unavailable" }, 409);

      let event = eventId ? await moveEvent(eventId, start, end) : null;
      if (!event) {
        // 担当者がカレンダーから予定を消していた場合は作り直す（Meet の URL は新しくなる）。
        event = await createMeetEvent({
          eventId: null,
          summary: renderEventSummary(cal.summary, b.formData),
          description: `日程変更により再作成した予定です。\n送信ID: ${b.id}`,
          start,
          end,
          attendeeEmail: b.formData.email?.trim() || undefined,
          attendeeName: b.formData.name,
        });
      }
      const formData = {
        ...b.formData,
        date1,
        time1,
        meet_url: event.meetUrl || b.formData.meet_url || "",
        calendar_event_id: event.id,
        rescheduled_at: new Date().toISOString(),
      };
      await save(b, formData);
      await notify(b, "rescheduled", formData, previousWhen, manageUrl);
      return json({ ...view({ ...b, formData }) });
    }

    return json({ error: "invalid action" }, 400);
  } catch (e) {
    console.error(`[booking-manage] ${body.action} failed: ${e}`);
    return json({ error: "failed" }, 502);
  }
});
