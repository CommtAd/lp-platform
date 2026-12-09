"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useSearchParams } from "next/navigation";
import LPCanvas from "@/components/LPCanvas";
import { SUPABASE_URL } from "@/lib/env";
import { SlotPicker, formatSlot } from "./BookingCalendar";
import config from "./config";

/**
 * 予約の確認・日程変更・キャンセル（`/seitai/booking?t=<トークン>`）。pilates/ManageBooking.tsx の複製で、配色だけ変えている。
 *
 * 予約完了メールの「予約の確認・変更・キャンセル」ボタンから開く。トークンは
 * 予約ごとの推測不能な値で、Edge Function booking-manage がそれで予約を引く。
 *   - 日程変更: 予約と同じマス目（SlotPicker）から選び直す。Google カレンダーの予定は
 *     新しい時間へ移動し、Meet の URL は変わらない。
 *   - キャンセル: Google カレンダーの予定を削除し、その枠を空ける。
 * どちらも開始の1時間前まで（`confirmation_meta.calendar.changeDeadlineMinutes`）。
 *
 * LPShell を使わない（広告タグ・ヒートマップを載せない）ので、LPの計測には入らない。
 */

const PURPLE = "#9ABD6B";
const PLUM = "#3F6E12";
const GREEN = "#38BA36";
const CREAM = "#F9F8F6";
const LINE = "#E5E7EB";
const BODY = "#4A4F46";
const MUTED = "#8A8F86";
const RED = "#C2410C";

const ENDPOINT = SUPABASE_URL ? `${SUPABASE_URL}/functions/v1/booking-manage` : "";

interface BookingView {
  clientName: string;
  date1: string;
  time1: string;
  durationMinutes: number;
  name: string;
  company: string;
  stance: string;
  meetUrl: string;
  status: "active" | "cancelled";
  canModify: boolean;
}

type Mode = "view" | "reschedule" | "cancel";

/** booking-manage のエラーコード → お客様向けの文言。 */
const ERRORS: Record<string, string> = {
  slot_unavailable: "申し訳ありません。その日時はたった今埋まりました。別の日時をお選びください。",
  deadline_passed: "開始の1時間前を過ぎたため、ここからは変更・キャンセルできません。",
  too_soon: "変更先は、開始の1時間以上前の日時をお選びください。",
  already_cancelled: "このご予約はすでにキャンセルされています。",
  same_slot: "現在と同じ日時です。別の日時をお選びください。",
};
const GENERIC_ERROR = "処理できませんでした。通信環境をご確認のうえ、時間をおいてお試しください。";

