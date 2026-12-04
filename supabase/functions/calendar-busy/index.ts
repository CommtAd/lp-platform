// calendar-busy Edge Function
//   GET ?slug=<client slug>&from=<ISO>&to=<ISO>
//   → { busy: [{ start, end }] }  担当者の Google カレンダーで予定が入っている時間帯。
//
// LP の予約カレンダー（apps/lp/clients/pilates/BookingCalendar.tsx）が × を付けるために使う。
// 公開エンドポイントなので、返すのは時間帯だけ（件名・参加者などは freeBusy の仕様上そもそも来ない）。
// `confirmation_meta.calendar.enabled` が true のクライアントにしか答えない。
//
// 予約の最終判定はここではなく form-submit が行う（送信直前にもう一度 freeBusy を引く）。

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { CALENDAR_CONFIGURED, freeBusy } from "../_shared/google-calendar.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

/** 一度に引ける期間の上限。LP は4週先までしか出さない。 */
const MAX_RANGE_MS = 40 * 24 * 60 * 60 * 1000;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "content-type": "application/json", "cache-control": "no-store" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "GET") return json({ error: "method not allowed" }, 405);
  if (!CALENDAR_CONFIGURED) return json({ error: "calendar not configured" }, 503);

  const url = new URL(req.url);
  const slug = url.searchParams.get("slug") ?? "";
  const from = Date.parse(url.searchParams.get("from") ?? "");
  const to = Date.parse(url.searchParams.get("to") ?? "");
  if (!slug || Number.isNaN(from) || Number.isNaN(to) || to <= from || to - from > MAX_RANGE_MS) {
    return json({ error: "invalid params" }, 400);
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  const { data: client } = await supabase
    .from("clients")
    .select("confirmation_meta")
    .eq("slug", slug)
    .maybeSingle();
  if (!client?.confirmation_meta?.calendar?.enabled) return json({ error: "calendar disabled" }, 404);

  try {
    const busy = await freeBusy(new Date(from).toISOString(), new Date(to).toISOString());
    return json({ busy });
  } catch (e) {
    console.error(`[calendar-busy] ${e}`);
    return json({ error: "calendar lookup failed" }, 502);
  }
});
