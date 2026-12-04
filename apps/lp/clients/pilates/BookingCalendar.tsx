"use client";

import { useEffect, useMemo, useState } from "react";
import LPForm from "@/components/LPForm";
import { CvEventProvider } from "@/components/CvEventProvider";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/env";

/**
 * 無料相談の日時選択カレンダー（このLP専用）。
 *
 * 見た目は rusk-reservation の SlotGrid（週送り＋時間×日付のマス目、◎空き／×不可）
 * を参考にしているが、仕組みは切り離してこの基盤の中だけで完結させている。
 *
 *   - 空き枠 = `config.ts` の `schedule`（曜日・時間帯・刻み・休業日）から生成。
 *   - 埋まった枠 = Supabase `get_booked_slots`。予約の送信は form_data に
 *     date1 / time1 を持つので、そのまま「埋まった枠」として返ってくる
 *     （sakura-shinjuku-sanchome2/3 と同じ仕組み）。
 *   - 予約の送信は LPForm（送信先固定）。入力欄なし（`fields: []`）で、
 *     シミュレーションで受け取った顧客情報＋選んだ日時を `initialValues` で渡す。
 *     訪問者は日時を選んで「この日時で予約する」を押すだけ。
 *   - ピクセルは `Schedule`（最終CV）。LPForm は送信成功時に context のイベント名で
 *     発火するので、この LPForm だけ CvEventProvider で包んで Schedule にしている。
 *     シミュレーション送信（Lead）とは event_id が別なので二重計上にはならない。
 *
 * 同じ枠への同時予約は防いでいない（選択時に取り直すだけ）。30分枠1名・BtoBの
 * 流入量では実害がなく、万一重なっても担当者が日程調整で吸収できるため。
 */

export interface ScheduleConfig {
  /** 予約を受ける曜日（0=日〜6=土）。 */
  weekdays: number[];
  /** 最初の枠の開始時刻（"HH:MM"）。 */
  open: string;
  /** 最後の枠の終了時刻（"HH:MM"）。この時刻に終わる枠まで出す。 */
  close: string;
  /** 1枠の長さ（分）。打ち合わせの所要時間と同じ。 */
  slotMinutes: number;
  /** 何日後から予約できるか。1 = 翌日から（当日は不可）。 */
  leadDays: number;
  /** 何週先まで出すか。 */
  weeks: number;
  /** 休業日（祝日・年末年始など。"YYYY-MM-DD"）。 */
  closedDates: string[];
}

const DAYS_PER_PAGE = 7;
const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

/** rusk-reservation の --slot-available / --slot-unavailable。 */
const SLOT_OPEN = "hsl(0 72% 51%)";
const SLOT_CLOSED = "hsl(240 5% 65%)";
const MUTED_BG = "#F6F4F5";
const LINE = "#E5E7EB";

/* ── 日付ユーティリティ（すべて日本時間の "YYYY-MM-DD" 文字列で扱う） ── */

function todayJST(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo" }).format(new Date());
}

/** "YYYY-MM-DD" に n 日足す。UTC正午で計算するのでタイムゾーンの影響を受けない。 */
function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function weekday(iso: string): number {
  return new Date(`${iso}T12:00:00Z`).getUTCDay();
}

function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function toHHMM(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}

export function formatSlot(date: string, time: string, slotMinutes: number): string {
  const [, m, d] = date.split("-").map(Number);
  return `${m}月${d}日（${WEEK[weekday(date)]}）${time}〜${toHHMM(toMin(time) + slotMinutes)}`;
}

