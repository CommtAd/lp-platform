"use client";

import { useState, type CSSProperties } from "react";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/** "YYYY-MM-DD" の曜日（0=日）。端末のタイムゾーンに左右されないよう暦日として読む。 */
export function weekdayOf(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).getDay();
}

/**
 * LPForm の日付欄のうち、`closedWeekdays`（定休の曜日）を持つものだけに使うカレンダー。
 * 標準の `<input type="date">` は特定の曜日だけを選べなくすることができないため。
 *
 * 欄を押すとその場に月のカレンダーが開き、選べない日はグレーで押せない。
 * 浮かせずに欄の下へ展開するので、LPCanvas（zoom）の中でも位置がずれない。
 */
export default function LPFormCalendar({
  label,
  value,
  onChange,
  min,
  max,
  closedWeekdays,
  accent,
  placeholder = "日付を選択してください",
  inputStyle,
}: {
  label: string;
  value: string;
  onChange: (date: string) => void;
  min: string;
  max?: string;
  closedWeekdays: number[];
  accent: string;
  placeholder?: string;
  inputStyle: CSSProperties;
}) {
  const [open, setOpen] = useState(false);
  // 表示中の月（"YYYY-MM"）。未操作なら、選択済みの月か、選べる最初の月。
  const [shown, setShown] = useState<string | null>(null);
  const month = shown ?? (value || min).slice(0, 7);
  const [y, m] = month.split("-").map(Number);

  const move = (diff: number) => {
    const d = new Date(y, m - 1 + diff, 1);
    setShown(iso(d.getFullYear(), d.getMonth() + 1, 1).slice(0, 7));
  };

  const lead = new Date(y, m - 1, 1).getDay();
  const count = new Date(y, m, 0).getDate();
  const canPrev = month > min.slice(0, 7);
  const canNext = !max || month < max.slice(0, 7);

  const navStyle = (enabled: boolean): CSSProperties => ({
    width: 44,
    height: 40,
    border: "none",
    background: "none",
    fontFamily: "inherit",
    fontSize: 20,
    lineHeight: 1,
    color: enabled ? accent : "#D5D3CB",
    cursor: enabled ? "pointer" : "default",
  });

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${label}${value ? `：${Number(value.slice(5, 7))}月${Number(value.slice(8))}日` : ""}`}
        onClick={() => {
          setShown(null);
          setOpen(!open);
        }}
        style={{
          ...inputStyle,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          textAlign: "left",
          cursor: "pointer",
          color: value ? "#33352E" : "#9A9C90",
          ...(open ? { borderColor: accent } : {}),
        }}
      >
        <span>
          {value
            ? `${Number(value.slice(0, 4))}年${Number(value.slice(5, 7))}月${Number(value.slice(8))}日（${WEEKDAYS[weekdayOf(value)]}）`
            : placeholder}
        </span>
        <svg aria-hidden width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#33352E" strokeWidth="1.5">
          <rect x="2" y="3.5" width="14" height="12.5" rx="1.5" />
          <path d="M2 7.5h14M5.5 1.5v4M12.5 1.5v4" />
        </svg>
      </button>

      {open && (
        <div
          className="lpform-calendar"
          style={{ marginTop: 8, padding: "6px 8px 10px", border: "1px solid #DDD6C8", borderRadius: 8, background: "#FFFFFF" }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button type="button" aria-label="前の月" disabled={!canPrev} onClick={() => move(-1)} style={navStyle(canPrev)}>
              ‹
            </button>
            <span aria-live="polite" style={{ fontSize: 15, fontWeight: 700, color: "#33352E" }}>
              {y}年{m}月
            </span>
            <button type="button" aria-label="次の月" disabled={!canNext} onClick={() => move(1)} style={navStyle(canNext)}>
              ›
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", rowGap: 2, textAlign: "center" }}>
            {WEEKDAYS.map((w, i) => (
              <span key={w} style={{ fontSize: 11, lineHeight: "24px", color: closedWeekdays.includes(i) ? "#B9B7AE" : "#62655B" }}>
                {w}
              </span>
            ))}
            {Array.from({ length: lead }, (_, i) => (
              <span key={`lead-${i}`} />
            ))}
            {Array.from({ length: count }, (_, i) => {
              const date = iso(y, m, i + 1);
              const closed = date < min || (!!max && date > max) || closedWeekdays.includes((lead + i) % 7);
              const selected = date === value;
              return (
                <button
                  key={date}
                  type="button"
                  disabled={closed}
                  aria-pressed={selected}
                  aria-label={`${m}月${i + 1}日（${WEEKDAYS[(lead + i) % 7]}）${closed ? " 選択できません" : ""}`}
                  onClick={() => {
                    onChange(date);
                    setOpen(false);
                  }}
                  style={{
                    height: 40,
                    padding: 0,
                    border: "none",
                    borderRadius: 6,
                    background: selected ? accent : closed ? "#F5F4F0" : "none",
                    fontFamily: "inherit",
                    fontSize: 15,
                    fontWeight: closed ? 400 : 700,
                    color: selected ? "#FFFFFF" : closed ? "#C6C4BB" : "#33352E",
                    cursor: closed ? "not-allowed" : "pointer",
                  }}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