export default function ManageBooking() {
  const token = useSearchParams().get("t") ?? "";
  const [booking, setBooking] = useState<BookingView | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "notfound">("loading");
  const [mode, setMode] = useState<Mode>("view");
  const [selected, setSelected] = useState<{ date: string; time: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<"" | "rescheduled" | "cancelled">("");

  useEffect(() => {
    if (!token || !ENDPOINT) {
      setState("notfound");
      return;
    }
    fetch(`${ENDPOINT}?${new URLSearchParams({ t: token })}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error();
        setBooking((await res.json()) as BookingView);
        setState("ready");
      })
      .catch(() => setState("notfound"));
  }, [token]);

  const post = async (action: "cancel" | "reschedule") => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          t: token,
          action,
          ...(action === "reschedule" && selected ? { date1: selected.date, time1: selected.time } : {}),
          manageUrl: window.location.href,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(ERRORS[body.error as string] ?? GENERIC_ERROR);
        if (body.error === "slot_unavailable") setSelected(null);
        return;
      }
      setBooking(body as BookingView);
      setDone(action === "cancel" ? "cancelled" : "rescheduled");
      setMode("view");
      setSelected(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError(GENERIC_ERROR);
    } finally {
      setBusy(false);
    }
  };

  const btn: CSSProperties = { height: 52, borderRadius: 12, fontSize: 15, fontWeight: 700 };

  return (
    // 内容が短いページなので、キャンバスの外も同じ生成りにして下に帯が出ないようにする。
    <div style={{ background: CREAM, minHeight: "100vh", color: "#2B2B2B" }}>
      <LPCanvas style={{ background: CREAM }}>
        <header className="px-5 pt-8 pb-2 text-center">
          <p className="text-[12px] tracking-[0.12em]" style={{ color: PURPLE }}>
            {config.meta.title.split("｜").pop()}
          </p>
          <h1 className="mt-2 text-[20px] font-bold" style={{ color: PLUM }}>
            ご予約の確認・変更
          </h1>
        </header>

        <main className="px-5 pt-4 pb-12">
          {state === "loading" && (
            <p className="py-16 text-center text-[13px]" style={{ color: MUTED }}>
              読み込んでいます…
            </p>
          )}

          {state === "notfound" && (
            <div className="rounded-2xl bg-white px-5 py-8 text-center" style={{ border: `1px solid ${LINE}` }}>
              <p className="text-[15px] font-bold" style={{ color: PLUM }}>
                ご予約が見つかりませんでした
              </p>
              <p className="mt-3 text-[12.5px] leading-[1.9]" style={{ color: BODY }}>
                予約完了メールのリンクから開き直してください。
                <br />
                解決しない場合は、Googleカレンダーの招待メールからご返信ください。
              </p>
            </div>
          )}

          {state === "ready" && booking && (
            <>
              {done && (
                <p
                  className="mb-4 rounded-xl px-4 py-3 text-center text-[13px] font-bold text-white"
                  style={{ background: done === "cancelled" ? MUTED : GREEN }}
                >
                  {done === "cancelled" ? "ご予約をキャンセルしました" : "ご予約の日時を変更しました"}
                </p>
              )}

              {/* 予約内容 */}
              <div className="rounded-2xl bg-white px-5 py-5" style={{ border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between">
                  <p className="text-[12px]" style={{ color: MUTED }}>
                    ご予約日時
                  </p>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                    style={{ background: booking.status === "cancelled" ? MUTED : GREEN }}
                  >
                    {booking.status === "cancelled" ? "キャンセル済み" : "予約中"}
                  </span>
                </div>
                <p
                  className="mt-1 text-[18px] font-bold tabular-nums"
                  style={{
                    color: PLUM,
                    textDecoration: booking.status === "cancelled" ? "line-through" : undefined,
                  }}
                >
                  {formatSlot(booking.date1, booking.time1, booking.durationMinutes)}
                </p>
                <dl className="mt-4 flex flex-col gap-2 pt-3.5 text-[12.5px]" style={{ borderTop: `1px solid ${LINE}` }}>
                  {[
                    ["メニュー", "オンライン無料相談"],
                    ["ご相談内容", booking.stance || "—"],
                    ["企業名", booking.company || "—"],
                    ["お名前", booking.name ? `${booking.name} 様` : "—"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3">
                      <dt style={{ color: MUTED }}>{k}</dt>
                      <dd className="text-right font-bold" style={{ color: PLUM }}>
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
                {booking.status === "active" && booking.meetUrl && (
                  <a
                    href={booking.meetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 flex items-center justify-center text-white"
                    style={{ ...btn, background: "#111" }}
                  >
                    Google Meet に参加する
                  </a>
                )}
              </div>

              {booking.status === "cancelled" && (
                <a
                  href={`/${config.slug}#form`}
                  className="mt-6 flex items-center justify-center text-white"
                  style={{ ...btn, background: GREEN }}
                >
                  もう一度予約する
                </a>
              )}

              {booking.status === "active" && !booking.canModify && (
                <p className="mt-6 text-center text-[12.5px] leading-[1.9]" style={{ color: BODY }}>
                  開始の1時間前を過ぎたため、ここからは変更・キャンセルできません。
                  <br />
                  Googleカレンダーの招待メールからご返信ください。
                </p>
              )}

              {booking.status === "active" && booking.canModify && mode === "view" && (
                <div className="mt-6 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("reschedule");
                      setError("");
                    }}
                    className="text-white"
                    style={{ ...btn, background: GREEN }}
                  >
                    日程を変更する
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("cancel");
                      setError("");
                    }}
                    className="bg-white"
                    style={{ ...btn, color: RED, border: `1px solid ${LINE}` }}
                  >
                    予約をキャンセルする
                  </button>
                  <p className="text-center text-[11px]" style={{ color: MUTED }}>
                    変更・キャンセルは開始の1時間前まで受け付けています。
                  </p>
                </div>
              )}

              {mode === "reschedule" && (
                <div className="mt-6">
                  <p className="mb-3 text-center text-[14px] font-bold" style={{ color: PLUM }}>
                    ▼ 新しい日時を選択してください
                  </p>
                  <SlotPicker
                    clientSlug={config.slug}
                    schedule={config.schedule}
                    accent={PURPLE}
                    selected={selected}
                    onSelect={setSelected}
                  />
                  {selected && (
                    <div className="mt-5 rounded-xl px-4 py-4 text-center" style={{ background: "#F3F6EF" }}>
                      <p className="text-[12px]" style={{ color: MUTED }}>
                        変更後の日時
                      </p>
                      <p className="mt-1 text-[17px] font-bold tabular-nums">
                        {formatSlot(selected.date, selected.time, booking.durationMinutes)}
                      </p>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void post("reschedule")}
                        className="mt-3 w-full text-white disabled:opacity-60"
                        style={{ ...btn, background: GREEN }}
                      >
                        {busy ? "変更しています…" : "この日時に変更する"}
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("view");
                      setSelected(null);
                      setError("");
                    }}
                    className="mt-4 w-full text-[13px]"
                    style={{ color: MUTED }}
                  >
                    ＜ 戻る
                  </button>
                </div>
              )}

              {mode === "cancel" && (
                <div className="mt-6 rounded-2xl bg-white px-5 py-5 text-center" style={{ border: `1px solid ${LINE}` }}>
                  <p className="text-[15px] font-bold" style={{ color: PLUM }}>
                    このご予約をキャンセルしますか？
                  </p>
                  <p className="mt-2 text-[12px] leading-[1.8]" style={{ color: BODY }}>
                    キャンセル後は元に戻せません。
                    <br />
                    改めてご予約いただくことはできます。
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void post("cancel")}
                    className="mt-4 w-full text-white disabled:opacity-60"
                    style={{ ...btn, background: RED }}
                  >
                    {busy ? "キャンセルしています…" : "キャンセルする"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("view")}
                    className="mt-3 w-full text-[13px]"
                    style={{ color: MUTED }}
                  >
                    ＜ やめる
                  </button>
                </div>
              )}

              {error && (
                <p className="mt-4 text-center text-[12.5px] font-bold" style={{ color: RED }}>
                  {error}
                </p>
              )}
            </>
          )}
        </main>

        <footer className="bg-[#2B2B2B] py-2 text-center text-xs text-white">{config.footer}</footer>
      </LPCanvas>
    </div>
  );
}
