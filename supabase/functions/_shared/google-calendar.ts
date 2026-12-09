// Google カレンダー連携（担当者1人のカレンダー）。
//
// 認証は担当者本人の OAuth リフレッシュトークン（Workspace・同意画面「内部」なので
// 失効しない）。取得手順は docs/google-calendar-booking.md、取得スクリプトは
// scripts/google-calendar-auth.ts。値はすべて Supabase の secrets に置く:
//   GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REFRESH_TOKEN
//   GOOGLE_CALENDAR_ID（省略時 "primary" = トークンを発行した担当者のメインカレンダー）
//
// 使い道は2つだけ:
//   - freeBusy: 予定が入っている時間帯（件名などの中身は返らない）
//   - createMeetEvent: Google Meet 付きの予定を作り、お客様を招待する

const CLIENT_ID = Deno.env.get("GOOGLE_CLIENT_ID") ?? "";
const CLIENT_SECRET = Deno.env.get("GOOGLE_CLIENT_SECRET") ?? "";
const REFRESH_TOKEN = Deno.env.get("GOOGLE_REFRESH_TOKEN") ?? "";
const CALENDAR_ID = Deno.env.get("GOOGLE_CALENDAR_ID") || "primary";

const API = "https://www.googleapis.com/calendar/v3";

export const CALENDAR_CONFIGURED = Boolean(CLIENT_ID && CLIENT_SECRET && REFRESH_TOKEN);

export interface BusyInterval {
  start: string;
  end: string;
}

