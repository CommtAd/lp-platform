"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { CvEventType, FormSubmitPayload, MetaCvEvent } from "@shared/index";
import { useCvEvent } from "./CvEventProvider";
import { FORM_SUBMIT_URL } from "@/lib/form-endpoint";
import { readUtm } from "@/lib/utm";
import LPFormCalendar, { weekdayOf } from "./LPFormCalendar";

/* ── field model ────────────────────────────────────────────── */

interface FieldBase {
  name: string;
  label: string;
  required?: boolean;
  optionalTag?: string; // e.g. "任意"
  /**
   * ラベルのすぐ下に小さく置く注釈（適用条件の但し書きなど）。
   * 入力欄の上に出るので、入力する前に読ませたい条件に使う。
   * 値を持たないので送信データには入らない。
   */
  hint?: string;
}
export type ToggleField = FieldBase & {
  type: "toggle";
  options: { value: string; label: string }[];
  columns?: number;
};
export type InputField = FieldBase & {
  type: "text" | "tel" | "email" | "date" | "time";
  placeholder?: string;
  /**
   * For type "date"/"time": HTML min/max bound (e.g. "2026-07-10" or "07:00").
   * For type "date" specifically, `min` defaults to tomorrow's local date when
   * omitted — this blocks same-day booking automatically.
   */
  min?: string;
  max?: string;
  /**
   * For type "date" only: 定休の曜日（0=日 … 6=土）。指定すると標準の日付欄の代わりに、
   * その曜日を押せないカレンダー（LPFormCalendar）を出す。省略時は従来の表示のまま。
   */
  closedWeekdays?: number[];
};
export type TextareaField = FieldBase & {
  type: "textarea";
  placeholder?: string;
  rows?: number;
};
export type CheckboxGroupField = FieldBase & {
  type: "checkboxGroup";
  options: { value: string; label: string }[];
  columns?: number;
};
/**
 * 入力欄ではなく、フィールドの合間に差し込む説明ブロック。
 * 「ここから先も入力する価値がある」を伝えるための見出し＋補足で、
 * 値を持たないので送信データには一切入らない。
 *
 * 見出しは `label`、補足は `body`、箇条書きは `items`、締めの一文は `outro`。
 * すべて省略可なので、見出しだけの一行バナーから箇条書き付きの訴求ブロックまで
 * 同じ型で作れる。地色と枠は `accent` から作るためLPごとの配色に自動で追従する。
 * 個別に上書きしたいときは `.lpform-note` / `.lpform-note-title` /
 * `.lpform-note-body` / `.lpform-note-items` / `.lpform-note-outro` を使う。
 */
export type NoteField = FieldBase & {
  type: "note";
  /** 見出しの下に置く補足文。 */
  body?: string;
  /** 箇条書き。白プレートに載せてチェックマーク付きで並べる。 */
  items?: string[];
  /** 箇条書きの後に置く締めの一文（「まで、詳しくチェックできます。」など）。 */
  outro?: string;
};
export type SelectField = FieldBase & {
  type: "select";
  /** Flat option list. Use `groups` instead for a grouped <optgroup> layout. */
  options?: { value: string; label: string }[];
  /** Grouped options, rendered as <optgroup>s (e.g. "平日" / "土日" slot lists). */
  groups?: { label: string; options: { value: string; label: string }[] }[];
  /**
   * Resolve the option list from another field's date value instead of a
   * static list: weekday → `weekday`, Sat/Sun → `weekend`. The select is
   * disabled with a hint until that date field has a value.
   *
   * Optional `saturday` splits Saturday out from `weekend` (e.g. a studio open
   * full weekday hours on Sat but shorter on Sun). When omitted, Saturday keeps
   * using `weekend` (backward compatible). `byDate` still overrides everything.
   */
  dateLinkedOptions?: {
    dateField: string;
    weekday: { value: string; label: string }[];
    weekend: { value: string; label: string }[];
    /** Saturday-only options. Takes priority over `weekend` for Saturdays; falls back to `weekend` when omitted. */
    saturday?: { value: string; label: string }[];
    /** Exact-date overrides ("YYYY-MM-DD" → options), e.g. for holidays or a manually-managed weekly schedule. Takes priority over weekday/saturday/weekend. */
    byDate?: Record<string, { value: string; label: string }[]>;
  };
  placeholder?: string;
};
export type LPFormField =
  | ToggleField
  | InputField
  | TextareaField
  | SelectField
  | CheckboxGroupField
  | NoteField;