async function fetchBooked(slug: string): Promise<Set<string>> {
  if (!SUPABASE_URL) return new Set();
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_booked_slots`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ p_slug: slug }),
      cache: "no-store",
    });
    if (!res.ok) return new Set();
    const rows = (await res.json()) as { slot_date: string; slot_time: string }[];
    return new Set(rows.map((r) => `${r.slot_date}|${r.slot_time}`));
  } catch {
    // 取れなくても予約は止めない（全枠を空きとして出す）。
    return new Set();
  }
}

type Cell = "open" | "booked" | "closed";

export default function BookingCalendar({
  clientSlug,
  schedule,
  values,
  accent,
  cta,
  onBooked,
}: {
  clientSlug: string;
  schedule: ScheduleConfig;
  /** シミュレーションで送信済みの値。予約にもそのまま載せる。 */
  values: Record<string, string>;
  accent: string;
  cta: string;
  onBooked: (date: string, time: string) => void;
}) {
  const [page, setPage] = useState(0);
  const [booked, setBooked] = useState<Set<string> | null>(null);
  const [selected, setSelected] = useState<{ date: string; time: string } | null>(null);
  const [taken, setTaken] = useState(false);

  useEffect(() => {
    void fetchBooked(clientSlug).then(setBooked);
  }, [clientSlug]);

  const today = useMemo(todayJST, []);
  const firstBookable = addDays(today, schedule.leadDays);
  const lastPage = schedule.weeks - 1;

  const days = useMemo(
    () => Array.from({ length: DAYS_PER_PAGE }, (_, i) => addDays(today, page * DAYS_PER_PAGE + i)),
    [today, page],
  );

  const times = useMemo(() => {
    const out: string[] = [];
    for (let t = toMin(schedule.open); t + schedule.slotMinutes <= toMin(schedule.close); t += schedule.slotMinutes) {
      out.push(toHHMM(t));
    }
    return out;
  }, [schedule]);

  const closedDay = (date: string) =>
    date < firstBookable ||
    !schedule.weekdays.includes(weekday(date)) ||
    schedule.closedDates.includes(date);

  const cell = (date: string, time: string): Cell => {
    if (closedDay(date)) return "closed";
    if (booked?.has(`${date}|${time}`)) return "booked";
    return "open";
  };

  /* 選んだ瞬間に取り直し、他の人に先を越されていたら選ばせない。 */
  const choose = async (date: string, time: string) => {
    setSelected({ date, time });
    setTaken(false);
    const latest = await fetchBooked(clientSlug);
    setBooked(latest);
    if (latest.has(`${date}|${time}`)) {
      setSelected(null);
      setTaken(true);
    }
  };

  const monthLabel = (() => {
    const [y, m] = days[0].split("-").map(Number);
    return `${y}年${m}月`;
  })();

  const navBtn = "flex h-9 items-center gap-1 px-2 text-[13px] disabled:opacity-30";

  return (
    <div>
      <div className="overflow-hidden rounded-lg border bg-white" style={{ borderColor: LINE }}>
        {/* ナビ行: ◀前の週 | 月 | 次の週▶ */}
        <div className="flex items-center justify-between border-b px-1.5 py-1" style={{ borderColor: LINE }}>
          <button type="button" className={navBtn} disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
            ‹ 前の週
          </button>
          <span className="text-[14px] font-semibold tabular-nums">{monthLabel}</span>
          <button
            type="button"
            className={navBtn}
            disabled={page >= lastPage}
            onClick={() => setPage((p) => p + 1)}
          >
            次の週 ›
          </button>
        </div>

        {/* 凡例 */}
        <div
          className="flex items-center justify-center gap-4 border-b py-1 text-[11px]"
          style={{ borderColor: LINE, color: "#6B7280" }}
        >
          <span className="flex items-center gap-1">
            <span className="text-[15px] leading-none" style={{ color: SLOT_OPEN }}>
              ◎
            </span>
            予約できます
          </span>
          <span className="flex items-center gap-1">
            <span className="text-[15px] leading-none" style={{ color: SLOT_CLOSED }}>
              ×
            </span>
            予約済み
          </span>
        </div>

        <div className="grid" style={{ gridTemplateColumns: `44px repeat(${DAYS_PER_PAGE}, minmax(0, 1fr))` }}>
          {/* 日付ヘッダー */}
          <div style={{ background: MUTED_BG }} />
          {days.map((date) => {
            const wd = weekday(date);
            const color = wd === 0 ? "hsl(0 72% 51%)" : wd === 6 ? "hsl(210 80% 50%)" : undefined;
            return (
              <div
                key={date}
                className="flex flex-col items-center gap-0.5 border-l py-2.5"
                style={{ background: MUTED_BG, borderColor: LINE, color }}
              >
                <span className="text-[15px] leading-none font-semibold tabular-nums">
                  {Number(date.slice(8))}
                </span>
                <span className="text-[10px] leading-none">({WEEK[wd]})</span>
              </div>
            );
          })}

          {/* 時間 × 日付 */}
          {times.map((time) => (
            <div key={time} className="contents">
              <div
                className="flex items-center justify-center border-t py-1.5 text-[11px] tabular-nums"
                style={{ background: MUTED_BG, borderColor: LINE, color: "#6B7280" }}
              >
                {time}
              </div>
              {days.map((date) => {
                const state = booked === null ? "closed" : cell(date, time);
                const isSel = selected?.date === date && selected.time === time;
                if (state !== "open") {
                  return (
                    <div
                      key={date}
                      className="flex items-center justify-center border-t border-l py-1.5 text-[12px]"
                      style={{ borderColor: LINE, color: SLOT_CLOSED }}
                    >
                      {state === "booked" ? "×" : "—"}
                    </div>
                  );
                }
                return (
                  <button
                    key={date}
                    type="button"
                    onClick={() => void choose(date, time)}
                    aria-label={`${formatSlot(date, time, schedule.slotMinutes)}を選ぶ`}
                    aria-pressed={isSel}
                    className="flex items-center justify-center border-t border-l py-1.5 text-[16px] leading-none"
                    style={{
                      borderColor: LINE,
                      background: isSel ? accent : undefined,
                      color: isSel ? "#FFFFFF" : SLOT_OPEN,
                    }}
                  >
                    ◎
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {taken && (
        <p className="mt-3 text-center text-[12px] font-bold" style={{ color: SLOT_OPEN }}>
          申し訳ありません。その枠はたった今埋まりました。別の日時をお選びください。
        </p>
      )}

      {selected ? (
        <div className="mt-5 rounded-xl px-4 py-4" style={{ background: MUTED_BG }}>
          <p className="text-center text-[12px]" style={{ color: "#6B7280" }}>
            選択中の日時
          </p>
          <p className="mt-1 text-center text-[17px] font-bold tabular-nums">
            {formatSlot(selected.date, selected.time, schedule.slotMinutes)}
          </p>
          <p className="mt-3 text-center text-[11px] leading-[1.7]" style={{ color: "#6B7280" }}>
            ご入力いただいた {values.company} {values.name} 様の情報でご予約します。
          </p>

          {/* key: 日時を選び直したら LPForm を作り直して initialValues を入れ直す。 */}
          <div className="[&>div]:!mt-3">
            <CvEventProvider value="Schedule">
              <LPForm
                key={`${selected.date}|${selected.time}`}
                clientSlug={clientSlug}
                fields={[]}
                initialValues={{ ...values, date1: selected.date, time1: selected.time }}
                submitLabel="この日時で予約する"
                errorMessage="予約できませんでした。通信環境をご確認のうえ、もう一度お試しください。"
                submitStyle={{
                  height: 56,
                  borderRadius: 12,
                  fontSize: 17,
                  letterSpacing: "0.04em",
                  background: cta,
                  boxShadow: "3px 3px 3px rgb(0 0 0 / 20%)",
                }}
                thanks={() => <BookedEffect onDone={() => onBooked(selected.date, selected.time)} />}
              />
            </CvEventProvider>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-center text-[12px]" style={{ color: "#6B7280" }}>
          ◎ をタップして日時を選んでください
        </p>
      )}
    </div>
  );
}

/** LPForm の送信成功を親へ伝えるだけの部品（thanks は描画時に呼ばれるため）。 */
function BookedEffect({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