/** リフレッシュトークンからアクセストークンを取る。1時間有効だが、呼び出しごとに取り直す（流量が少ないため）。 */
async function accessToken(): Promise<string> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token: REFRESH_TOKEN,
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) throw new Error(`google token ${res.status}: ${await res.text()}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

async function google(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await accessToken();
  return fetch(`${API}${path}`, {
    ...init,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json", ...init.headers },
  });
}

/** 担当者カレンダーの予定が入っている時間帯。 */
export async function freeBusy(timeMin: string, timeMax: string): Promise<BusyInterval[]> {
  const res = await google("/freeBusy", {
    method: "POST",
    body: JSON.stringify({ timeMin, timeMax, timeZone: "Asia/Tokyo", items: [{ id: CALENDAR_ID }] }),
  });
  if (!res.ok) throw new Error(`google freeBusy ${res.status}: ${await res.text()}`);
  const body = (await res.json()) as {
    calendars: Record<string, { busy?: BusyInterval[]; errors?: unknown[] }>;
  };
  const cal = Object.values(body.calendars)[0];
  if (!cal || cal.errors?.length) throw new Error(`google freeBusy calendar error: ${JSON.stringify(cal?.errors)}`);
  return cal.busy ?? [];
}

/**
 * Google のイベントIDは base32hex（0-9a-v）で5〜1024文字。送信の event_id（UUID）から
 * ハイフンを抜けばそのまま使えるので、同じ送信の再試行で予定が二重にできない。
 */
export function eventIdFor(submissionId: string): string | null {
  const id = submissionId.toLowerCase().replace(/-/g, "");
  return /^[0-9a-v]{5,1024}$/.test(id) ? id : null;
}

export interface MeetEvent {
  id: string;
  meetUrl: string;
  htmlLink: string;
}

function toMeetEvent(e: {
  id: string;
  hangoutLink?: string;
  htmlLink: string;
  conferenceData?: { entryPoints?: { entryPointType: string; uri: string }[] };
}): MeetEvent {
  const video = e.conferenceData?.entryPoints?.find((p) => p.entryPointType === "video")?.uri;
  return { id: e.id, meetUrl: e.hangoutLink ?? video ?? "", htmlLink: e.htmlLink };
}

/** 既に作った予定（同じ送信の再試行）。無ければ null。 */
export async function getEvent(eventId: string): Promise<MeetEvent | null> {
  const res = await google(`/calendars/${encodeURIComponent(CALENDAR_ID)}/events/${eventId}`);
  if (res.status === 404 || res.status === 410) return null;
  if (!res.ok) throw new Error(`google events.get ${res.status}: ${await res.text()}`);
  const e = await res.json();
  return e.status === "cancelled" ? null : toMeetEvent(e);
}

/**
 * Meet 付きの予定を作る。`sendUpdates: "all"` なので、お客様には Google から
 * Meet のURL入りの招待メールが届き、相手のカレンダーにも予定が入る。
 */
export async function createMeetEvent(params: {
  eventId: string | null;
  summary: string;
  description: string;
  start: string;
  end: string;
  attendeeEmail?: string;
  attendeeName?: string;
}): Promise<MeetEvent> {
  const body = {
    ...(params.eventId ? { id: params.eventId } : {}),
    summary: params.summary,
    description: params.description,
    start: { dateTime: params.start, timeZone: "Asia/Tokyo" },
    end: { dateTime: params.end, timeZone: "Asia/Tokyo" },
    attendees: params.attendeeEmail
      ? [{ email: params.attendeeEmail, displayName: params.attendeeName }]
      : [],
    conferenceData: {
      createRequest: {
        requestId: params.eventId ?? crypto.randomUUID(),
        conferenceSolutionKey: { type: "hangoutsMeet" },
      },
    },
    reminders: { useDefault: true },
  };
  const res = await google(
    `/calendars/${encodeURIComponent(CALENDAR_ID)}/events?conferenceDataVersion=1&sendUpdates=all`,
    { method: "POST", body: JSON.stringify(body) },
  );
  if (!res.ok) throw new Error(`google events.insert ${res.status}: ${await res.text()}`);
  return toMeetEvent(await res.json());
}

/** 2つの時間帯が重なるか（端が接しているだけなら重ならない）。 */
export function overlaps(aStart: string, aEnd: string, b: BusyInterval): boolean {
  return Date.parse(aStart) < Date.parse(b.end) && Date.parse(b.start) < Date.parse(aEnd);
}

/**
 * 予定を削除する（お客様の予約キャンセル）。`sendUpdates: "all"` なので、お客様にも
 * Google からキャンセル通知が届く。担当者がすでに消していた場合（404/410）も成功扱い。
 */
export async function deleteEvent(eventId: string): Promise<void> {
  const res = await google(
    `/calendars/${encodeURIComponent(CALENDAR_ID)}/events/${eventId}?sendUpdates=all`,
    { method: "DELETE" },
  );
  if (res.ok || res.status === 404 || res.status === 410) return;
  throw new Error(`google events.delete ${res.status}: ${await res.text()}`);
}

/**
 * 予定の時間だけを動かす（お客様の日程変更）。Meet のURLはそのまま残る。
 * 担当者が予定を消していた場合は null を返す（呼び出し側で作り直す）。
 */
export async function moveEvent(eventId: string, start: string, end: string): Promise<MeetEvent | null> {
  const res = await google(
    `/calendars/${encodeURIComponent(CALENDAR_ID)}/events/${eventId}?sendUpdates=all&conferenceDataVersion=1`,
    {
      method: "PATCH",
      body: JSON.stringify({
        start: { dateTime: start, timeZone: "Asia/Tokyo" },
        end: { dateTime: end, timeZone: "Asia/Tokyo" },
      }),
    },
  );
  if (res.status === 404 || res.status === 410) return null;
  if (!res.ok) throw new Error(`google events.patch ${res.status}: ${await res.text()}`);
  const e = await res.json();
  return e.status === "cancelled" ? null : toMeetEvent(e);
}

/**
 * 指定の時間帯に、`excludeEventId` 以外の予定が入っているか。
 * 日程変更では自分の予定が元の時間を埋めているので、freeBusy では判定できない
 * （中身が見えないため自分の予定を除けない）。予定一覧から自分を除いて数える。
 * 「空き時間として表示」の予定（transparent）は freeBusy と同じく数えない。
 */
export async function hasOtherEvents(timeMin: string, timeMax: string, excludeEventId?: string): Promise<boolean> {
  const params = new URLSearchParams({ timeMin, timeMax, singleEvents: "true", maxResults: "50" });
  const res = await google(`/calendars/${encodeURIComponent(CALENDAR_ID)}/events?${params}`);
  if (!res.ok) throw new Error(`google events.list ${res.status}: ${await res.text()}`);
  const body = (await res.json()) as {
    items?: { id: string; status?: string; transparency?: string }[];
  };
  return (body.items ?? []).some(
    (e) => e.id !== excludeEventId && e.status !== "cancelled" && e.transparency !== "transparent",
  );
}

/**
 * 予定の件名。`{{company}}` `{{stance_tag}}` のように form_data の任意の項目を差し込める。
 * 値の無い項目で「【】」だけが残った場合は消す（古い予約や任意項目が空のとき）。
 */
export function renderEventSummary(template: string, formData: Record<string, string>): string {
  return template
    .replace(/\{\{(\w+)\}\}/g, (_, k: string) => formData[k] ?? "")
    .replace(/【\s*】/g, "")
    .trim();
}