export interface LPFormProps {
  /** Slug of the owning client — sent with every submission. */
  clientSlug: string;
  fields: LPFormField[];
  /** Accent used for focus / selected states. */
  accent?: string;
  submitLabel?: string;
  submitStyle?: CSSProperties;
  /** Bold reassurance line rendered directly under the submit button (above the disclaimer). */
  microcopy?: ReactNode;
  disclaimer?: ReactNode;
  errorMessage?: string;
  /**
   * Optional custom thank-you content (defaults to a simple card). Ignored when
   * `thanksHref` is set.
   *
   * Pass a function to receive the submitted values — needed when the thank-you
   * step has to react to what was entered (e.g. `pilates` computes its
   * simulation result from the answers and only reveals it after the visitor
   * books a slot). A plain ReactNode keeps working unchanged.
   */
  thanks?: ReactNode | ((values: Record<string, string>) => ReactNode);
  /** Pre-fill field values on mount (e.g. a store toggle pre-selected by a CTA button). */
  initialValues?: Record<string, string>;
  /** When set, navigates here on successful submit instead of showing an inline thank-you card. */
  thanksHref?: string;
}

/* ── shared network helper ──────────────────────────────────── */

async function postEvent(
  clientSlug: string,
  eventType: CvEventType,
  formData: Record<string, string>,
): Promise<{ ok: boolean; eventId: string }> {
  const eventId =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  const payload: FormSubmitPayload = {
    event_id: eventId,
    client_slug: clientSlug,
    event_type: eventType,
    form_data: formData,
    utm: readUtm(),
    referrer: typeof document !== "undefined" ? document.referrer : undefined,
    page_url: typeof window !== "undefined" ? window.location.href : undefined,
    occurred_at: new Date().toISOString(),
  };

  try {
    const res = await fetch(FORM_SUBMIT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return { ok: res.ok, eventId };
  } catch {
    return { ok: false, eventId };
  }
}

/**
 * Fire a Meta Pixel event de-duplicated by event_id (no-op without a pixel).
 * イベント名は案件ごとに変えられる（`clients.meta_cv_event`）。ブライダルは
 * 運用側の指定で "Purchase"、フィットネスは "Lead" が既定。
 *
 * value / currency は付けていない。Purchase では Meta が必須としているが、
 * 来館予約に金額を割り当てる根拠が無いため、運用の指定どおり省いている
 * （イベントマネージャに警告が出るが計上はされる。価値ベース最適化は使えない）。
 */
function firePixel(event: MetaCvEvent, eventId: string) {
  const fbq = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq;
  if (typeof fbq === "function") fbq("track", event, {}, { eventID: eventId });
}

/**
 * Tap tracker for tel:/LINE links. Records to submissions without blocking the
 * navigation. Attach to onClick of tel: and LINE anchors.
 */
export function trackEvent(
  type: Extract<CvEventType, "tel_tap" | "line_tap">,
  clientSlug: string,
): void {
  void postEvent(clientSlug, type, {});
}

/** YYYY-MM-DD for a Date, using local time (avoids UTC off-by-one near midnight). */
function toLocalISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Tomorrow's local date — the default minimum for type "date" fields (blocks same-day booking). */
function tomorrowISODate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return toLocalISODate(d);
}

/** True for Saturday/Sunday. Parses "YYYY-MM-DD" as local calendar date (avoids UTC off-by-one). */
function isWeekendISODate(iso: string): boolean {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return false;
  const day = new Date(y, m - 1, d).getDay();
  return day === 0 || day === 6;
}

/** True for Saturday. Parses "YYYY-MM-DD" as local calendar date. */
function isSaturdayISODate(iso: string): boolean {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return false;
  return new Date(y, m - 1, d).getDay() === 6;
}

/* ── default styles (match pattern A design) ────────────────── */

