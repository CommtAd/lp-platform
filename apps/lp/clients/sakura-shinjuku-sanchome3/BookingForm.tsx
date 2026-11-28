"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import LPForm from "@/components/LPForm";
import { HAS_SUPABASE, SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/env";

/**
 * 体験予約フォーム（3ステップ）。
 *
 *   1. 日時を選ぶ … カレンダーで空きのある日だけ押せる → その日の空き時間を選ぶ
 *   2. お客様情報 … お名前・電話番号・メールアドレス・ご質問（任意）
 *   3. 内容の確認 … 入力内容を見直して送信
 *
 * **送信は LPForm（基盤固定の送信先）で行う。** 3の確認画面に LPForm を置き、
 * 1・2で集めた値を `initialValues` で渡して送る（LPForm は values をそのまま送信するため、
 * 入力欄を持たない `fields: []` でも全項目が届く）。キー名は既存の通知メール・
 * get_booked_slots が読む date1 / time1 / name / tel / email / note に揃えている。
 *
 * 空き枠は hacomono の写し（props.slots）から、LPで予約が入った枠
 * （Supabase get_booked_slots。同じ店舗の別LPぶんも含む）を除いて出す。
 * 取得に失敗したら写しをそのまま出す（フォームは止めない）。
 */

interface Props {
  clientSlug: string;
  slots: Record<string, string[]>;
  lastDate: string;
  bookedSlugs: string[];
  thanksHref: string;
  pendingNote: string;
  disclaimer: string;
  colors: { ink: string; body: string; muted: string; line: string; pale: string; roseInk: string; cta: string };
}

type Info = { name: string; tel: string; email: string; note: string };

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

function iso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function parse(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function jaDate(s: string): string {
  const d = parse(s);
  return `${d.getMonth() + 1}月${d.getDate()}日（${WEEK[d.getDay()]}）`;
}

async function fetchBooked(slug: string): Promise<string[]> {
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
  if (!res.ok) return [];
  const rows = (await res.json()) as { slot_date: string; slot_time: string }[];
  return rows.map((r) => `${r.slot_date}|${r.slot_time}`);
}

const TEL_RE = /^0\d{9,10}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function BookingForm({
  clientSlug,
  slots,
  lastDate,
  bookedSlugs,
  thanksHref,
  pendingNote,
  disclaimer,
  colors: C,
}: Props) {
  const [booked, setBooked] = useState<Set<string>>(() => new Set());
  // 「今日」はクライアントで決める（SSRのビルド時刻で固定しないため）。
  const [today, setToday] = useState<string | null>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [info, setInfo] = useState<Info>({ name: "", tel: "", email: "", note: "" });
  const [touched, setTouched] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setToday(iso(new Date()));
    if (!HAS_SUPABASE) return;
    let alive = true;
    Promise.all(bookedSlugs.map((s) => fetchBooked(s).catch(() => [] as string[])))
      .then((lists) => alive && setBooked(new Set(lists.flat())))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [bookedSlugs]);

  /** 日付 → 選べる時刻（明日以降・空きのある枠だけ）。 */
  const available = useMemo(() => {
    const out: Record<string, string[]> = {};
    if (!today) return out;
    for (const [d, times] of Object.entries(slots)) {
      if (d <= today || d > lastDate) continue;
      const t = times.filter((x) => !booked.has(`${d}|${x}`));
      if (t.length > 0) out[d] = t;
    }
    return out;
  }, [slots, lastDate, booked, today]);

  const availableDates = Object.keys(available).sort();
  const firstMonth = availableDates[0] ? parse(availableDates[0]) : today ? parse(today) : new Date();
  const [monthOffset, setMonthOffset] = useState(0);
  const viewMonth = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + monthOffset, 1);
  const lastMonth = availableDates.length ? parse(availableDates[availableDates.length - 1]) : firstMonth;
  const maxOffset =
    (lastMonth.getFullYear() - firstMonth.getFullYear()) * 12 + lastMonth.getMonth() - firstMonth.getMonth();

  // 選んでいた枠が後から埋まった（予約済み読み込み）場合は選択を外す。
  useEffect(() => {
    if (date && !available[date]) {
      setDate("");
      setTime("");
    } else if (date && time && !available[date].includes(time)) {
      setTime("");
    }
  }, [available, date, time]);

  const go = (s: 1 | 2 | 3) => {
    setStep(s);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const telDigits = info.tel.replace(/[^\d]/g, "");
  const errors = {
    name: info.name.trim() ? "" : "お名前を入力してください。",
    tel: !telDigits ? "電話番号を入力してください。" : TEL_RE.test(telDigits) ? "" : "電話番号は半角数字10〜11桁で入力してください。",
    email: !info.email.trim()
      ? "メールアドレスを入力してください。"
      : EMAIL_RE.test(info.email.trim())
        ? ""
        : "メールアドレスの形式をご確認ください。",
  };
  const infoValid = !errors.name && !errors.tel && !errors.email;

  /* ── 共通スタイル ───────────────────────────── */
  const labelStyle: CSSProperties = { display: "block", fontSize: 15, fontWeight: 700, color: C.ink, marginBottom: 8 };
  const inputStyle = (bad: boolean): CSSProperties => ({
    width: "100%",
    boxSizing: "border-box",
    height: 52,
    padding: "0 14px",
    fontSize: 16,
    fontFamily: "inherit",
    color: C.ink,
    background: "#FFFFFF",
    border: `1.5px solid ${bad ? "#C0392B" : "#B9AEB1"}`,
    borderRadius: 6,
  });
  const primaryBtn = (enabled: boolean): CSSProperties => ({
    width: "100%",
    height: 56,
    border: "none",
    borderRadius: 6,
    background: enabled ? C.cta : "#D8CFD1",
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: 700,
    letterSpacing: "0.06em",
    fontFamily: "inherit",
    cursor: enabled ? "pointer" : "not-allowed",
  });
  const backBtn: CSSProperties = {
    width: "100%",
    height: 52,
    marginTop: 12,
    background: "#FFFFFF",
    border: `1.5px solid ${C.line}`,
    borderRadius: 6,
    color: C.body,
    fontSize: 15,
    fontWeight: 700,
    fontFamily: "inherit",
    cursor: "pointer",
  };
  const req = (
    <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 700, color: "#FFFFFF", background: C.roseInk, padding: "2px 6px", borderRadius: 3 }}>
      必須
    </span>
  );

  /* ── ステップ表示 ───────────────────────────── */
  const stepNames = ["日時を選ぶ", "お客様情報", "内容の確認"];
  const Steps = (
    <ol aria-label="予約の手順" style={{ display: "flex", listStyle: "none", margin: "0 0 26px", padding: 0, gap: 6 }}>
      {stepNames.map((n, i) => {
        const active = step === i + 1;
        const done = step > i + 1;
        return (
          <li
            key={n}
            aria-current={active ? "step" : undefined}
            style={{
              flex: 1,
              paddingTop: 8,
              borderTop: `3px solid ${active || done ? C.roseInk : C.line}`,
              fontSize: 12.5,
              fontWeight: active ? 700 : 500,
              color: active ? C.ink : C.muted,
              lineHeight: 1.4,
            }}
          >
            <span style={{ display: "block", fontSize: 11, letterSpacing: "0.08em" }}>STEP {i + 1}</span>
            {n}
          </li>
        );
      })}
    </ol>
  );

  /* ── STEP 1: カレンダー ─────────────────────── */
  const renderCalendar = () => {
    const y = viewMonth.getFullYear();
    const m = viewMonth.getMonth();
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    const cells: (string | null)[] = [...Array(first).fill(null)];
    for (let d = 1; d <= days; d++) cells.push(iso(new Date(y, m, d)));
    while (cells.length % 7) cells.push(null);

    const navBtn = (enabled: boolean): CSSProperties => ({
      width: 44,
      height: 44,
      border: `1px solid ${enabled ? C.line : "transparent"}`,
      borderRadius: 6,
      background: "#FFFFFF",
      color: enabled ? C.ink : "#CFC6C8",
      fontSize: 18,
      cursor: enabled ? "pointer" : "default",
    });

    return (
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <button
            type="button"
            aria-label="前の月"
            disabled={monthOffset <= 0}
            onClick={() => setMonthOffset((v) => Math.max(0, v - 1))}
            style={navBtn(monthOffset > 0)}
          >
            ‹
          </button>
          <p aria-live="polite" style={{ margin: 0, fontSize: 17, fontWeight: 700, color: C.ink, letterSpacing: "0.04em" }}>
            {y}年{m + 1}月
          </p>
          <button
            type="button"
            aria-label="次の月"
            disabled={monthOffset >= maxOffset}
            onClick={() => setMonthOffset((v) => Math.min(maxOffset, v + 1))}
            style={navBtn(monthOffset < maxOffset)}
          >
            ›
          </button>
        </div>
        <div role="grid" aria-label={`${y}年${m + 1}月の予約カレンダー`}>
          <div role="row" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 4 }}>
            {WEEK.map((w, i) => (
              <span
                key={w}
                role="columnheader"
                style={{
                  textAlign: "center",
                  fontSize: 12,
                  fontWeight: 700,
                  color: i === 0 ? "#B0476C" : i === 6 ? "#3E6C9A" : C.muted,
                  padding: "4px 0",
                }}
              >
                {w}
              </span>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
            {cells.map((d, i) => {
              if (!d) return <span key={`e${i}`} />;
              const open = !!available[d];
              const selected = d === date;
              const dayNum = parse(d).getDate();
              return (
                <button
                  key={d}
                  type="button"
                  role="gridcell"
                  disabled={!open}
                  aria-selected={selected}
                  aria-label={`${jaDate(d)}${open ? `、空き${available[d].length}枠` : "、予約できません"}`}
                  onClick={() => {
                    setDate(d);
                    setTime("");
                  }}
                  style={{
                    height: 46,
                    border: selected ? `2px solid ${C.roseInk}` : `1px solid ${open ? C.line : "transparent"}`,
                    borderRadius: 6,
                    background: selected ? C.roseInk : open ? "#FFFFFF" : "transparent",
                    color: selected ? "#FFFFFF" : open ? C.ink : "#C9C0C2",
                    fontSize: 15,
                    fontWeight: open ? 700 : 400,
                    fontFamily: "inherit",
                    cursor: open ? "pointer" : "default",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 1,
                    padding: 0,
                  }}
                >
                  {dayNum}
                  <span
                    aria-hidden
                    style={{ fontSize: 9, lineHeight: 1, color: selected ? "#FFFFFF" : open ? C.roseInk : "transparent" }}
                  >
                    {open ? "○" : "・"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <p style={{ margin: "10px 0 0", fontSize: 13, color: C.muted, lineHeight: 1.7 }}>
          ○ の付いた日が予約できます。{jaDate(lastDate)}までの空き状況を表示しています。
        </p>
      </div>
    );
  };

  return (
    <div ref={topRef} style={{ scrollMarginTop: 16 }}>
      {Steps}

      {step === 1 && (
        <div>
          <h3 style={{ margin: "0 0 14px", fontSize: 17, fontWeight: 700, color: C.ink }}>ご希望の日付を選んでください</h3>
          {today === null ? (
            <p style={{ fontSize: 14, color: C.muted }}>空き状況を読み込んでいます…</p>
          ) : availableDates.length === 0 ? (
            <p style={{ fontSize: 15, color: C.body, lineHeight: 1.8 }}>
              現在、ご予約いただける枠がありません。お手数ですが、時間をおいて再度ご確認ください。
            </p>
          ) : (
            renderCalendar()
          )}

          {date && (
            <div style={{ marginTop: 26 }}>
              <h3 style={{ margin: "0 0 12px", fontSize: 17, fontWeight: 700, color: C.ink }}>
                {jaDate(date)}の空き時間
              </h3>
              <div role="radiogroup" aria-label="開始時間" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                {available[date].map((t) => {
                  const on = t === time;
                  return (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setTime(t)}
                      style={{
                        height: 48,
                        border: on ? `2px solid ${C.roseInk}` : `1px solid ${C.line}`,
                        borderRadius: 6,
                        background: on ? C.roseInk : "#FFFFFF",
                        color: on ? "#FFFFFF" : C.ink,
                        fontSize: 16,
                        fontWeight: 700,
                        fontFamily: "inherit",
                        cursor: "pointer",
                      }}
                    >
                      {t}〜
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={!date || !time}
            onClick={() => go(2)}
            style={{ ...primaryBtn(!!date && !!time), marginTop: 28 }}
          >
            {date && time ? `${jaDate(date)} ${time}〜 で次へ` : "日時を選んでください"}
          </button>
        </div>
      )}

      {step === 2 && (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setTouched(true);
            if (infoValid) go(3);
          }}
        >
          <p style={{ margin: "0 0 22px", padding: "12px 14px", background: C.pale, borderRadius: 6, fontSize: 15, color: C.ink }}>
            ご希望日時：<strong>{jaDate(date)} {time}〜</strong>
          </p>
          {(
            [
              { key: "name", label: "お名前", type: "text", auto: "name", ph: "例）山田 花子", required: true },
              { key: "tel", label: "電話番号", type: "tel", auto: "tel", ph: "例）09012345678", required: true },
              { key: "email", label: "メールアドレス", type: "email", auto: "email", ph: "例）sakura@example.com", required: true },
            ] as const
          ).map((f) => {
            const err = touched ? errors[f.key] : "";
            return (
              <div key={f.key} style={{ marginBottom: 20 }}>
                <label htmlFor={`bk-${f.key}`} style={labelStyle}>
                  {f.label}
                  {req}
                </label>
                <input
                  id={`bk-${f.key}`}
                  type={f.type}
                  inputMode={f.key === "tel" ? "numeric" : undefined}
                  autoComplete={f.auto}
                  placeholder={f.ph}
                  value={info[f.key]}
                  aria-invalid={!!err}
                  aria-describedby={err ? `bk-${f.key}-err` : undefined}
                  onChange={(e) => setInfo((v) => ({ ...v, [f.key]: e.target.value }))}
                  style={inputStyle(!!err)}
                />
                {err && (
                  <p id={`bk-${f.key}-err`} role="alert" style={{ margin: "6px 0 0", fontSize: 14, color: "#C0392B" }}>
                    {err}
                  </p>
                )}
              </div>
            );
          })}
          <div style={{ marginBottom: 24 }}>
            <label htmlFor="bk-note" style={labelStyle}>
              ご質問・ご要望
              <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 500, color: C.muted }}>任意</span>
            </label>
            <textarea
              id="bk-note"
              rows={3}
              placeholder="気になるお悩みやご質問があればご記入ください。"
              value={info.note}
              onChange={(e) => setInfo((v) => ({ ...v, note: e.target.value }))}
              style={{ ...inputStyle(false), height: "auto", padding: "12px 14px", lineHeight: 1.7, resize: "vertical" }}
            />
          </div>
          <button type="submit" style={primaryBtn(true)}>
            入力内容を確認する
          </button>
          <button type="button" onClick={() => go(1)} style={backBtn}>
            日時の選択に戻る
          </button>
        </form>
      )}

      {step === 3 && (
        <div>
          <h3 style={{ margin: "0 0 14px", fontSize: 17, fontWeight: 700, color: C.ink }}>
            以下の内容でよろしいですか？
          </h3>
          <dl style={{ margin: 0, borderTop: `1px solid ${C.line}` }}>
            {[
              ["ご希望日時", `${jaDate(date)} ${time}〜`],
              ["お名前", info.name],
              ["電話番号", info.tel],
              ["メールアドレス", info.email],
              ["ご質問・ご要望", info.note || "なし"],
            ].map(([k, v]) => (
              <div key={k} style={{ padding: "12px 2px", borderBottom: `1px solid ${C.line}` }}>
                <dt style={{ fontSize: 13, color: C.muted }}>{k}</dt>
                <dd style={{ margin: "2px 0 0", fontSize: 16, color: C.ink, wordBreak: "break-all", whiteSpace: "pre-wrap" }}>{v}</dd>
              </div>
            ))}
          </dl>
          <p style={{ margin: "18px 0 0", fontSize: 14, lineHeight: 1.8, color: C.body }}>{pendingNote}</p>
          <LPForm
            key={`${date}|${time}|${info.name}|${info.tel}|${info.email}|${info.note}`}
            clientSlug={clientSlug}
            fields={[]}
            initialValues={{
              date1: date,
              time1: time,
              name: info.name.trim(),
              tel: telDigits,
              email: info.email.trim(),
              note: info.note.trim(),
            }}
            accent={C.roseInk}
            submitLabel="この内容で予約する"
            submitStyle={{ background: C.cta, borderRadius: 6, boxShadow: "none", height: 56, fontSize: 16 }}
            disclaimer={<span style={{ fontSize: 13, color: C.muted }}>{disclaimer}</span>}
            errorMessage="送信できませんでした。通信環境をご確認のうえ、もう一度お試しください。"
            thanksHref={thanksHref}
          />
          <button type="button" onClick={() => go(2)} style={backBtn}>
            入力内容を修正する
          </button>
        </div>
      )}
    </div>
  );
}
