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
 *   - 受付枠 = `config.ts` の `schedule`（曜日・時間帯・刻み・休業日）から生成。
 *   - 埋まった枠 = 担当者の Google カレンダーで予定が入っている時間
 *     （Edge Function `calendar-busy`）＋ LPで入った予約（`get_booked_slots`）。
 *     予約は Google カレンダーにも入るので通常は前者だけで足りるが、カレンダー
 *     連携が止まっていても二重予約にならないよう両方を見ている。
 *   - 予約時は form-submit が Google 側でもう一度空きを確かめてから、Meet 付きの
 *     予定を作る（埋まっていたら 409 → LPForm がエラー文を出す）。
 *   - 予約の送信は LPForm（送信先固定）。入力欄なし（`fields: []`）で、
 *     シミュレーションで受け取った顧客情報＋選んだ日時を `initialValues` で渡す。
 *     訪問者は日時を選んで「この日時で予約する」を押すだけ。
 *   - ピクセルは `Schedule`（最終CV）。LPForm は送信成功時に context のイベント名で
 *     発火するので、この LPForm だけ CvEventProvider で包んで Schedule にしている。
 *     シミュレーション送信（Lead）とは event_id が別なので二重計上にはならない。
 *
 * 取得に失敗しても予約は止めない（その場合も form-submit の最終確認が効く）。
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
  /**
   * 予約の直後に空けておく予備の時間（分）。省略時 0。
   * 予約が入ると、その後ろのこの時間も × になる。逆に、後ろにこの時間の空きが
   * 取れない枠（すぐ後に予約や予定がある枠）も × にする。連続で予約が入らないため。
   */
  bufferMinutes?: number;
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

interface Busy {
  start: number;
  end: number;
}

/** 埋まっている時間帯（ミリ秒）。Google カレンダーの予定＋LPで入った予約。 */
async function fetchBusy(
  slug: string,
  from: string,
  to: string,
  slotMinutes: number,
  bufferMinutes: number,
): Promise<Busy[]> {
  if (!SUPABASE_URL) return [];
  const headers = { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` };

  const google = fetch(
    `${SUPABASE_URL}/functions/v1/calendar-busy?${new URLSearchParams({ slug, from, to })}`,
    { cache: "no-store" },
  )
    .then(async (res) => {
      if (!res.ok) return [];
      const { busy } = (await res.json()) as { busy: { start: string; end: string }[] };
      return busy.map((b) => ({ start: Date.parse(b.start), end: Date.parse(b.end) }));
    })
    .catch(() => [] as Busy[]);

  const lp = fetch(`${SUPABASE_URL}/rest/v1/rpc/get_booked_slots`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ p_slug: slug }),
    cache: "no-store",
  })
    .then(async (res) => {
      if (!res.ok) return [];
      const rows = (await res.json()) as { slot_date: string; slot_time: string }[];
      return rows.map((r) => {
        const start = slotStart(r.slot_date, r.slot_time);
        // LPで入った予約は、後ろの予備の時間まで埋まっている扱い。
        return { start, end: start + (slotMinutes + bufferMinutes) * 60_000 };
      });
    })
    .catch(() => [] as Busy[]);

  return (await Promise.all([google, lp])).flat();
}

/** 日本時間の "YYYY-MM-DD" + "HH:MM" の開始時刻（ミリ秒）。 */
function slotStart(date: string, time: string): number {
  return Date.parse(`${date}T${time}:00+09:00`);
}

type Cell = "open" | "booked" | "closed";

/**
 * 週送りのマス目（◎/×）だけの部品。予約（下の BookingCalendar）と、
 * 予約の日程変更（ManageBooking.tsx）の両方で使う。
 * 埋まり状況の取得と、選んだ瞬間の取り直しまでをここで持つ。
 */
export function SlotPicker({
  clientSlug,
  schedule,
  accent,
  selected,
  onSelect,
}: {
  clientSlug: string;
  schedule: ScheduleConfig;
  accent: string;
  selected: { date: string; time: string } | null;
  onSelect: (slot: { date: string; time: string } | null) => void;
}) {
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState<Busy[] | null>(null);
  const [taken, setTaken] = useState(false);
  const today = useMemo(todayJST, []);
  const range = useMemo(
    () => ({
      from: new Date(`${today}T00:00:00+09:00`).toISOString(),
      to: new Date(`${addDays(today, schedule.weeks * DAYS_PER_PAGE)}T00:00:00+09:00`).toISOString(),
    }),
    [today, schedule.weeks],
  );
  const bufferMinutes = schedule.bufferMinutes ?? 0;
  const loadBusy = () => fetchBusy(clientSlug, range.from, range.to, schedule.slotMinutes, bufferMinutes);

  useEffect(() => {
    void loadBusy().then(setBusy);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientSlug, range]);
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

  /* 枠そのもの＋後ろの予備の時間がまるごと空いているときだけ予約できる。 */
  const isBusy = (list: Busy[], date: string, time: string) => {
    const start = slotStart(date, time);
    const end = start + (schedule.slotMinutes + bufferMinutes) * 60_000;
    return list.some((b) => start < b.end && b.start < end);
  };

  const cell = (date: string, time: string): Cell => {
    if (closedDay(date)) return "closed";
    if (busy && isBusy(busy, date, time)) return "booked";
    return "open";
  };

  /* 選んだ瞬間に取り直し、他の人に先を越されていたら選ばせない。 */
  const choose = async (date: string, time: string) => {
    onSelect({ date, time });
    setTaken(false);
    const latest = await loadBusy();
    setBusy(latest);
    if (isBusy(latest, date, time)) {
      onSelect(null);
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
                const state = busy === null ? "closed" : cell(date, time);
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

    </div>
  );
}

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
  const [selected, setSelected] = useState<{ date: string; time: string } | null>(null);

  return (
    <div>
      <SlotPicker
        clientSlug={clientSlug}
        schedule={schedule}
        accent={accent}
        selected={selected}
        onSelect={setSelected}
      />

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

          {/* key: 日時やご相談内容を選び直したら LPForm を作り直して initialValues を入れ直す
              （LPForm は initialValues をマウント時にしか読まない）。 */}
          <div className="[&>div]:!mt-3">
            <CvEventProvider value="Schedule">
              <LPForm
                key={`${selected.date}|${selected.time}|${values.stance ?? ""}`}
                clientSlug={clientSlug}
                fields={[]}
                initialValues={{ ...values, date1: selected.date, time1: selected.time }}
                submitLabel="この日時で予約する"
                errorMessage="予約できませんでした。その日時が埋まった可能性があります。別の日時を選び直すか、時間をおいてお試しください。"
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