const labelStyle: CSSProperties = {
  display: "block",
  fontSize: 13,
  fontWeight: 700,
  color: "#33352E",
  letterSpacing: "0.04em",
  marginBottom: 10,
};
// Flex items default to min-width:auto, which refuses to shrink below the
// child's min-content width. iOS date/time inputs report a huge min-content
// width, so without this the wrapper (and the whole form) overflows the screen.
const fieldWrapperStyle: CSSProperties = { minWidth: 0 };
const inputStyle: CSSProperties = {
  width: "100%",
  // iOS Safari gives date/time inputs a large intrinsic min-width; without
  // these two it ignores width:100% and overflows the viewport.
  minWidth: 0,
  maxWidth: "100%",
  boxSizing: "border-box",
  height: 50,
  padding: "0 16px",
  border: "1px solid #DDD6C8",
  borderRadius: 8,
  background: "#FFFFFF",
  fontFamily: "inherit",
  fontSize: 15,
  color: "#33352E",
};

export default function LPForm({
  clientSlug,
  fields,
  accent = "#2E4269",
  submitLabel = "この内容で予約する",
  submitStyle,
  microcopy,
  disclaimer,
  errorMessage = "必須項目を入力してください。",
  thanks,
  initialValues,
  thanksHref,
}: LPFormProps) {
  const [values, setValues] = useState<Record<string, string>>(initialValues ?? {});
  const [error, setError] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // Synchronous in-flight guard. Rapid taps in the same tick all read the same
  // render's `submitting` (state updates only apply on re-render), so state
  // alone can't block a burst of clicks — the ref updates immediately.
  const submittingRef = useRef(false);
  const [focused, setFocused] = useState<string | null>(null);
  const cvEvent = useCvEvent();

  const setField = (name: string, value: string) =>
    setValues((v) => {
      const next = { ...v, [name]: value };
      // Changing a date clears any select whose options depend on it —
      // switching weekday/weekend invalidates the previously chosen slot.
      for (const f of fields) {
        if (f.type === "select" && f.dateLinkedOptions?.dateField === name) {
          next[f.name] = "";
        }
      }
      return next;
    });

  // Checkbox-group values are stored as a comma-joined string to fit the
  // flat Record<string, string> shape the backend expects.
  const toggleCheckboxOption = (name: string, value: string) =>
    setValues((v) => {
      const current = (v[name] ?? "").split(",").filter(Boolean);
      const next = current.includes(value)
        ? current.filter((x) => x !== value)
        : [...current, value];
      return { ...v, [name]: next.join(",") };
    });

  const requiredTag = (f: FieldBase) =>
    f.required ? (
      <span className="lpform-required-tag" style={{ color: "#C25B4B", fontSize: 11, marginLeft: 6 }}>必須</span>
    ) : f.optionalTag ? (
      <span className="lpform-optional-tag" style={{ color: "#9A9C90", fontSize: 11, marginLeft: 6 }}>
        {f.optionalTag}
      </span>
    ) : null;

  /** ラベル直下の注釈。未指定なら何も出ない。 */
  const fieldHint = (f: FieldBase) =>
    f.hint ? (
      <p
        className="lpform-hint"
        style={{ margin: "2px 0 6px", color: "#8A8C80", fontSize: 11, lineHeight: 1.7 }}
      >
        {f.hint}
      </p>
    ) : null;

  const handleSubmit = async () => {
    // In-flight guard: block repeat taps while a submission is pending, so a
    // double-tap can't fire multiple submissions (each with its own event_id,
    // which the backend can't dedup → duplicate notification emails).
    if (submittingRef.current) return;
    const missing = fields.some(
      (f) => f.type !== "note" && f.required && !(values[f.name] ?? "").trim(),
    );
    // Defense in depth: browsers that fall back to a plain text input for
    // type="date" would otherwise let someone type a date manually,
    // bypassing the native picker's min/max attributes.
    const invalidDate = fields.some((f) => {
      if (f.type !== "date") return false;
      const v = values[f.name];
      if (!v) return false;
      if (v < (f.min ?? tomorrowISODate())) return true;
      if (f.max && v > f.max) return true;
      if (f.closedWeekdays?.includes(weekdayOf(v))) return true;
      return false;
    });
    if (missing || invalidDate) {
      setError(true);
      return;
    }
    setError(false);
    submittingRef.current = true;
    setSubmitting(true);
    const { ok, eventId } = await postEvent(clientSlug, "form_submit", values);
    if (ok) {
      firePixel(cvEvent, eventId);
      if (thanksHref) {
        window.location.assign(thanksHref);
        return;
      }
      setSubmitted(true);
    } else {
      setError(true);
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  if (submitted) {
    if (thanks) return <>{typeof thanks === "function" ? thanks(values) : thanks}</>;
    return (
      <div
        style={{
          marginTop: 34,
          background: `${accent}22`,
          border: `1px solid ${accent}`,
          borderRadius: 16,
          padding: "40px 24px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            margin: "0 auto",
            borderRadius: "50%",
            background: accent,
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 26,
          }}
        >
          ✓
        </div>
        <p
          style={{
            fontFamily: "'Shippori Mincho', serif",
            fontSize: 19,
            letterSpacing: "0.06em",
            color: "#33352E",
            margin: "20px 0 0",
          }}
        >
          ご予約ありがとうございます
        </p>
        <p
          style={{
            fontSize: 13,
            lineHeight: 1.9,
            color: "#62655B",
            margin: "12px 0 0",
          }}
        >
          担当より折り返しご連絡いたします。
          <br />
          今しばらくお待ちくださいませ。
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        marginTop: 34,
        display: "flex",
        flexDirection: "column",
        gap: 22,
      }}
    >
      {fields.map((f) => {
        if (f.type === "note") {
          return (
            <div
              key={f.name}
              className="lpform-note"
              style={{
                ...fieldWrapperStyle,
                background: `${accent}1F`,
                border: `1px solid ${accent}`,
                borderRadius: 12,
                padding: "14px 16px",
                textAlign: "center",
              }}
            >
              <p
                className="lpform-note-title"
                style={{
                  fontSize: 13.5,
                  fontWeight: 700,
                  lineHeight: 1.65,
                  color: "#33352E",
                  margin: 0,
                }}
              >
                {f.label}
              </p>
              {f.body && (
                <p
                  className="lpform-note-body"
                  style={{
                    fontSize: 11.5,
                    lineHeight: 1.8,
                    color: "#62655B",
                    margin: "6px 0 0",
                  }}
                >
                  {f.body}
                </p>
              )}
              {f.items && f.items.length > 0 && (
                /* 白プレートに載せる。淡いアクセント地の上に直接置くとコントラストが
                   足らず、一番読ませたい箇条書きが一番弱い要素になる。 */
                <ul
                  className="lpform-note-items"
                  style={{
                    listStyle: "none",
                    display: "flex",
                    flexDirection: "column",
                    gap: 7,
                    margin: "10px 0 0",
                    padding: "12px 14px",
                    background: "#FFFFFF",
                    borderRadius: 10,
                    textAlign: "left",
                  }}
                >
                  {f.items.map((item) => (
                    <li
                      key={item}
                      style={{
                        display: "flex",
                        gap: 7,
                        fontSize: 12,
                        lineHeight: 1.6,
                        fontWeight: 700,
                        color: "#33352E",
                      }}
                    >
                      <span aria-hidden style={{ color: accent, flexShrink: 0 }}>
                        ✓
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
              {f.outro && (
                <p
                  className="lpform-note-outro"
                  style={{
                    fontSize: 11.5,
                    lineHeight: 1.8,
                    color: "#62655B",
                    margin: "8px 0 0",
                  }}
                >
                  {f.outro}
                </p>
              )}
            </div>
          );
        }

        if (f.type === "toggle") {
          return (
            <div key={f.name} style={fieldWrapperStyle}>
              <label style={labelStyle}>
                {f.label}
                {requiredTag(f)}
              </label>
              {fieldHint(f)}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${f.columns ?? f.options.length}, 1fr)`,
                  gap: 10,
                }}
              >
                {f.options.map((opt) => {
                  const active = values[f.name] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      /* LP側からCSSで未選択時の枠色だけを差し替えられるよう、
                         クラスと選択状態を属性で出しておく（枠色はインライン
                         スタイルなので、フックが無いと上書きできない）。 */
                      className="lpform-toggle"
                      data-selected={active}
                      onClick={() => setField(f.name, opt.value)}
                      style={{
                        height: 48,
                        borderRadius: 8,
                        border: `1.5px solid ${active ? accent : "#DDD6C8"}`,
                        background: active ? accent : "#FFFFFF",
                        color: active ? "#FFFFFF" : "#4C4E45",
                        fontFamily: "inherit",
                        fontSize: 14,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        }

        if (f.type === "checkboxGroup") {
          const current = (values[f.name] ?? "").split(",").filter(Boolean);
          return (
            <div key={f.name} style={fieldWrapperStyle}>
              <label style={labelStyle}>
                {f.label}
                {requiredTag(f)}
              </label>
              {fieldHint(f)}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${f.columns ?? 2}, 1fr)`,
                  gap: 10,
                }}
              >
                {f.options.map((opt) => {
                  const active = current.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className="lpform-toggle"
                      data-selected={active}
                      onClick={() => toggleCheckboxOption(f.name, opt.value)}
                      style={{
                        height: 48,
                        borderRadius: 8,
                        border: `1.5px solid ${active ? accent : "#DDD6C8"}`,
                        background: active ? accent : "#FFFFFF",
                        color: active ? "#FFFFFF" : "#4C4E45",
                        fontFamily: "inherit",
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: "pointer",
                        padding: "0 8px",
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        }

        const focusStyle: CSSProperties =
          focused === f.name
            ? { borderColor: accent, outline: "none" }
            : {};

        if (f.type === "select") {
          const chosen = values[f.name] ?? "";
          const linked = f.dateLinkedOptions;
          const linkedDateValue = linked ? values[linked.dateField] ?? "" : "";
          const linkedOptions = linked
            ? linked.byDate?.[linkedDateValue] ??
              (isSaturdayISODate(linkedDateValue) && linked.saturday
                ? linked.saturday
                : isWeekendISODate(linkedDateValue)
                  ? linked.weekend
                  : linked.weekday)
            : undefined;
          const disabled = !!linked && !linkedDateValue;
          return (
            <div key={f.name} style={fieldWrapperStyle}>
              <label style={labelStyle}>
                {f.label}
                {requiredTag(f)}
              </label>
              {fieldHint(f)}
              <select
                value={chosen}
                disabled={disabled}
                onChange={(e) => setField(f.name, e.target.value)}
                onFocus={() => setFocused(f.name)}
                onBlur={() => setFocused(null)}
                style={{
                  ...inputStyle,
                  appearance: "none",
                  WebkitAppearance: "none",
                  color: chosen ? "#33352E" : "#9A9C90",
                  ...(disabled ? { background: "#F3F1EA", cursor: "not-allowed" } : {}),
                  ...focusStyle,
                }}
              >
                <option value="" disabled>
                  {disabled
                    ? "先にご希望日を選択してください"
                    : // 日付連動で選択肢が0件 = その日は空き枠なし（満席・受付外）。
                      linkedOptions && linkedOptions.length === 0
                      ? "満席です。別の日をお選びください"
                      : f.placeholder ?? "選択してください"}
                </option>
                {linkedOptions
                  ? linkedOptions.map((opt) => (
                      <option key={opt.value} value={opt.value} style={{ color: "#33352E" }}>
                        {opt.label}
                      </option>
                    ))
                  : f.groups
                    ? f.groups.map((g) => (
                        <optgroup key={g.label} label={g.label}>
                          {g.options.map((opt) => (
                            <option key={opt.value} value={opt.value} style={{ color: "#33352E" }}>
                              {opt.label}
                            </option>
                          ))}
                        </optgroup>
                      ))
                    : f.options?.map((opt) => (
                        <option key={opt.value} value={opt.value} style={{ color: "#33352E" }}>
                          {opt.label}
                        </option>
                      ))}
              </select>
            </div>
          );
        }

        if (f.type === "textarea") {
          return (
            <div key={f.name} style={fieldWrapperStyle}>
              <label style={labelStyle}>
                {f.label}
                {requiredTag(f)}
              </label>
              {fieldHint(f)}
              <textarea
                value={values[f.name] ?? ""}
                onChange={(e) => setField(f.name, e.target.value)}
                onFocus={() => setFocused(f.name)}
                onBlur={() => setFocused(null)}
                placeholder={f.placeholder}
                rows={f.rows ?? 4}
                style={{
                  ...inputStyle,
                  height: "auto",
                  padding: "14px 16px",
                  lineHeight: 1.7,
                  resize: "vertical",
                  ...focusStyle,
                }}
              />
            </div>
          );
        }

        if (f.type === "date" && f.closedWeekdays?.length) {
          return (
            <div key={f.name} style={fieldWrapperStyle}>
              <label style={labelStyle}>
                {f.label}
                {requiredTag(f)}
              </label>
              {fieldHint(f)}
              <LPFormCalendar
                label={f.label}
                value={values[f.name] ?? ""}
                onChange={(v) => setField(f.name, v)}
                min={f.min ?? tomorrowISODate()}
                max={f.max}
                closedWeekdays={f.closedWeekdays}
                accent={accent}
                placeholder={f.placeholder}
                inputStyle={inputStyle}
              />
            </div>
          );
        }

        return (
          <div key={f.name} style={fieldWrapperStyle}>
            <label style={labelStyle}>
              {f.label}
              {requiredTag(f)}
            </label>
            {fieldHint(f)}
            <input
              type={f.type}
              value={values[f.name] ?? ""}
              onChange={(e) => setField(f.name, e.target.value)}
              onFocus={() => setFocused(f.name)}
              onBlur={() => setFocused(null)}
              placeholder={f.placeholder}
              min={f.type === "date" ? f.min ?? tomorrowISODate() : f.min}
              max={f.max}
              style={{
                ...inputStyle,
                // iOS Safari sizes date/time inputs to a large intrinsic
                // min-content width and ignores width:100% unless the native
                // appearance is removed — this keeps them within the viewport.
                ...(f.type === "date" || f.type === "time"
                  ? { appearance: "none", WebkitAppearance: "none" }
                  : {}),
                ...focusStyle,
              }}
            />
          </div>
        );
      })}

      {error && (
        <p
          style={{
            fontSize: 12,
            color: "#C25B4B",
            margin: "-6px 0 0",
            textAlign: "center",
          }}
        >
          {errorMessage}
        </p>
      )}

      {/*
        送信中のスピナー。keyframes はこのコンポーネントに同梱する（HTML納品時も
        globals.css なしで動かすため）。動きを減らす設定の端末では輪を止め、
        「送信中…」の文字だけで状態を伝える。
      */}
      <style>{`
@keyframes lpformSpin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .lpform-spinner { animation: none; } }
`}</style>
      <button
        type="button"
        onClick={handleSubmit}
        disabled={submitting}
        aria-busy={submitting}
        style={{
          height: 60,
          background: "linear-gradient(135deg, #E8C877 0%, #C1902F 100%)",
          color: "#FFFFFF",
          border: "none",
          borderRadius: 999,
          fontFamily: "inherit",
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: "0.1em",
          cursor: submitting ? "wait" : "pointer",
          opacity: submitting ? 0.7 : 1,
          boxShadow: "0 10px 22px rgba(160,120,40,0.4)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          ...submitStyle,
        }}
      >
        {submitting && (
          <span
            aria-hidden
            className="lpform-spinner"
            style={{
              width: 18,
              height: 18,
              flex: "none",
              borderRadius: "50%",
              // 輪は半透明、先頭だけ不透明。回転で「先頭が進む」ように見える。
              border: "2px solid rgba(255,255,255,0.45)",
              borderTopColor: "#FFFFFF",
              animation: "lpformSpin 0.7s linear infinite",
            }}
          />
        )}
        {submitting ? "送信中…" : submitLabel}
      </button>

      {microcopy && (
        <p
          className="lpform-microcopy"
          style={{
            fontSize: 12.5,
            lineHeight: 1.7,
            fontWeight: 700,
            color: "#4C4E45",
            margin: "-8px 0 0",
            textAlign: "center",
          }}
        >
          {microcopy}
        </p>
      )}

      {disclaimer && (
        <p
          className="lpform-disclaimer"
          style={{
            fontSize: 11,
            lineHeight: 1.8,
            color: "#9A9C90",
            margin: "-6px 0 0",
            textAlign: "center",
          }}
        >
          {disclaimer}
        </p>
      )}
    </div>
  );
}
